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

        return Controller.extend("zb7in1appr.controller.CurtainAppr", {
            onInit: function () {
                var oCurremModel = new sap.ui.model.json.JSONModel();
                oCurremModel.setData([]);
                this.getView().setModel(oCurremModel, "oCurremModel");
                this.getOwnerComponent().getRouter().getRoute('CurtainAppr').attachPatternMatched(this._onObjectMatched, this);
            },
            _onObjectMatched: function (oEvent) {
                var that = this;
                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.Headerdata = [];
                this.getView().setModel(AttachModel, "AttachModel");
                var ReqId = oEvent.getParameter('arguments').RequestId;
                var PerId = Number(oEvent.getParameter('arguments').PfNo).toString();
               // this.getView().byId("page").setTitleAlignment("Center");
               
                this.getView().getModel("CurtainModel").read("/CurtainApproverSet(RequestId='" + ReqId + "',PfNo='" + PerId + "')", {
                    urlParameters: {
                        "$expand": "CurtainItemNav"
                    },
                    success: function (oData, response) {
                        this.Headerdata.push(oData);
                        this.getView().byId("idEmpApptext").setText("Name :" + oData.Name);
                        this.getView().byId("idEmpApptextsnapped").setText(oData.Name);
                        this.getView().byId("idempAppId").setText(Number(oData.PfNo).toString());
                        this.getView().byId("idBankBranchCode").setText(oData.ZbranchText + " (" + oData.Branch + ")");
                        this.getView().byId("idDesignation").setText(oData.CadreText + " (" + oData.Cadre + ")");
                        this.getView().byId("idZone").setText(oData.ZzoneText + " (" + oData.Zzone + ")");
                        this.getView().byId("idAccount").setText(oData.AccountNo);
                        this.getView().byId("idtotinput").setValue(oData.Amount);
                        this.getView().byId("idsaction").setValue(parseFloat(oData.SanctionedAmount).toFixed(2));
                        this.getView().byId("ideligibility").setValue(oData.Eligibility);
                        this.getView().getModel("oCurremModel").setData(oData.CurtainItemNav.results);
                     
                     var filters = [];
                filters.push(new sap.ui.model.Filter("ReqId", sap.ui.model.FilterOperator.EQ, ReqId));
                this.getView().getModel("CurtainModel").read("/AttachmentSet", {
                    filters: filters,
                    success: function (oData, response) {
                      
                        this.getView().getModel("AttachModel").setData(oData.results);
                    }.bind(this),
                    error: function (error, response) {
                       
                    }.bind(this)

                });    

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
            onPressNavbutton: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Approval");
            },
             handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.Uri);
            },
            onUpdatedata: function (value) {
                var that = this;
                var Sanctionamt = this.getView().byId("idsaction").getValue();
                var Elgibleamt = this.getView().byId("ideligibility").getValue();
                var Totamt = this.getView().byId("idtotinput").getValue();
                if(Sanctionamt){
                    if(parseFloat(Sanctionamt) > parseFloat(Elgibleamt)){
                        sap.m.MessageToast.show("Sanction amount should not be greater than Eligible amount");
                        return;
                    }
                    if(parseFloat(Sanctionamt) > parseFloat(Totamt)){
                        sap.m.MessageToast.show("Sanction amount should not be greater than Total amount");
                        return;
                    }
                    sap.ui.core.BusyIndicator.show();
                    this.getView().byId("idsaction").setValueState("None"); 
                    this.getView().byId("idBtnApprove").setEnabled(false); 
                var obj = {
                      "RequestId" :  this.Headerdata[0].RequestId,
                      "PfNo" : this.Headerdata[0].PfNo,
                      //"SanctionedAmount" : Sanctionamt,
                      "ApproverStatus": value,
                      //"AttachmentStatus":value,
                      //"ClaimStatus":value,
                      "RejectionReason":""
                };
               this.getView().getModel("CurtainModel").update("/CurtainApproverSet(RequestId='" + this.Headerdata[0].RequestId + "',PfNo='" + this.Headerdata[0].PfNo + "')",obj, {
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
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idBtnApprove").setEnabled(true);
                        //sap.m.MessageToast.show("Error");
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
            }else{
                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idBtnApprove").setEnabled(true);
                this.getView().byId("idsaction").setValueState("Error");
                 var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Provide Sanction Amount", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
            }   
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
            onPressAppr:function(){
               var value ="A";
             this.onUpdatedata(value);

            },
            onPressRejectcall:function(rejecttxt){
                var Sanctionamt = this.getView().byId("idsaction").getValue(); 
                var value ="R";
                this.getView().byId("idsaction").setValueState("None");  
                var obj = {
                      "RequestId" :  this.Headerdata[0].RequestId,
                      "PfNo" : this.Headerdata[0].PfNo,
                     // "SanctionedAmount" : Sanctionamt,
                      "ApproverStatus": value,
                      //"AttachmentStatus":value,
                      //"ClaimStatus":value,
                      "RejectionReason":rejecttxt
                };
               this.getView().getModel("CurtainModel").update("/CurtainApproverSet(RequestId='" + this.Headerdata[0].RequestId + "',PfNo='" + this.Headerdata[0].PfNo + "')",obj, {
                    success: function (oData, response) {
                        sap.m.MessageToast.show("Request has been Rejected");
                        this.onPressNavbutton();  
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
            onPressReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Reject Curtain Reimbursement',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Curtain Reimbursement',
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
            }

        });
    });
