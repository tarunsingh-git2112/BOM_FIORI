sap.ui.define(["sap/ui/core/mvc/Controller","sap/m/Dialog","sap/m/Label","sap/m/Text","sap/m/TextArea","sap/m/Button","sap/m/library"],function(e,t,s,a,r,o,i){"use strict";return e.extend("zb7in1appr.controller.FestivalAdvPreAppr",{onInit:function(){this.getOwnerComponent().getRouter().getRoute("FestivalAdvPreAppr").attachPatternMatched(this._onObjectMatched,this)},_onObjectMatched:function(e){var t=this;var s=new sap.ui.model.json.JSONModel;s.setData([]);this.getView().setModel(s,"FestivalAdvPreLocalMDL");this.Headerdata=[];var a=e.getParameter("arguments").RequestId;var r=Number(e.getParameter("arguments").PfNo).toString();this.getView().getModel("FestPreModel").read("/Fest_pre_approverSet(RequestId='"+a+"',PfNo='"+r+"')",{success:function(e,t){debugger;this.Headerdata.push(e);this.getView().getModel("FestivalAdvPreLocalMDL").setData(e);if(e.FestadvprecloserCheckbox==="X"){this.getView().byId("idcheckbox").setSelected(true)}else{this.getView().byId("idcheckbox").setSelected(false)}}.bind(this),error:function(e,s){var r=JSON.parse(e.responseText);var o=r.error.message.value;sap.m.MessageBox.error(a+" - "+o,{title:"Information",actions:[sap.m.MessageBox.Action.OK],onClose:function(e){if(e==="OK"){t.onPressNavbutton()}}})}.bind(this)});var o="";this.getView().getModel().read("/ApprListheadSet(ApproverPfNo='"+r+"',OtherPfNo='"+o+"')",{success:function(e,t){debugger;this.getView().byId("idEmpApptext").setText("Name :"+e.Name);this.getView().byId("idEmpApptextsnapped").setText(e.Name);this.getView().byId("idempAppId").setText(Number(e.ApproverPfNo).toString());this.getView().byId("idBankBranchCode").setText(e.BranchTxt+" ("+e.Branch+")");this.getView().byId("idDesignation").setText(e.CadreText+" ("+e.Cadre+")");this.getView().byId("idZone").setText(e.ZzoneText+" ("+e.Zzone+")");this.getView().byId("idAccount").setText(e.Pfposition)}.bind(this),error:function(e,s){var r=JSON.parse(e.responseText);var o=r.error.message.value;sap.m.MessageBox.error(a+" - "+o,{title:"Information",actions:[sap.m.MessageBox.Action.OK],onClose:function(e){if(e==="OK"){t.onPressNavbutton()}}})}.bind(this)})},onPressRejectcall:function(e){var t=this.getView().byId("idsaction").getValue();this.Headerdata[0].ClaimAmnt=t;this.Headerdata[0].ClaimStatus="R";this.Headerdata[0].RejectReason=e;this.getView().getModel("FestPreModel").update("/Fest_pre_approverSet(RequestId='"+this.Headerdata[0].RequestId+"',PfNo='"+this.Headerdata[0].PfNo+"')",this.Headerdata[0],{success:function(e,t){sap.m.MessageToast.show("Request has been Rejected");this.onPressNavbutton()}.bind(this),error:function(e,t){sap.m.MessageToast.show("Error")}.bind(this)})},onPressReject:function(){var e=this;var a=e.getView();var n=new t({title:"Reject Festival Advance Preclosure",type:"Message",content:[new s({text:"Reject Festival Advance Preclosure",labelFor:"rejectDialogTextarea"}),new r("rejectDialogTextarea",{width:"100%",placeholder:"Add note",maxLength:30,showExceededText:true})],beginButton:new o({type:i.ButtonType.Reject,text:"Reject",press:function(){e._sAprComments=sap.ui.getCore().byId("rejectDialogTextarea").getValue();if(e._sAprComments.trim()===""){sap.ui.getCore().byId("rejectDialogTextarea").setValueState("Error")}else{sap.ui.getCore().byId("rejectDialogTextarea").setValueState("None");n.close();e.onPressRejectcall(e._sAprComments)}}}),endButton:new o({text:"Cancel",press:function(){n.close()}}),afterClose:function(){n.destroy()}});n.open()},onPressAppr:function(){this.getView().byId("idBtnApprove").setEnabled(false);sap.ui.core.BusyIndicator.show();var e=this;var t=this.getView().byId("idsaction").getValue();this.Headerdata[0].ClaimAmnt=t;this.Headerdata[0].ClaimStatus="A";this.Headerdata[0].RejectReason="";this.getView().getModel("FestPreModel").update("/Fest_pre_approverSet(RequestId='"+this.Headerdata[0].RequestId+"',PfNo='"+this.Headerdata[0].PfNo+"')",this.Headerdata[0],{success:function(t,s){sap.ui.core.BusyIndicator.hide();e.getView().byId("idBtnApprove").setEnabled(true);sap.m.MessageBox.success("Request has been Approved",{title:"Information",actions:[sap.m.MessageBox.Action.OK],onClose:function(t){if(t==="OK"){e.onPressNavbutton()}}})}.bind(this),error:function(t,s){e.getView().byId("idBtnApprove").setEnabled(true);sap.ui.core.BusyIndicator.hide();var a=JSON.parse(t.responseText);if(a){var r=a.error.message.value;e.onfunctionerror(r)}else{var r=t.responseText;e.onfunctionerror(r)}}.bind(this)})},onfunctionerror:function(e){var t=this;sap.m.MessageBox.error(e,{title:"Information",actions:[sap.m.MessageBox.Action.OK],onClose:function(e){if(e==="OK"){t.onPressNavbutton()}}})},onPressNavbutton:function(){var e=sap.ui.core.UIComponent.getRouterFor(this);e.navTo("Approval")}})});sap.ui.define([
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

		return Controller.extend("zb7in1appr.controller.FestivalAdvPreAppr", {
			onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('FestivalAdvPreAppr').attachPatternMatched(this._onObjectMatched, this);
           
			},
            _onObjectMatched: function (oEvent) {
                var that = this;
                var FestivalAdvPreLocalMDL = new sap.ui.model.json.JSONModel();
                FestivalAdvPreLocalMDL.setData([]);
                this.getView().setModel(FestivalAdvPreLocalMDL, "FestivalAdvPreLocalMDL");

                this.Headerdata = [];
               var ReqId = oEvent.getParameter('arguments').RequestId;
                var PerId = Number(oEvent.getParameter('arguments').PfNo).toString();
                // var ReqId = "ADP2021112311571600035250";
                // var PerId ="35250";
            this.getView().getModel("FestPreModel").read("/Fest_pre_approverSet(RequestId='" + ReqId + "',PfNo='" + PerId + "')", {
               
                success: function (oData, response) {
                    debugger;
                    this.Headerdata.push(oData);
                    this.getView().getModel("FestivalAdvPreLocalMDL").setData(oData);
                    if(oData.FestadvprecloserCheckbox === "X"){
                        this.getView().byId("idcheckbox").setSelected(true);
                    }else{
                        this.getView().byId("idcheckbox").setSelected(false);
                    }
                   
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
           var OtherPernr = "";
            this.getView().getModel().read("/ApprListheadSet(ApproverPfNo='" + PerId + "',OtherPfNo='" + OtherPernr + "')", {
                   
                success: function (oData, response) {
                    debugger;
                   
                    this.getView().byId("idEmpApptext").setText("Name :" + oData.Name);
                    this.getView().byId("idEmpApptextsnapped").setText(oData.Name);
                    this.getView().byId("idempAppId").setText(Number(oData.ApproverPfNo).toString());
                    this.getView().byId("idBankBranchCode").setText(oData.BranchTxt + " (" + oData.Branch + ")");
                    this.getView().byId("idDesignation").setText(oData.CadreText + " (" + oData.Cadre + ")");
                    this.getView().byId("idZone").setText(oData.ZzoneText + " (" + oData.Zzone + ")");
                    this.getView().byId("idAccount").setText(oData.Pfposition);
                    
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
        onPressRejectcall: function (Rejecttxt) {
            
            var Sanctionamt = this.getView().byId("idsaction").getValue();
            this.Headerdata[0].ClaimAmnt = Sanctionamt;
            this.Headerdata[0].ClaimStatus = "R";
            this.Headerdata[0].RejectReason = Rejecttxt;
            this.getView().getModel("FestPreModel").update("/Fest_pre_approverSet(RequestId='" + this.Headerdata[0].RequestId + "',PfNo='" + this.Headerdata[0].PfNo + "')", this.Headerdata[0], {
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
                title: 'Reject Festival Advance Preclosure',
                type: 'Message',
                content: [
                    new Label({
                        text: 'Reject Festival Advance Preclosure',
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
            this.getView().byId("idBtnApprove").setEnabled(false);
            sap.ui.core.BusyIndicator.show();
            var that =  this;
            var Sanctionamt = this.getView().byId("idsaction").getValue();
            this.Headerdata[0].ClaimAmnt = Sanctionamt;
            this.Headerdata[0].ClaimStatus = "A";
            this.Headerdata[0].RejectReason = "";
            this.getView().getModel("FestPreModel").update("/Fest_pre_approverSet(RequestId='" + this.Headerdata[0].RequestId + "',PfNo='" + this.Headerdata[0].PfNo + "')", this.Headerdata[0], {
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
                    that.getView().byId("idBtnApprove").setEnabled(true);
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
                   //var Mssg = data.error.message.value;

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
        },
		});
	});
