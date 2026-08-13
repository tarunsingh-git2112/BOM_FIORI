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
	function (Controller,Dialog, Label, Text, TextArea, Button, MobileLibrary) {
		"use strict";

		return Controller.extend("zb7in1appr.controller.MediAidAppr", {
			onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('MediAidAppr').attachPatternMatched(this._onObjectMatched, this);
           
			},
            _onObjectMatched: function (oEvent) {
                var that = this;
                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");
                
                var oMedAidReimListModel = new sap.ui.model.json.JSONModel();
                oMedAidReimListModel.setData([]);
                this.getView().setModel(oMedAidReimListModel, "oMedAidReimListModel");

                this.Headerdata = [];
                var ReqId = oEvent.getParameter('arguments').RequestId;
                var PerId = Number(oEvent.getParameter('arguments').PfNo).toString();
                this.appr = PerId;
                //var PerId = "";
                //var ReqId = "MED0003012520211129155706";
            this.getView().getModel("MediaidModel").read("/AppheaderSet(RequestId='" + ReqId + "',PfNo='" + PerId + "')", {
                urlParameters: {
                    "$expand": "MEDITEM_NAV"
                },
                success: function (oData, response) {
                    debugger;
                    this.Headerdata.push(oData);
                    this.getView().byId("idEmpApptext").setText("Name :" + oData.Name);
                    this.getView().byId("idEmpApptextsnapped").setText(oData.Name);
                    this.getView().byId("idempAppId").setText(Number(oData.PfNo).toString());
                    this.getView().byId("idBankBranchCode").setText(oData.BranchTxt + " (" + oData.Branch + ")");
                    this.getView().byId("idDesignation").setText(oData.CadreTxt + " (" + oData.Cadre + ")");
                    this.getView().byId("idZone").setText(oData.MediZoneTxt + " (" + oData.MediZone + ")");
                    this.getView().byId("idAccount").setText(oData.MediAccNo);
                    this.getView().byId("ideligibility").setValue(oData.MedEligblty);
                    this.getView().byId("idtot").setValue(oData.ClaimAmnt);
                    if(Number(oData.ClaimAmnt) > Number(oData.CurrYearBal)){
                        this.getView().byId("idsaction").setValue(oData.CurrYearBal);
                    }else if(Number(oData.ClaimAmnt) < Number(oData.CurrYearBal)){
                        this.getView().byId("idsaction").setValue(oData.ClaimAmnt); 
                    }else if(Number(oData.ClaimAmnt) === Number(oData.CurrYearBal)){
                        this.getView().byId("idsaction").setValue(oData.ClaimAmnt);
                    }
                    this.getView().byId("idcurrentyear").setValue(oData.CurrYearBal);
                    this.getView().byId("idclimeyear").setValue(oData.PerClaimYr);
                    this.getView().getModel("oMedAidReimListModel").setData(oData.MEDITEM_NAV.results);
                 
                 var filters = [];
                 var req = "MA0003012520211126175300"
            // filters.push(new sap.ui.model.Filter("ReqId", sap.ui.model.FilterOperator.EQ, req));
            filters.push(new sap.ui.model.Filter("ReqId", sap.ui.model.FilterOperator.EQ, ReqId));
            this.getView().getModel("MediaidModel").read("/Attacthmentset", {
                filters: filters,
                success: function (oData, response) {
                  
                    this.getView().getModel("AttachModel").setData(oData.results);
                }.bind(this),
                error: function (error, response) {
                   
                }.bind(this)

            });    

                }.bind(this),
                error: function (error, response) {
                    debugger;
                  var  data = JSON.parse(error.responseText);
                  var msg = data.error.message.value;
                  sap.m.MessageBox.error(
                    ReqId +" - "+ msg, {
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
        onPressNavbutton: function () {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("Approval");
        },
        onPressRejectcall: function (Rejecttxt) {
            
            var Sanctionamt = this.getView().byId("idsaction").getValue();
            var obj ={
                "Mandt" : this.Headerdata[0].Mandt,
                "RequestId" : this.Headerdata[0].RequestId,
                "PfNo" : this.Headerdata[0].PfNo,
                "ClaimDate" : this.Headerdata[0].MEDITEM_NAV.results[0].ClaimDate,
                "ClaimType" : this.Headerdata[0].ClaimType,
                "MonthYear" : this.Headerdata[0].MonthYear,
                "Name" : this.Headerdata[0].Name,
                "MediAccNo" : this.Headerdata[0].MediAccNo,
               "Cadre" : this.Headerdata[0].Cadre,
               "CadreTxt" : this.Headerdata[0].CadreTxt,
               "MediZone" : this.Headerdata[0].MediZone,
                "MediZoneTxt" : this.Headerdata[0].MediZoneTxt,
                "Branch" : this.Headerdata[0].Branch,
                "BranchTxt" : this.Headerdata[0].BranchTxt,
                "PerClaimYr" : this.Headerdata[0].PerClaimYr,
                "CurrYearBal" : this.Headerdata[0].CurrYearBal,
                "MedEligblty" : this.Headerdata[0].MedEligblty,
                //"Approver1" : this.Headerdata[0].Approver1,
                "Approver1" : this.appr,
                "ClaimAmnt" : this.Headerdata[0].ClaimAmnt,
               "SanctDate1" : this.Headerdata[0].SanctDate1,
                "SanctAmount" : Sanctionamt,
                "AttStatus" : this.Headerdata[0].AttStatus,
                "ClaimStatus" : "R",
                "ReqstMaker" : this.Headerdata[0].ReqstMaker,
                "ReqstChecker1" : this.Headerdata[0].ReqstChecker1,
                "ReqstBranch" : this.Headerdata[0].ReqstBranch,
                "FromAccNo" : this.Headerdata[0].FromAccNo,
                "Amount" : this.Headerdata[0].Amount,
                "ToAccNo" : this.Headerdata[0].ToAccNo,
                "StmntNarr" : this.Headerdata[0].StmntNarr,
                "CbsStatus" : this.Headerdata[0].CbsStatus,
                "CbsRespCode" : this.Headerdata[0].CbsRespCode,
                "CbsRespMsg" : this.Headerdata[0].CbsRespMsg,
                "JournalNo" : this.Headerdata[0].JournalNo,
                "CbsAccNo" : this.Headerdata[0].CbsAccNo,
                "OtherPfNo" : this.Headerdata[0].OtherPfNo,
                "ClaimCnt" : this.Headerdata[0].ClaimCnt,
                "Rej_Reason": Rejecttxt
                
            };
            this.getView().byId("idsaction").setValueState("None");
            
            this.getView().getModel("MediaidModel").update("/AppheaderSet(RequestId='" + this.Headerdata[0].RequestId + "',PfNo='" + this.Headerdata[0].PfNo + "')", obj, {
                success: function (oData, response) {
                    this.onPressNavbutton();
                    sap.m.MessageToast.show("Request has been Rejected");    
                }.bind(this),
                error: function (error, response) {
                  //  sap.m.MessageToast.show("Error");
                  var data = JSON.parse(error.responseText);
                  var Mssg = data.error.message.value;
                  var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                  sap.m.MessageBox.error(
                      Mssg, {
                      styleClass: bCompact ? "sapUiSizeCompact" : ""
                  }
                  );
                }.bind(this)

            }); 
           
        },
        onPressAppr: function () {
            sap.ui.core.BusyIndicator.show();
            this.getView().byId("idBtnApprove").setEnabled(false);
            var Sanctionamt = this.getView().byId("idsaction").getValue();
            var that =  this;
            var obj ={
                "Mandt" : this.Headerdata[0].Mandt,
                "RequestId" : this.Headerdata[0].RequestId,
                "PfNo" : this.Headerdata[0].PfNo,
                "ClaimDate" : this.Headerdata[0].MEDITEM_NAV.results[0].ClaimDate,
                "ClaimType" : this.Headerdata[0].ClaimType,
                "MonthYear" : this.Headerdata[0].MonthYear,
                "Name" : this.Headerdata[0].Name,
                "MediAccNo" : this.Headerdata[0].MediAccNo,
               "Cadre" : this.Headerdata[0].Cadre,
               "CadreTxt" : this.Headerdata[0].CadreTxt,
               "MediZone" : this.Headerdata[0].MediZone,
                "MediZoneTxt" : this.Headerdata[0].MediZoneTxt,
                "Branch" : this.Headerdata[0].Branch,
                "BranchTxt" : this.Headerdata[0].BranchTxt,
                "PerClaimYr" : this.Headerdata[0].PerClaimYr,
                "CurrYearBal" : this.Headerdata[0].CurrYearBal,
                "MedEligblty" : this.Headerdata[0].MedEligblty,
                //"Approver1" : this.Headerdata[0].Approver1,
                "Approver1" : this.appr,
                "ClaimAmnt" : this.Headerdata[0].ClaimAmnt,
               "SanctDate1" : this.Headerdata[0].SanctDate1,
                "SanctAmount" : Sanctionamt,
                "AttStatus" : this.Headerdata[0].AttStatus,
                "ClaimStatus" : "A",
                "ReqstMaker" : this.Headerdata[0].ReqstMaker,
                "ReqstChecker1" : this.Headerdata[0].ReqstChecker1,
                "ReqstBranch" : this.Headerdata[0].ReqstBranch,
                "FromAccNo" : this.Headerdata[0].FromAccNo,
                "Amount" : this.Headerdata[0].Amount,
                "ToAccNo" : this.Headerdata[0].ToAccNo,
                "StmntNarr" : this.Headerdata[0].StmntNarr,
                "CbsStatus" : this.Headerdata[0].CbsStatus,
                "CbsRespCode" : this.Headerdata[0].CbsRespCode,
                "CbsRespMsg" : this.Headerdata[0].CbsRespMsg,
                "JournalNo" : this.Headerdata[0].JournalNo,
                "CbsAccNo" : this.Headerdata[0].CbsAccNo,
                "OtherPfNo" : this.Headerdata[0].OtherPfNo,
                "ClaimCnt" : this.Headerdata[0].ClaimCnt,
                "Rej_Reason": ""
                
            };
            this.getView().getModel("MediaidModel").update("/AppheaderSet(RequestId='" + this.Headerdata[0].RequestId + "',PfNo='" + this.Headerdata[0].PfNo + "')", obj, {
                success: function (oData, response) {
                    sap.ui.core.BusyIndicator.hide();
                    // var data = JSON.parse(oData.responseText);
                    // var Mssg = data.error.message.value;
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
                    sap.ui.core.BusyIndicator.hide();
                    //sap.m.MessageToast.show("Error");
                    that.getView().byId("idBtnApprove").setEnabled(true); 
                    var data = JSON.parse(error.responseText);
                   // var Mssg = data.error.message.value;
                    if(data){
                        var Mssg = data.error.message.value;
                        that.onfunctionerror(Mssg);
                       }else{
                        var Mssg =error.responseText;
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
        onPressReject: function () {
            var self = this;
            var oView = self.getView();
            var oDialog = new Dialog({
                title: 'Reject Medical Aid Reimbursement',
                type: 'Message',
                content: [
                    new Label({
                        text: 'Reject Medical Aid Reimbursement',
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
        onfunctionerror:function(mesg){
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
         handleLinkPress: function (oEvent) {
            var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
            window.open(obj.Uri);
        }
		});
	});
