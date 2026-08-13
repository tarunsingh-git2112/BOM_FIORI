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

        return Controller.extend("zb7in1appr.controller.UniformAppr", {
            onInit: function () {

                this.getOwnerComponent().getRouter().getRoute('UniformAppr').attachPatternMatched(this._onObjectMatched, this);

            },
            _onObjectMatched: function (oEvent) {
                var that = this;
                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

                var oUniformModel = new sap.ui.model.json.JSONModel();
                oUniformModel.setData([]);
                this.getView().setModel(oUniformModel, "oUniformModel");
                this.Headerdata = [];
                 var ReqId = oEvent.getParameter('arguments').RequestId;
                //var ReqId = "Uniform20211117183254";
                //var areq = "Uniform20211119115154";
                var PerId = Number(oEvent.getParameter('arguments').PfNo).toString();
                // this.getView().byId("page").setTitleAlignment("Center");

                this.getView().getModel("UniformModel").read("/UNIF_HEADSet(RequestId='" + ReqId + "',PfNo='" + PerId + "')", {
                    urlParameters: {
                        "$expand": "HDRTOITMNAV"
                    },
                    success: function (oData, response) {
                        this.Headerdata.push(oData);
                        this.getView().byId("idEmpApptext").setText("Name :" + oData.Name);
                        this.getView().byId("idEmpApptextsnapped").setText(oData.Name);
                        this.getView().byId("idempAppId").setText(Number(oData.PfNo).toString());
                        this.getView().byId("idBankBranchCode").setText(oData.BranchTxt + " (" + oData.Branch + ")");
                        this.getView().byId("idDesignation").setText(oData.CadreTxt + " (" + oData.Cadre + ")");
                        this.getView().byId("idZone").setText(oData.ZzoneText + " (" + oData.Zzone + ")");
                        this.getView().byId("idAccount").setText(oData.AccountNo);
                        this.getView().byId("idinput").setValue(Number(oData.Amount).toString());
                        if(oData.HDRTOITMNAV.results.length > 0){
                        this.getView().byId("idsaction").setValue(Number(oData.HDRTOITMNAV.results[0].TotalAmount).toString());
                        this.getView().byId("ideligibility").setValue(Number(oData.HDRTOITMNAV.results[0].TotalAmount).toString());
                        }else{
                            this.getView().byId("idsaction").setValue("");
                            this.getView().byId("ideligibility").setValue("");       
                        }
                        if(oData.CurrBillDate=== "0000-00-00"){
                      this.getView().byId("idcurrentbill").setValue("");
                        }else{
                        this.getView().byId("idcurrentbill").setValue(oData.CurrBillDate);
                        }
                        if(oData.Lastclaimsummer === "0000-00-00"){
                            this.getView().byId("idsummeuniform").setValue(""); 
                        }else{
                        this.getView().byId("idsummeuniform").setValue(oData.Lastclaimsummer);
                        }
                        this.getView().byId("idwinteruniform").setValue(oData.Lastclaimwinter);
                        this.getView().getModel("oUniformModel").setData(oData.HDRTOITMNAV.results);

                        var filters = [];
                        filters.push(new sap.ui.model.Filter("Reqid", sap.ui.model.FilterOperator.EQ, ReqId));
                        this.getView().getModel("UniformModel").read("/ATTACHMENTSet", {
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
            Pernrchange: function (oValue) {
               // return Number(oValue).toString();
                return oValue.replace(/^0+/, ''); 
            },
            
            onPressNavbutton: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Approval");
            },
            onPressAppr: function () {
                sap.ui.core.BusyIndicator.show(0);
                this.getView().byId("idBtnApprove").setEnabled(false);
                var that =  this; 
                var value = "Approve";
                var Sanctionamt = this.getView().byId("idsaction").getValue();
                if(Sanctionamt){
                    this.getView().byId("idsaction").setValueState("None"); 
                var obj = {
                    "RequestId": this.Headerdata[0].RequestId,
                    "ApprovalStatus": value,
                    "PfNo": this.Headerdata[0].PfNo,
                    "SanctAmount":Sanctionamt,
                    "RejectionStatus": ""
                };
                this.getView().getModel("UniformModel").update("/UNIF_HEADSet(RequestId='" + this.Headerdata[0].RequestId + "',PfNo='" + this.Headerdata[0].PfNo + "')", obj, {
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
                       if(data){
                        var Mssg = data.error.message.value;
                        that.onfunctionerror(Mssg);
                       }else{
                        var Mssg =error.responseText;
                        that.onfunctionerror(Mssg);
                       }
                    //    var Mssg = data.error.message.value;
                    //    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    //    sap.m.MessageBox.error(
                    //        Mssg, {
                    //        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    //    }
                    //    );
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
            onPressRejectcall: function (Rejtreason) {
                sap.ui.core.BusyIndicator.show(0);
                var value = "Reject";
                var Sanctionamt = this.getView().byId("idsaction").getValue();
                var obj = {
                    "RequestId": this.Headerdata[0].RequestId,
                    "ApprovalStatus": value,
                    "PfNo": this.Headerdata[0].PfNo,
                    "SanctAmount":Sanctionamt,
                    "RejectionStatus": Rejtreason
                };
                this.getView().getModel("UniformModel").update("/UNIF_HEADSet(RequestId='" + this.Headerdata[0].RequestId + "',PfNo='" + this.Headerdata[0].PfNo + "')", obj, {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        sap.m.MessageToast.show("Request has been Rejected");
                        this.onPressNavbutton();
                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
                        sap.m.MessageToast.show("Error");
                    }.bind(this)

                });
            },
            onPressReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Reject Uniform Reimbursement',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Uniform Reimbursement',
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
            }
        });
    });
