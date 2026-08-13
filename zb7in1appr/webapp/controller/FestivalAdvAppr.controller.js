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

		return Controller.extend("zb7in1appr.controller.FestivalAdvAppr", {
			onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('FestivalAdvAppr').attachPatternMatched(this._onObjectMatched, this);
           
			},
            _onObjectMatched: function (oEvent) {
                var that = this;
                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");
                this.Headerdata = [];
                var ReqId = oEvent.getParameter('arguments').RequestId;
                var PerId = Number(oEvent.getParameter('arguments').PfNo).toString();
               // var ReqId = "FA0003012520211123112031";
               var FestivalAdvLocalMDL = new sap.ui.model.json.JSONModel();
               FestivalAdvLocalMDL.setData([]);
               this.getView().setModel(FestivalAdvLocalMDL, "FestivalAdvLocalMDL");
            this.getView().getModel("FestAdvModel").read("/Fest_adv_approverSet(RequestId='" + ReqId + "',PfNo='" + PerId + "')", {
               
                success: function (oData, response) {
                    debugger;
                   // var floatInstance = sap.ui.core.format.NumberFormat.getFloatInstance();
                    this.Headerdata.push(oData);
                    this.getView().byId("idEmpApptext").setText("Name :" + oData.Name);
                    this.getView().byId("idEmpApptextsnapped").setText(oData.Name);
                    this.getView().byId("idempAppId").setText(Number(oData.PfNo).toString());
                    this.getView().byId("idBankBranchCode").setText(oData.ZbranchText + " (" + oData.Branch + ")");
                    this.getView().byId("idDesignation").setText(oData.CadreText + " (" + oData.Cadre + ")");
                    this.getView().byId("idZone").setText(oData.ZzoneText + " (" + oData.Zzone + ")");
                    this.getView().byId("idAccount").setText(oData.Accountno);
                   // this.getView().byId("idsaction").setValue(floatInstance.format(oData.Claimamount));
                    this.getView().getModel("FestivalAdvLocalMDL").setData(oData);
                   
                }.bind(this),
                error: function (error, response) {
                    debugger;
                    this.getView().byId("idEmpApptext").setText("Name :");
                    this.getView().byId("idEmpApptextsnapped").setText("");
                    this.getView().byId("idempAppId").setText("");
                    this.getView().byId("idBankBranchCode").setText("");
                    this.getView().byId("idDesignation").setText("");
                    this.getView().byId("idZone").setText("");
                    this.getView().byId("idAccount").setText("");
                    this.getView().byId("idsaction").setValue("");  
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
              
            var filters = [];
            var req= "FA0003525020211119184539";
            //filters.push(new sap.ui.model.Filter("ReqId", sap.ui.model.FilterOperator.EQ, req));
             filters.push(new sap.ui.model.Filter("ReqId", sap.ui.model.FilterOperator.EQ, ReqId));
            this.getView().getModel("FestAdvModel").read("/AttachmentSet", {
                filters: filters,
                success: function (oData, response) {
                    debugger;
                    this.getView().getModel("AttachModel").setData(oData.results);
                }.bind(this),
                error: function (error, response) {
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
        ondatechange:function(oDate){
            var value = Number(oDate).toString();
            if(value === "0"){
           return "";
            }else{
               return oDate; 
            }
        },
        handleLinkPress: function (oEvent) {
            var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
            window.open(obj.Uri);
        },
        onPressRejectcall: function (Rejecttxt) {
            var Sanctionamt = this.getView().byId("idsaction").getValue();
            this.Headerdata[0].ClaimStatus = "R";
            this.Headerdata[0].SanctionAmt = parseFloat(Sanctionamt.toString().replace(/\,/g, ""))+"";
            this.Headerdata[0].RejectReason = Rejecttxt;
            this.getView().getModel("FestAdvModel").update("/Fest_adv_approverSet(RequestId='" + this.Headerdata[0].RequestId + "',PfNo='" + this.Headerdata[0].PfNo + "')", this.Headerdata[0], {
                success: function (oData, response) {
                    sap.m.MessageToast.show("Request has been Rejected");
                    this.onPressNavbutton();
                }.bind(this),
                error: function (error, response) {
                    sap.m.MessageToast.show("Error");
                }.bind(this)

            }); 
           
        },
        onPressReject: function () {
            var self = this;
            var oView = self.getView();
            var oDialog = new Dialog({
                title: 'Reject Festival Advance',
                type: 'Message',
                content: [
                    new Label({
                        text: 'Reject Festival Advance',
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
        onPressAppr: function () {
            sap.ui.core.BusyIndicator.show();
            this.getView().byId("idBtnApprove").setEnabled(false);
            var that =  this;
            var Sanctionamt = this.getView().byId("idsaction").getValue();
            this.Headerdata[0].SanctionAmt = parseFloat(Sanctionamt.toString().replace(/\,/g, ""))+"";
            this.Headerdata[0].ClaimStatus = "A";
            this.Headerdata[0].RejectReason = "";
            this.getView().getModel("FestAdvModel").update("/Fest_adv_approverSet(RequestId='" + this.Headerdata[0].RequestId + "',PfNo='" + this.Headerdata[0].PfNo + "')", this.Headerdata[0], {
                success: function (oData, response) {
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
                    sap.ui.core.BusyIndicator.hide();
                    that.getView().byId("idBtnApprove").setEnabled(true);
                   // sap.m.MessageToast.show("Error");
                   var data = JSON.parse(error.responseText);
                   //var Mssg = data.error.message.value;
                   if(data){
                    var Mssg = data.error.message.value;
                    that.onfunctionerror(Mssg);
                   }else{
                    var Mssg =error.responseText;
                    that.onfunctionerror(Mssg);
                   }
                //    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                //    sap.m.MessageBox.error(
                //        Mssg, {
                //        styleClass: bCompact ? "sapUiSizeCompact" : ""
                //    }
                //    );
                }.bind(this)

            }); 
           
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
        onPressNavbutton: function () {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("Approval");
        }
		});
	});
