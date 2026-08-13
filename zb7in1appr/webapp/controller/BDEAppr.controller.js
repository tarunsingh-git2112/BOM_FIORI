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

        var BDEClaimHistoryModel,PerId,ReqId,that;
        return Controller.extend("zb7in1appr.controller.BDEAppr", {
            onInit: function () {
                var totModel = new sap.ui.model.json.JSONModel();
                totModel.setData([{
                    "Total": ""
                }]);
                this.getView().setModel(totModel, "totModel");
                var BDELocalMDL = new sap.ui.model.json.JSONModel();
                this.getView().setModel(BDELocalMDL, "BDELocalMDL");
                BDELocalMDL.setSizeLimit("10000");
                this.getOwnerComponent().getRouter().getRoute('BDEAppr').attachPatternMatched(this._onObjectMatched, this);

            },
            _onObjectMatched: function (oEvent) {
                that = this;
                sap.ui.core.BusyIndicator.show();
                var BDEHeaderLocalMDL = new sap.ui.model.json.JSONModel();
                BDEHeaderLocalMDL.setData([]);
                this.getView().setModel(BDEHeaderLocalMDL, "BDEHeaderLocalMDL");

                var BDETabModel = new sap.ui.model.json.JSONModel();
                BDETabModel.setData([]);
                this.getView().setModel(BDETabModel, "BDETabModel");

                var FuelTabModel = new sap.ui.model.json.JSONModel();
                FuelTabModel.setData([]);
                this.getView().setModel(FuelTabModel, "FuelTabModel");

                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.Headerdata = [];
                this.getView().setModel(AttachModel, "AttachModel");
                ReqId = oEvent.getParameter('arguments').RequestId;
                // var ReqId = "BDE2021111814143424049";
                PerId = Number(oEvent.getParameter('arguments').PfNo).toString();
                //this.getView().byId("page").setTitleAlignment("Center");
                this.getView().getModel("BDELocalMDL").setProperty("/FuelDetailVisible", false);
                this.getView().getModel("BDEModel").read("/BDEHeadSet(RequestId='" + ReqId + "',Pernr='" + PerId + "')", {
                    urlParameters: {
                        "$expand": "HeaderToBDENav,HeaderToBillItemsNav,HeaderToAttachmentsNav"
                    },
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        this.Headerdata.push(oData);
                        this.getView().byId("idEmpApptext").setText("Name :" + oData.Name);
                        this.getView().byId("idEmpApptextsnapped").setText(oData.Name);
                        this.getView().byId("idempAppId").setText(Number(oData.Pernr).toString());
                        this.getView().byId("idBankBranchCode").setText(oData.ZbranchText + " (" + oData.Branch + ")");
                        this.getView().byId("idDesignation").setText(oData.CadreDesignation + " (" + oData.Cadre + ")");
                        this.getView().byId("idZone").setText(oData.ZzoneText + " (" + oData.Zzone + ")");
                        // this.getView().byId("idAccount").setText(oData.PosText + " (" + oData.Zposition + ")");
                        this.getView().byId("idAccount").setText(oData.AccountNo);
                        this.getView().getModel("totModel").setProperty("/0" + "/Total", oData.TotalBdeAmt);
                        this.getView().getModel("BDELocalMDL").setProperty("/FuelBillTotalAmt", oData.TotalFuelAmt);
                        var Totvalue = parseFloat(parseFloat(oData.TotalBdeAmt) + parseFloat(oData.TotalFuelAmt)).toFixed(2);
                        this.getView().getModel("BDELocalMDL").setProperty("/TotalClaimAmt", Totvalue);
                        this.getView().byId("idlastmonthamt").setValue(oData.BDELastMonth);
                        // we are treating dd as MM from frount end...
                        var oFormatTime = sap.ui.core.format.DateFormat.getDateTimeInstance({
                            pattern: "dd-yyyy",
                        });
                        var oclimedate = oFormatTime.format(new Date(oData.ClaimDate));
                        this.getView().byId("idclaimdate").setValue(oclimedate);
                        this.getView().byId("idrequestdate").setValue(oData.RequestDate);
                        this.getView().byId("idsactionfual").setValue(oData.TotalFuelAmt);
                        // this.getView().byId("idclaimamount").setValue(oData.BDECurrMonth);
                        // this.getView().byId("idclaimamount").setValue(oData.Eligibility);
                        this.getView().byId("idclaimamount").setValue(oData.AvailBal);

                        //Begin of commenting of code for TR S4DK905401
                        //  if(Number(oData.TotalBdeAmt) > Number(oData.BDECurrMonth)){
                        //      this.getView().byId("idsaction").setValue(parseFloat(oData.BDECurrMonth));
                        //  }else{
                        //     this.getView().byId("idsaction").setValue(oData.TotalBdeAmt);
                        //  }
                        //End of commenting of code for TR S4DK905401
                        // added for TR S4DK905401 - showing SanctionAmt as BDE amount
                        if (oData.SanctionAmt) {
                            var sSanctionAmt = oData.SanctionAmt.trim();
                        } else {
                            sSanctionAmt = oData.SanctionAmt;
                        }
                        this.getView().byId("idsaction").setValue(sSanctionAmt);
                        //else{
                        //     this.getView().byId("idsaction").setEditable(true); 
                        // }
                        // if(Number(oData.TotalFuelAmt) === 0){
                        //     this.getView().byId("idsactionfual").setEditable(false); 
                        // }else{
                        //     this.getView().byId("idsactionfual").setEditable(true); 
                        // }
                        this.getView().byId("idsactionfual").setEditable(false);
                        if (oData.BdoFlag) {
                            this.getView().getModel("BDELocalMDL").setProperty("/FuelDetailVisible", true);
                        } else {
                            this.getView().getModel("BDELocalMDL").setProperty("/FuelDetailVisible", false);
                        }
                        if (oData.VehType2w) {
                            this.getView().byId("idVehtyp").setValue("Two Wheeler");
                            this.getView().byId("idVehNo").setValue(oData.VehNo2w);
                            this.getView().byId("idVehElg").setValue(oData.Veh2wEli);

                        }
                        if (oData.VehType4w) {
                            this.getView().byId("idVehtyp").setValue("Four Wheeler");
                            this.getView().byId("idVehNo").setValue(oData.VehNo4w);
                            this.getView().byId("idVehElg").setValue(oData.Veh4wEli);

                        }
                        this.getView().getModel("AttachModel").setData(oData.HeaderToAttachmentsNav.results);
                        this.getView().getModel("BDETabModel").setData(oData.HeaderToBDENav.results);
                        this.getView().getModel("FuelTabModel").setData(oData.HeaderToBillItemsNav.results);
                        this.getView().getModel("BDEHeaderLocalMDL").setData(oData);

                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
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

                //Claim History
                var sEmptyUC = [];
                BDEClaimHistoryModel = new sap.ui.model.json.JSONModel();
                BDEClaimHistoryModel.setData(sEmptyUC);
                this.getView().setModel(BDEClaimHistoryModel, "BDEClaimHistoryModel");
            },
            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.BdeUri);
            },
            onPressAppr: function () {
                var value = "A";
                var Sanctionamt = this.getView().byId("idsaction").getValue();
                if (Sanctionamt) {
                    this.onUpdatedata(value);
                } else {
                    this.getView().byId("idsaction").setValueState("Error");
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Provide Sanction Amount", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                }
            },
            onPressRejectcall: function (rejecttext) {
                var that = this;
                var value = "R";
                var RejectionComments = rejecttext;
                var Sanctionamt = this.getView().byId("idsaction").getValue();
                var BDEamount = this.getView().byId("idsaction").getValue();
                var Fuelamount = this.getView().byId("idsactionfual").getValue();
                sap.ui.core.BusyIndicator.show();
                this.getView().byId("idsaction").setValueState("None");
                var obj = {

                    "RequestId": this.Headerdata[0].RequestId,
                    "Pernr": this.Headerdata[0].Pernr,
                    "ClaimType": this.Headerdata[0].ClaimType,
                    "Name": this.Headerdata[0].Name,
                    "Cadre": this.Headerdata[0].Cadre,
                    "CadreDesignation": this.Headerdata[0].CadreDesignation,
                    "Zzone": this.Headerdata[0].Zzone,
                    "ZzoneText": this.Headerdata[0].ZzoneText,
                    "Branch": this.Headerdata[0].Branch,
                    "ZbranchText": this.Headerdata[0].ZbranchText,
                    "Zposition": this.Headerdata[0].Zposition,
                    "PosText": this.Headerdata[0].PosText,
                    "AvailBal": this.Headerdata[0].AvailBal,
                    "BdeEligibility": this.Headerdata[0].BdeEligibility,
                    "BdeAmtLastMonth": this.Headerdata[0].BdeAmtLastMonth,
                    "FuelEligibility": this.Headerdata[0].FuelEligibility,
                    "FuelExpBde": this.Headerdata[0].FuelExpBde,
                    "TotalFuelAmt": this.Headerdata[0].TotalFuelAmt,
                    "TotalBdeAmt": this.Headerdata[0].TotalBdeAmt,
                    // "TotalFuelAmt":Fuelamount,
                    // "TotalBdeAmt": BDEamount,
                    "Eligibility": this.Headerdata[0].Eligibility,
                    "Approver": this.Headerdata[0].Approver,
                    "SanctionDate": this.Headerdata[0].SanctionDate,
                    "SanctionAmt": Sanctionamt,
                    "SanctionAmtFuel": Fuelamount,
                    "ClaimStatus": value,
                    "ClaimStatusText": this.Headerdata[0].ClaimStatusText,
                    "CbsReqid": this.Headerdata[0].CbsReqid,
                    "RequestMaker": this.Headerdata[0].RequestMaker,
                    "RequestChecker1": this.Headerdata[0].RequestChecker1,
                    "RequestBranch": this.Headerdata[0].RequestBranch,
                    "FromAccountNo": this.Headerdata[0].FromAccountNo,
                    "CbsAmt": this.Headerdata[0].CbsAmt,
                    "ToAccountNo": this.Headerdata[0].ToAccountNo,
                    "StatementNarrative": this.Headerdata[0].StatementNarrative,
                    "CbsStatus": this.Headerdata[0].CbsStatus,
                    "CbsResponseCode": this.Headerdata[0].CbsResponseCode,
                    "CbsResponseMsg": this.Headerdata[0].CbsResponseMsg,
                    "JournalNo": this.Headerdata[0].JournalNo,
                    "AccountNo": this.Headerdata[0].AccountNo,
                    "PlannedAmount": this.Headerdata[0].PlannedAmount,
                    "FiscalYear": this.Headerdata[0].FiscalYear,
                    "PlannedAmountFuel": this.Headerdata[0].PlannedAmountFuel,
                    "RequestDate": this.Headerdata[0].RequestDate,
                    "BdoFlag": this.Headerdata[0].BdoFlag,
                    "MaxFuel": this.Headerdata[0].MaxFuel,
                    "MaxPrice": this.Headerdata[0].MaxPrice,
                    "VehType2w": this.Headerdata[0].VehType2w,
                    "VehNo2w": this.Headerdata[0].VehNo2w,
                    "Veh2wEli": this.Headerdata[0].Veh2wEli,
                    "VehType4w": this.Headerdata[0].VehType4w,
                    "VehNo4w": this.Headerdata[0].VehNo4w,
                    "Veh4wEli": this.Headerdata[0].Veh4wEli,
                    "ClaimDate": this.Headerdata[0].ClaimDate,
                    "AvailableLitres": this.Headerdata[0].AvailableLitres,
                    "AvailableLitres4w": this.Headerdata[0].AvailableLitres4w,
                    "AvailableLitres2w": this.Headerdata[0].AvailableLitres2w,
                    "RejectionComments": RejectionComments

                };
                this.getView().getModel("BDEModel").create("/BDEHeadSet", obj, {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        sap.m.MessageToast.show("Request has been Rejected");
                        this.onPressNavbutton();
                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
                        sap.m.MessageToast.show("Error");
                        var data = JSON.parse(error.responseText);
                        var msg = data.error.message.value;
                        sap.m.MessageBox.error(
                            msg, {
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
            },
            onPressReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Reject Business Development Expences',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Business Development Expences',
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
            onUpdatedata: function (value) {
                var that = this;
                var Sanctionamt = this.getView().byId("idsaction").getValue();
                var BDEamount = this.getView().byId("idsaction").getValue();
                var Fuelamount = this.getView().byId("idsactionfual").getValue();

                sap.ui.core.BusyIndicator.show();
                this.getView().byId("idBtnApprove").setEnabled(false);
                this.getView().byId("idsaction").setValueState("None");
                var obj = {

                    "RequestId": this.Headerdata[0].RequestId,
                    "Pernr": this.Headerdata[0].Pernr,
                    "ClaimType": this.Headerdata[0].ClaimType,
                    "Name": this.Headerdata[0].Name,
                    "Cadre": this.Headerdata[0].Cadre,
                    "CadreDesignation": this.Headerdata[0].CadreDesignation,
                    "Zzone": this.Headerdata[0].Zzone,
                    "ZzoneText": this.Headerdata[0].ZzoneText,
                    "Branch": this.Headerdata[0].Branch,
                    "ZbranchText": this.Headerdata[0].ZbranchText,
                    "Zposition": this.Headerdata[0].Zposition,
                    "PosText": this.Headerdata[0].PosText,
                    "AvailBal": this.Headerdata[0].AvailBal,
                    "BdeEligibility": this.Headerdata[0].BdeEligibility,
                    "BdeAmtLastMonth": this.Headerdata[0].BdeAmtLastMonth,
                    "FuelEligibility": this.Headerdata[0].FuelEligibility,
                    "FuelExpBde": this.Headerdata[0].FuelExpBde,
                    // "TotalFuelAmt":Fuelamount,
                    // "TotalBdeAmt": BDEamount,
                    "TotalFuelAmt": this.Headerdata[0].TotalFuelAmt,
                    "TotalBdeAmt": this.Headerdata[0].TotalBdeAmt,
                    "Eligibility": this.Headerdata[0].Eligibility,
                    "Approver": this.Headerdata[0].Approver,
                    "SanctionDate": this.Headerdata[0].SanctionDate,
                    "SanctionAmt": Sanctionamt,
                    "SanctionAmtFuel": Fuelamount,
                    "ClaimStatus": value,
                    "ClaimStatusText": this.Headerdata[0].ClaimStatusText,
                    "CbsReqid": this.Headerdata[0].CbsReqid,
                    "RequestMaker": this.Headerdata[0].RequestMaker,
                    "RequestChecker1": this.Headerdata[0].RequestChecker1,
                    "RequestBranch": this.Headerdata[0].RequestBranch,
                    "FromAccountNo": this.Headerdata[0].FromAccountNo,
                    "CbsAmt": this.Headerdata[0].CbsAmt,
                    "ToAccountNo": this.Headerdata[0].ToAccountNo,
                    "StatementNarrative": this.Headerdata[0].StatementNarrative,
                    "CbsStatus": this.Headerdata[0].CbsStatus,
                    "CbsResponseCode": this.Headerdata[0].CbsResponseCode,
                    "CbsResponseMsg": this.Headerdata[0].CbsResponseMsg,
                    "JournalNo": this.Headerdata[0].JournalNo,
                    "AccountNo": this.Headerdata[0].AccountNo,
                    "PlannedAmount": this.Headerdata[0].PlannedAmount,
                    "FiscalYear": this.Headerdata[0].FiscalYear,
                    "PlannedAmountFuel": this.Headerdata[0].PlannedAmountFuel,
                    "RequestDate": this.Headerdata[0].RequestDate,
                    "BdoFlag": this.Headerdata[0].BdoFlag,
                    "MaxFuel": this.Headerdata[0].MaxFuel,
                    "MaxPrice": this.Headerdata[0].MaxPrice,
                    "VehType2w": this.Headerdata[0].VehType2w,
                    "VehNo2w": this.Headerdata[0].VehNo2w,
                    "Veh2wEli": this.Headerdata[0].Veh2wEli,
                    "VehType4w": this.Headerdata[0].VehType4w,
                    "VehNo4w": this.Headerdata[0].VehNo4w,
                    "Veh4wEli": this.Headerdata[0].Veh4wEli,
                    "ClaimDate": this.Headerdata[0].ClaimDate,
                    "AvailableLitres": this.Headerdata[0].AvailableLitres,
                    "AvailableLitres4w": this.Headerdata[0].AvailableLitres4w,
                    "AvailableLitres2w": this.Headerdata[0].AvailableLitres2w,
                    "RejectionComments": ""

                };
                this.getView().getModel("BDEModel").create("/BDEHeadSet", obj, {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idBtnApprove").setEnabled(true);
                        // sap.m.MessageToast.show("Request has been Approved");
                        // this.onPressNavbutton();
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
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idBtnApprove").setEnabled(true);
                        //  sap.m.MessageToast.show("Error"); 
                        var data = JSON.parse(error.responseText);
                        if (data) {
                            var Mssg = data.error.message.value;
                            that.onfunctionerror(Mssg);
                        } else {
                            var Mssg = error.responseText;
                            that.onfunctionerror(Mssg);
                        }

                        // var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        // sap.m.MessageBox.error(
                        //     Mssg, {
                        //     styleClass: bCompact ? "sapUiSizeCompact" : ""
                        // }
                        // );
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
                            that.onPressNavbutton();
                        }
                    }
                });
            },
            onPressNavbutton: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Approval");
            },

            onChangeSection: function (oEvent) {
                var oTitle = oEvent.getParameters().section._sInternalTitle;
                if (oTitle == "Request Created" || oTitle == "REQUEST CREATED") {
                    this.getView().byId("idBtnApprove").setVisible(true);
                    this.getView().byId("idBtnReject").setVisible(true);
                }
                if (oTitle == "Claim History" || oTitle == "CLAIM HISTORY") {
                    this.getView().byId("idBtnApprove").setVisible(false);
                    this.getView().byId("idBtnReject").setVisible(false);
                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, PerId));

                    var oBackEndModel = this.getOwnerComponent().getModel("BDEModel");
                    sap.ui.core.BusyIndicator.show();

                    //Claim History Table - Read call
                    oBackEndModel.read("/BDEHistorySet()", {
                        filters: aFilters,
                        success: (that._fGetClaimHisTSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },
               //Claim History
               _fGetClaimHisTSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("BDEClaimHistoryModel").setData(oData.results);
                that.getView().getModel("BDEClaimHistoryModel").updateBindings();
            },

        });
    });
