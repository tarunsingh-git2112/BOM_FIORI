sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library"
],
	/**
	 * @param {typeof sap.ui.core.mvc.Controller} Controller
	 */
    function (Controller, Dialog, Label, Text, TextArea, Button, MobileLibrary) {
        "use strict";
        var CalculatedSanAmt, ClaimAmt;
        return Controller.extend("zb7in1appr.controller.MobHandsetAppr", {
            onInit: function () {
                var oCurremModel = new sap.ui.model.json.JSONModel();
                oCurremModel.setData([]);
                this.getView().setModel(oCurremModel, "oCurremModel");

                var totModel = new sap.ui.model.json.JSONModel();
                totModel.setData([{
                    "Total": ""
                }]);
                this.getView().setModel(totModel, "totModel");
                this.getOwnerComponent().getRouter().getRoute('MobHandsetAppr').attachPatternMatched(this._onObjectMatched, this);

            },
            _onObjectMatched: function (oEvent) {
                var that = this;
                var ReqId = oEvent.getParameter('arguments').RequestId;
                var PerId = Number(oEvent.getParameter('arguments').PfNo).toString();
                //this.getView().byId("page").setTitleAlignment("Center")
                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");
                this.data = [];
                this.getView().getModel("MobHeadModel").read("/MobHeadSet(RequestId='" + ReqId + "',PfNo='" + PerId + "')", {

                    success: function (oData, response) {
                        this.data.push(oData);
                        this.getView().byId("idEmpApptext").setText("Name :" + oData.Name);
                        this.getView().byId("idEmpApptextsnapped").setText(oData.Name);
                        this.getView().byId("idempAppId").setText(Number(oData.PfNo).toString());
                        this.getView().byId("idBankBranchCode").setText(oData.ZbranchText + " (" + oData.Branch + ")");
                        this.getView().byId("idDesignation").setText(oData.CadreText + " (" + oData.Cadre + ")");
                        this.getView().byId("idZone").setText(oData.ZzoneText + " (" + oData.Zzone + ")");
                        this.getView().byId("idAccount").setText(oData.EmpPositionText + " (" + oData.EmpPosition + ")");
                        this.getView().byId("ideligibility").setValue(oData.Eligibility);
                        // this.getView().getModel("totModel").setProperty("/0" + "/Total", Number(oData.Amount).toString());
                        this.getView().getModel("totModel").setProperty("/0" + "/Total", oData.Amount);
                        // this.getView().getModel("totModel").setProperty("/0" + "/TotalClaim", Number(oData.ClaimAmt).toString());
                        this.getView().getModel("totModel").setProperty("/0" + "/TotalClaim", oData.ClaimAmt);
                        ClaimAmt = Number(oData.ClaimAmt);
                        // this.getView().byId("idsaction").setValue(Number(oData.SanctionedAmount).toString());
                        this.getView().byId("idsaction").setValue(oData.SanctionedAmount);
                        CalculatedSanAmt = Number(oData.SanctionedAmount);
                        this.getView().byId("idLastPurchange").setValue(this.fnDateFormat(oData.LastPurchaseDate));
                        this.getView().byId("idSanctionAmt").setValue(oData.LastClaimAmount);
                        this.getView().byId("idBillDate").setValue(this.fnDateFormat(oData.MonthYear))

                        var filters = [];
                        filters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, oData.RequestId));
                        this.getView().getModel("MobHeadModel").read("/MobItemSet", {
                            filters: filters,
                            success: function (oData, response) {
                                // this.data[0].HeadItemNav = oData;
                                this.getView().getModel("oCurremModel").setData(oData.results);
                            }.bind(this),
                            error: function (error, response) {
                                var data = JSON.parse(error.responseText);
                                var msg = data.error.message.value;
                                sap.m.MessageBox.error(
                                    ReqId + " - " + msg, {
                                    title: "Information",
                                    actions: [sap.m.MessageBox.Action.OK],
                                    onClose: function (oAction) {
                                        if (oAction === "OK") {
                                            that.onPressNavbutton();
                                        }
                                    }
                                });

                            }.bind(this)

                        });


                    }.bind(this),
                    error: function (error, response) {
                        var data = JSON.parse(error.responseText);
                        var msg = data.error.message.value;
                        sap.m.MessageBox.error(
                            ReqId + " - " + msg, {
                            title: "Information",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    that.onPressNavbutton();
                                }
                            }
                        });

                    }.bind(this)

                });
                var req = "Mob20211118131624";
                var afilters = [];
                afilters.push(new sap.ui.model.Filter("ReqId", sap.ui.model.FilterOperator.EQ, ReqId));
                this.getView().getModel("MobHeadModel").read("/UploadDocSet", {
                    filters: afilters,
                    success: function (oData, response) {
                        debugger;
                        this.getView().getModel("AttachModel").setData(oData.results);
                    }.bind(this),
                    error: function (error, response) {

                    }.bind(this)

                });

            },
            Gstchange: function (amount, gst) {
                // return amount * gst / 100;
                return parseFloat(amount * gst / 100).toFixed(2);
                debugger;
            },
            onchangeSanAmt: function (oEvent) {
                var eligibility = this.getView().byId("ideligibility").getValue();
                var SanAmt = oEvent.getSource().getValue();
                this.getView().byId("idsaction").setValue(parseFloat(SanAmt).toFixed(2));
                if (Number(oEvent.getSource().getValue()) > ClaimAmt) {
                    if (Number(oEvent.getSource().getValue()) > CalculatedSanAmt) {
                        this.getView().byId("idsaction").setValueState("Error");
                        sap.m.MessageBox.warning("Sanction Amount cannot be greater than Eligibility Amount + GST Amount", {
                            title: "Error",
                            actions: [sap.m.MessageBox.Action.OK],
                        });
                    } 
                    else {
                        this.getView().byId("idsaction").setValueState("None");
                    }
                }
                else {
                    this.getView().byId("idsaction").setValueState("None");
                }

                if (oEvent.getSource().getValue() == null || oEvent.getSource().getValue() == "0" || oEvent.getSource().getValue() == "0.00") {
                    sap.m.MessageBox.warning("Please enter valid Sanction Amount", {
                        title: "Error",
                        actions: [sap.m.MessageBox.Action.OK],
                    });
                }
            },

            onUpdatedata: function (value) {
                this.getView().byId("idBtnApprove").setEnabled(false);
                sap.ui.core.BusyIndicator.show();
                var that = this;
                var Sanctionamt = this.getView().byId("idsaction").getValue();
                if (Sanctionamt) {
                    this.getView().byId("idsaction").setValueState("None");
                    var obj = {
                        "Requestid": this.data[0].RequestId,
                        "ApproverStatus": value,
                        "CStatus": value,
                        "SanctionAmount": Sanctionamt,
                        "RejectionComments": ""
                    };
                    this.getView().getModel("MobHeadModel").create("/ApproveSet", obj, {
                        success: function (oData, response) {
                            // sap.m.MessageToast.show("Request has been Approved");
                            // this.onPressNavbutton();
                            sap.ui.core.BusyIndicator.hide();
                            that.getView().byId("idBtnApprove").setEnabled(true);
                            sap.m.MessageBox.success(
                                "Request has been Approved", {
                                title: "Information",
                                actions: [sap.m.MessageBox.Action.OK],
                                onClose: function (oAction) {
                                    if (oAction === "OK") {
                                        that.onPressNavbutton();
                                    }
                                }
                            });
                        }.bind(this),
                        error: function (error, response) {
                            that.getView().byId("idBtnApprove").setEnabled(true);
                            sap.ui.core.BusyIndicator.hide();
                            var data = JSON.parse(error.responseText);
                            if (data) {
                                var Mssg = data.error.message.value;
                                that.onfunctionerror(Mssg);
                            } else {
                                var Mssg = error.responseText;
                                that.onfunctionerror(Mssg);
                            }
                            // var Mssg = data.error.message.value;
                            // var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                            // sap.m.MessageBox.error(
                            //     Mssg, {
                            //     styleClass: bCompact ? "sapUiSizeCompact" : ""
                            // }
                            // );
                        }.bind(this)

                    });
                } else {
                    sap.ui.core.BusyIndicator.hide();
                    this.getView().byId("idBtnApprove").setEnabled(true);
                    this.getView().byId("idsaction").setValueState("Error");
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Provide Sanction Amount", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                }
            },
            onfunctionerror: function (mesg) {
                var that = this;
                sap.m.MessageBox.error(
                    mesg, {
                    title: "Information",
                    actions: [sap.m.MessageBox.Action.OK],
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.onPressNavbutton();
                        }
                    }
                });
            },
            onPressAppr: function () {
                var SanAmt = this.getView().byId("idsaction").getValue();
                if (Number(SanAmt) > Number(CalculatedSanAmt)) {
                    this.getView().byId("idsaction").setValueState("Error");
                    sap.m.MessageBox.warning("Sanction Amount cannot be greater than Eligibility Amount + GST Amount", {
                        title: "Error",
                        actions: [sap.m.MessageBox.Action.OK],
                    });
                } else {
                    this.getView().byId("idsaction").setValueState("None");
                    var value = "A";
                    this.onUpdatedata(value);
                }
                if (SanAmt == null || SanAmt == "0" || SanAmt == "0.00") {
                    sap.m.MessageBox.warning("Please enter valid Sanction Amount", {
                        title: "Error",
                        actions: [sap.m.MessageBox.Action.OK],
                    });
                }
                // var value = "A";
                // this.onUpdatedata(value);

            },
            onPressRejectcall: function (Rejecttxt) {
                var value = "R";
                var Sanctionamt = this.getView().byId("idsaction").getValue();
                this.getView().byId("idsaction").setValueState("None");
                var obj = {
                    "Requestid": this.data[0].RequestId,
                    "ApproverStatus": value,
                    "CStatus": value,
                    "SanctionAmount": Sanctionamt,
                    "Rejcomment": Rejecttxt
                };
                this.getView().getModel("MobHeadModel").create("/ApproveSet", obj, {
                    success: function (oData, response) {
                        sap.m.MessageToast.show("Request has been Rejected");
                        this.onPressNavbutton();
                    }.bind(this),
                    error: function (error, response) {

                    }.bind(this)

                });
            },
            onPressReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Reject Mobile Handset',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Mobile Handset',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 30,
                            showExceededText: true
                        })
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Reject,
                        text: 'Reject',
                        press: function () {
                            self._sAprComments = sap.ui.getCore().byId('rejectDialogTextarea').getValue();

                            if (self._sAprComments.trim() === "") {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("Error");
                            } else {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("None");
                                oDialog.close();
                                self.onPressRejectcall(self._sAprComments);

                            }
                        }
                    }),
                    endButton: new Button({
                        text: 'Cancel',
                        press: function () {
                            oDialog.close();
                        }
                    }),
                    afterClose: function () {
                        oDialog.destroy();
                    }
                });

                oDialog.open();
            },
            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.Uri);
            },
            onPressNavbutton: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Approval");
            },
            fnDateFormat: function (oValue) {
                var formattedDate;
                if (oValue !== "") {
                    var oFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "dd-MM-yyyy"
                    });
                    formattedDate = oFormat.format(oValue);
                }
                return formattedDate;
            },


        });
    });
