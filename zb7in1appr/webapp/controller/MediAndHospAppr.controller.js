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

        return Controller.extend("zb7in1appr.controller.MediAndHospAppr", {
            onInit: function () {
                var oHosremModel = new sap.ui.model.json.JSONModel();
                oHosremModel.setData([]);
                this.getView().setModel(oHosremModel, "oHosremModel");
                this.getOwnerComponent().getRouter().getRoute('MediAndHospAppr').attachPatternMatched(this._onObjectMatched, this);


            },
            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.Uri);
            },
            _onObjectMatched: function (oEvent) {
                var that = this;
                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.Headerdata = [];
                this.getView().setModel(AttachModel, "AttachModel");
                var ReqId = oEvent.getParameter('arguments').RequestId;
                var req = "MEDIHOSP181711";
                var PerId = Number(oEvent.getParameter('arguments').PfNo).toString();
                //this.getView().byId("page").setTitleAlignment("Center");

                this.getView().getModel("MediHosModel").read("/medhospHeadSet(RequestId='" + ReqId + "',PfNo='" + PerId + "')", {
                    urlParameters: {
                        "$expand": "HospItemNav"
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
                        this.getView().byId("idtotinput").setValue(oData.ClaimAmount);
                        if (oData.Retiree === "Yes") {
                            this.getView().byId("idretireetxt").setText("Yes");
                            
                        } else {
                            this.getView().byId("idretireetxt").setText("No");
                        }
                        this.getView().getModel("oHosremModel").setData(oData.HospItemNav.results);

                        var filters = [];
                        filters.push(new sap.ui.model.Filter("ReqId", sap.ui.model.FilterOperator.EQ, ReqId));
                        this.getView().getModel("MediHosModel").read("/AttachmentSet", {
                            filters: filters,
                            success: function (oData, response) {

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
                this.getView().byId("idBtnApprove").setEnabled(true);
            },
            onBillchange:function(value){
                return value.replace(/^0+/, '');  
              // return Number(value).toString();
            },
            onUpdatedata: function (value) {
                sap.ui.core.BusyIndicator.show();
                var descisson = "A";
                var that =  this; 
                var Sanctionamt = this.getView().byId("idsaction").getValue();
                var ClimeAmt = this.getView().byId("idtotinput").getValue(); 
                if(Number(Sanctionamt) > Number(ClimeAmt)){
                    sap.ui.core.BusyIndicator.hide();
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Sanction Amount should not be greater than Total Claim Amount", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                    return;
                }
                if (Sanctionamt) {
                    this.getView().byId("idsaction").setValueState("None");
                    var obj = {
                        "RequestId": this.Headerdata[0].RequestId,
                        "PfNo": this.Headerdata[0].PfNo,
                        "ScantionAmount": Sanctionamt,
                        "ClaimStatus": descisson,
                        "RejectionReason":"",
                        "Approver1Comment":value
                    };
                    this.getView().byId("idBtnApprove").setEnabled(false);
                    this.getView().getModel("MediHosModel").update("/medhospHeadSet(RequestId='" + this.Headerdata[0].RequestId + "',PfNo='" + this.Headerdata[0].PfNo + "')", obj, {
                        success: function (oData, response) {
                            // sap.m.MessageToast.show("Request has been Approved");
                            // this.onPressNavbutton();
                            sap.ui.core.BusyIndicator.hide();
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
                } else {
                    sap.ui.core.BusyIndicator.hide();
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
            onPressAppr: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Approve Medical and Hospitalization Expences',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Approve Medical and Hospitalization Expences',
                            labelFor: 'approveDialogTextarea'
                        }),
                        new TextArea('approveDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 100,
                            tooltip:'100 characters can be allowed',
                            showExceededText: false
                            
                        })
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Accept,
                        text: 'Approve',
                        press: function () {
                            self._sAprComments = sap.ui.getCore().byId('approveDialogTextarea').getValue();

                            if (self._sAprComments.trim() === "") {
                                sap.ui.getCore().byId('approveDialogTextarea').setValueState("Error");
                            } else {
                                sap.ui.getCore().byId('approveDialogTextarea').setValueState("None");
                                oDialog.close();
                                self.onUpdatedata(self._sAprComments);
                                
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

                
              //  this.onUpdatedata(value);

            },
            onPressRejectcall: function (Rejecttxt) {
                var value = "R";
                var Sanctionamt = this.getView().byId("idsaction").getValue();
                this.getView().byId("idsaction").setValueState("None");
                var obj = {
                    "RequestId": this.Headerdata[0].RequestId,
                    "PfNo": this.Headerdata[0].PfNo,
                    "ScantionAmount": Sanctionamt,
                    "ClaimStatus": value,
                    "Approver1Comment":"",
                    "RejectionReason":Rejecttxt
                };
                this.getView().getModel("MediHosModel").update("/medhospHeadSet(RequestId='" + this.Headerdata[0].RequestId + "',PfNo='" + this.Headerdata[0].PfNo + "')", obj, {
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
                    title: 'Reject Medical and Hospitalization Expences',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Medical and Hospitalization Expences',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 100,
                            tooltip:'100 characters can be allowed',
                            showExceededText: false
                            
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
