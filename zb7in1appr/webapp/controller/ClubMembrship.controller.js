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

		return Controller.extend("zb7in1appr.controller.ClubMembrship", {
			onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('ClubMembrship').attachPatternMatched(this._onObjectMatched, this);
            
			},
            _onObjectMatched: function (oEvent) {
                var that = this;
                var clubnameModel = new sap.ui.model.json.JSONModel();
                clubnameModel.setData([]);
                // clubnameModel.setData([{
                //     "Clubname" : "BANJK OF MAHARASHTRA",
                //     "key"      : "01"
                // }]);
                this.getView().setModel(clubnameModel, "clubnameModel");
                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.Headerdata = [];
                this.getView().setModel(AttachModel, "AttachModel");
                var oClubModel = new sap.ui.model.json.JSONModel();
                oClubModel.setData([]);
                this.getView().setModel(oClubModel, "oClubModel");

                var ReqId = oEvent.getParameter('arguments').RequestId;
                var PerId = Number(oEvent.getParameter('arguments').PfNo).toString();
                var OtherPernr = "";
              
                this.getView().getModel("ClubModel").read("/CLUB_APP_DETAILSet(RequestId='" + ReqId + "',PfNo='" + PerId + "')", {
                   
                    success: function (oData, response) {
                       
                        this.Headerdata.push(oData);
                        this.getView().getModel("oClubModel").setData(this.Headerdata);
                        this.getView().byId("idClaimeremTable").getItems()[0].getCells()[2].setSelectedKey(oData.ClubhouseClubaddress); 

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

                this.getView().getModel("ClubModel").read("/CLUB_LIST", {
                   
                    success: function (oData, response) {
                        this.getView().getModel("clubnameModel").setData(oData.results);  
                    }.bind(this),
                    error: function (error, response) {
                        
                    }.bind(this)

                });


                this.getView().getModel("ClubModel").read("/AppHeaderSet(Pernr='" + PerId + "',OtherPernr='" + OtherPernr + "')", {
                   
                    success: function (oData, response) {
                        debugger;
                       
                        this.getView().byId("idEmpApptext").setText("Name :" + oData.Ename);
                        this.getView().byId("idEmpApptextsnapped").setText(oData.Ename);
                        this.getView().byId("idempAppId").setText(Number(oData.Pernr).toString());
                        this.getView().byId("idBankBranchCode").setText(oData.ZbranchText + " (" + oData.Zbranch + ")");
                        this.getView().byId("idDesignation").setText(oData.ZbranchText + " (" + oData.Zcadre + ")");
                        this.getView().byId("idZone").setText(oData.ZzoneText + " (" + oData.Zzone + ")");
                        this.getView().byId("idAccount").setText(oData.Plstx+ " (" + oData.Plans + ")");
                        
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
            onchangestartdate : function(oEvent){
           var startdate = oEvent.getSource().getDateValue();
           var enddate = this.getView().byId("idClaimeremTable").getItems()[0].getCells()[5].getDateValue();
             if(startdate > enddate){
                oEvent.getSource().setValue("");  
                sap.m.MessageToast.show("Start Date should less than End Date");
             }
            },
            Pernrchange:function(oValue){
                if(Number(oValue).toString() === "0"){
                  return "";
                }
                
               },
               onPressAppr: function () {
                // var value = "A";
                var value = "Approved";
                this.onUpdatedata(value);

            },
            onPressRejectcall: function (Rejectstus) {
                // var value = "R";
                var value = "Rejected";
                
                var obj = {
                    "ClubhouseMembvalidstratdate" :   this.getView().byId("idClaimeremTable").getItems()[0].getCells()[4].getValue(),
                    "ClubhouseMembvalidenddate" :  this.getView().byId("idClaimeremTable").getItems()[0].getCells()[5].getValue(),
                    "ClaimStatus": value,
                    "ClubhouseClubname" : this.getView().byId("idClaimeremTable").getItems()[0].getCells()[2].getSelectedItem().getText(),
                    "ClubhouseClubaddress":this.getView().byId("idClaimeremTable").getItems()[0].getCells()[2].getSelectedKey(),
                    "REJECT_REASON":Rejectstus
              };
              this.getView().getModel("ClubModel").update("/CLUB_APP_DETAILSet(RequestId='" + this.Headerdata[0].RequestId + "',PfNo='" + this.Headerdata[0].PfNo + "')",obj, {
                success: function (oData, response) {
                    this.onPressNavbutton();  
                    sap.m.MessageToast.show("Request has been Rejected");
                    }.bind(this),
                error: function (error, response) {
                    sap.m.MessageToast.show("Error");
                }.bind(this)

            });    
            },
            handleClubnamechange :function(oEevnt){
                var Selkey = oEevnt.getSource().getSelectedKey();
                var Stext = oEevnt.getSource().getSelectedItem().getText();
                var Path = oEevnt.getSource().getBindingContext("oClubModel").getPath();
                var Modeldata = oEevnt.getSource().getModel("clubnameModel").getData();
                for(var i in Modeldata){
                    if(Modeldata[i].ClubAddress === Selkey){
                  this.getView().getModel("oClubModel").setProperty(Path + "/ClubhouseClubaddress", Modeldata[i].ClubAddress); 
                  this.getView().getModel("oClubModel").setProperty(Path + "/ClubhouseMembvalidstratdate", Modeldata[i].ClubVsdate); 
                  this.getView().getModel("oClubModel").setProperty(Path + "/ClubhouseMembvalidenddate", Modeldata[i].ClubVedate);     
                    }
                }  
            },
            onPressReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Reject Club Membership',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Club Membership',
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
            onUpdatedata : function(value){
               
                var that =  this;
             var fromdate = this.getView().byId("idClaimeremTable").getItems()[0].getCells()[4].getValue();
             var todate = this.getView().byId("idClaimeremTable").getItems()[0].getCells()[5].getValue();
             if(fromdate === ""){
                sap.m.MessageToast.show("Please select Membership Validity Start Date");  
                return;
             }   
             if(todate === ""){
                sap.m.MessageToast.show("Please select Membership Validity End Date");  
                return;
             }  
             this.getView().byId("idBtnApprove").setEnabled(false);
             sap.ui.core.BusyIndicator.show(); 
                var obj = {
                    "ClubhouseMembvalidstratdate" :   this.getView().byId("idClaimeremTable").getItems()[0].getCells()[4].getValue(),
                    "ClubhouseMembvalidenddate" :  this.getView().byId("idClaimeremTable").getItems()[0].getCells()[5].getValue(),
                    "ClaimStatus": value,
                    "ClubhouseClubname" : this.getView().byId("idClaimeremTable").getItems()[0].getCells()[2].getSelectedItem().getText(),
                     "ClubhouseClubaddress":this.getView().byId("idClaimeremTable").getItems()[0].getCells()[2].getSelectedKey(),
                    "REJECT_REASON": ""
              };
              this.getView().getModel("ClubModel").update("/CLUB_APP_DETAILSet(RequestId='" + this.Headerdata[0].RequestId + "',PfNo='" + this.Headerdata[0].PfNo + "')",obj, {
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
                    //sap.m.MessageToast.show("Error");
                    var data = JSON.parse(error.responseText);
                    //var Mssg = data.error.message.value;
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
