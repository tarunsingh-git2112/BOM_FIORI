sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/DateFormat",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/UploadCollectionParameter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, DateFormat, MessageBox, MessageToast, Dialog, Label, Text, TextArea, Button, MobileLibrary, UploadCollectionParameter) {
        "use strict";
        var that, CollegeFeeApprLocalMDL, oServiceModel;
        return Controller.extend("zwelfareapr.controller.DistressRelief", {
            onInit: function () {
                // IOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idDRFooterToolbar");
                    if (oToolbar) {
                        oToolbar.removeAllContent();
                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button({
                                    text: "Approve",
                                    type: "Accept",
                                    visible: true,
                                    id: "idDRBtnApprove",
                                    press: this.onPressApprove.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject",
                                    type: "Reject",
                                    id: "idDRBtnReject",
                                    visible: true,
                                    press: this.onPressReject.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute('distressrelief').attachPatternMatched(this._onObjectMatched, this);
            },
            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },

            _onObjectMatched: function (oEvent) {
                that = this;
                that.getView().byId("idSPF").attachBrowserEvent("keydown", function (e) {
                    if (e.keyCode === 38 || e.keyCode === 40) {
                        e.preventDefault();
                    }
                });


                // Local Model
                var oModel = new JSONModel([]);
                this.getView().setModel(oModel, "HeaderMDL");

                var oLeaveModel = new JSONModel();
                this.getView().setModel(oLeaveModel, "oLeaveModel");


                //Attachment
                var AttachModel = new sap.ui.model.json.JSONModel([]);
                AttachModel.setData([]);
                this.Headerdata = [];
                this.getView().setModel(AttachModel, "AttachModel");

                var sRequestId = oEvent.getParameter('arguments').RequestId,
                    sPernr = oEvent.getParameter('arguments').PfNo;
                var otherPernr = "";
                this.getView().setBusy(true);
                this.getOwnerComponent().getModel("DistressRelief").read("/HeaderSet(Pernr='" + sPernr + "',Reqid='" + sRequestId + "',OtherPernr='" + otherPernr + "')", {
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        if (!!oData) {
                            this.getView().getModel("HeaderMDL").setProperty("/", oData);
                            this.Headerdata.push(oData);

                        }
                        // this.getView().getModel("HeaderMDL").refresh(true);

                    }.bind(this),
                    error: function (error, response) {
                        this.getView().setBusy(false);
                        this.getView().getModel("HeaderMDL").setProperty("/", []);
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }
                        MessageBox.error(oMes);
                    }.bind(this)
                });
                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                this.getView().setBusy(true);
                this.getOwnerComponent().getModel("DistressRelief").read("/LeaveSet", {
                    filters: aFilters,
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        this.getView().getModel("oLeaveModel").setProperty("/", oData);


                    }.bind(this),
                    error: function (error, response) {
                        this.getView().setBusy(false);
                        this.getView().getModel("oLeaveModel").setProperty("/", []);
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }
                        MessageBox.error(oMes);
                    }.bind(this)
                });


                var aRFilters = [];
                aRFilters.push(new sap.ui.model.Filter("ReqId", sap.ui.model.FilterOperator.EQ, sRequestId));

                this.getOwnerComponent().getModel("DistressRelief").read("/AttachmentSet()", {
                    filters: aRFilters,
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        this.getView().getModel("AttachModel").setProperty("/", oData);


                    }.bind(this),
                    error: function (error, response) {
                        this.getView().setBusy(false);
                        this.getView().getModel("AttachModel").setProperty("/", []);
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }
                        MessageBox.error(oMes);
                    }.bind(this)
                });


            },
            pfValue: function (oValue) {
                if (oValue === '00000000') {
                    return oValue = "";
                } else {
                    return oValue;
                }
            },

            //visibility of upload Attachment
            visible: function (oVal) {
                if (oVal == 3) {
                    return true;
                } else {
                    return false;

                }
            },

            onAccChange: function (oEvent) {
                var oAccNum = oEvent.getSource().getValue();
                oAccNum = oAccNum.replace(/[^\d]/g, "");
                this.getView().byId("idAccount").setValue(oAccNum);

            },

            // Attachment
            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.Uri);
            },

            //Approve Button
            onPressApprove: function () {
                var value = "A";

                this.onUpdateApprdata(value);
            },

            //Approve post/update call
            onUpdateApprdata: function (value) {
                var that = this;
                this.getView().byId("idDRBtnApprove").setEnabled(false);
                var oUpload = this.getView().byId("UploadCollection").getItems();
                var odummy = "";
                var oAccNumber = this.getView().byId("idAccount").getValue();
                this.Headerdata[0].ClaimStatus = value;
                this.Headerdata[0].RejectionReason = "";
                this.Headerdata[0].AccountNo = oAccNumber;

                // this.Headerdata[0].Amount = parseFloat(this.Headerdata[0].Amount);

                var oBackEndModel = this.getOwnerComponent().getModel("DistressRelief");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                // oBackEndModel.create(
                //     "/HeaderSet", this.Headerdata[0], {
                //     success: (this._fcreateApprSuccess),
                //     error: (this._fBackEndInvocationError1)
                // });

                oBackEndModel.update("/HeaderSet(Reqid='" + this.Headerdata[0].Reqid + "',Pernr='" + this.Headerdata[0].Pernr + "',OtherPernr='" + odummy + "')", this.Headerdata[0], {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        this.getView().byId("idDRBtnApprove").setEnabled(true);
                        if (this.Headerdata[0].CurrentALevel === "3" && oUpload.length > 0) {
                            that._uploadAttachments();
                        } else {

                            sap.m.MessageBox.success(
                                "Request has been Approved", {
                                title: "Information",
                                actions: [sap.m.MessageBox.Action.OK],
                                onClose: function (oAction) {
                                    if (oAction === "OK") {
                                        that.getOwnerComponent().getRouter().navTo("RouteView1");
                                    }
                                }
                            });
                        }
                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idDRBtnApprove").setEnabled(true);
                        sap.m.MessageToast.show("Error");
                        var data = JSON.parse(error.responseText);
                        if (data) {
                            var Mssg = data.error.message.value;
                            that.onfunctionerror(Mssg);
                        }
                    }.bind(this)

                });

            },
            onfunctionerror: function (mesg) {
                var that = this;
                sap.m.MessageBox.error(
                    mesg, {
                    title: "Information",
                    actions: [sap.m.MessageBox.Action.OK],
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.getOwnerComponent().getRouter().navTo("RouteView1");
                        }
                    }
                });
            },


            //Reject Button
            onPressReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Reject ',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject ',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 180,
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

            onPressRejectcall: function (rejecttxt) {
                var that = this;
                var oAccNumber = this.getView().byId("idAccount").getValue();
                this.Headerdata[0].ClaimStatus = "R";
                this.Headerdata[0].RejectionReason = rejecttxt;
                this.Headerdata[0].AccountNo = oAccNumber;

                var odummy = "";
                var oBackEndModel = this.getOwnerComponent().getModel("DistressRelief");
                oBackEndModel.setUseBatch(false);

                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/HeaderSet(Reqid='" + this.Headerdata[0].Reqid + "',Pernr='" + this.Headerdata[0].Pernr + "',OtherPernr='" + odummy + "')", this.Headerdata[0], {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        //   var oResponseHeader = response.headers["sap-message"];
                        sap.m.MessageBox.success(
                            "Request has been Rejected", {
                            title: "Information",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    that.getOwnerComponent().getRouter().navTo("RouteView1");
                                }
                            }
                        });
                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
                        sap.m.MessageToast.show("Error");
                        var data = JSON.parse(error.responseText);
                        if (data) {
                            var Mssg = data.error.message.value;
                            this.onfunctionerror(Mssg);
                        }
                    }.bind(this)

                });
            },
            onBeforeUploadStarts: function (oEvent) {
                var oModel = this.getView().getModel("HeaderMDL");
                var sPernr = oModel.getProperty("/Pernr");
                var oCustomHeaderToken, oCustomHeaderString,
                    sCSRFToken = this.getOwnerComponent().getModel("DistressRelief").getSecurityToken(),
                    oFileName = oEvent.getParameter("fileName");

                oCustomHeaderToken = new UploadCollectionParameter({
                    name: "X-CSRF-Token",
                    value: sCSRFToken
                });
                oCustomHeaderString = new UploadCollectionParameter({
                    name: "slug",
                    value: sPernr + "|" + oModel.getProperty("/Reqid") + "|" + oFileName
                });
                oEvent.getParameters().addHeaderParameter(oCustomHeaderString);
                oEvent.getParameters().addHeaderParameter(oCustomHeaderToken);

            },
            _uploadAttachments: function () {
                var that = this,
                    oFlag = 0,
                    sID = this.getView().byId('UploadCollection');
                //sID.setUploadUrl();
                var oMes = "";

                // sap.ui.core.BusyIndicator.show();
                sID.attachUploadComplete(function (data) {
                    oFlag++;
                    // sap.ui.core.BusyIndicator.hide();                    
                    if (oFlag === 1) {
                        if (data.mParameters.files[0].status >= 400) {
                            oMes = "Request has been Approved without attachment";
                        } else {
                            oMes = "Request has been Approved with attachment";
                        }
                        //sID.setItems([]);
                        MessageBox.success(oMes, {
                            actions: [MessageBox.Action.OK],
                            emphasizedAction: MessageBox.Action.OK,
                            onClose: function (sAction) {
                                if (sAction === "OK") {
                                    that.getOwnerComponent().getRouter().navTo("RouteView1");
                                }
                            }
                        });
                        that.getView().byId("UploadCollection").removeAllItems();

                    }
                });
                sID.upload();
            },


            _fcreateRejSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                sap.m.MessageBox.success("Request has been Rejected", {
                    title: "Information",
                    actions: [MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.getOwnerComponent().getRouter().navTo("RouteView1");
                        }
                    }
                });

            },

        });
    });