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

        return Controller.extend("zleaveapprover.controller.LeaveDetails", {
            onInit: function () {

                // iOS-specific customization added on 25.9.2025 (Adi)
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("footerToolbar");
                    if (oToolbar) {
                        oToolbar.removeAllContent();

                        var oI18nModel = this.getView().getModel("i18n");

                        var sApproveText = "Approve";
                        var sRejectText = "Reject";

                        if (oI18nModel && oI18nModel.getResourceBundle()) {
                            var oBundle = oI18nModel.getResourceBundle();
                            sApproveText = oBundle.getText("Approve");
                            sRejectText = oBundle.getText("Reject");
                        }

                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button({
                                    text: sApproveText,
                                    type: "Accept",
                                    icon: "sap-icon://sys-enter-2",
                                    press: this.onAcceptPress.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: sRejectText,
                                    type: "Reject",
                                    icon: "sap-icon://decline",
                                    press: this.onRejectPress.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(new sap.m.ToolbarSpacer());
                        oToolbar.addContent(oHBox);
                    }
                }


                this.getOwnerComponent().getRouter().getRoute('LeaveCancel').attachPatternMatched(this._onObjectMatched, this);
            },
            _onObjectMatched: function (oEvent) {
                debugger;
                var ReqId = oEvent.getParameter('arguments').ReqId;
                var PerId = Number(oEvent.getParameter('arguments').EMPID).toString();
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var sPernr = fnGetuser.substring(2, 7);
                }
                else {
                    var sPernr = "00022924";
                }
                // var sPernr = "00022924";
                this.getView().getModel().read("/CancelLeaveSet(ReqId='" + ReqId + "',Pernr='" + PerId + "')", {

                    success: function (oData, response) {
                        this.array = [];
                        this.array.push(oData);
                        // this.getView().byId("idEmptext").setText(oData.Name);
                        // this.getView().byId("idempId").setText(oData.Pernr);
                        this.getView().byId("idLeavetype").setText(oData.LeaveText);
                        this.getView().byId("idLeavesubtype").setText(oData.LeaveSub);
                        this.getView().byId("idNamedetailse").setText(oData.Name);
                        this.getView().byId("idempdetails").setText(oData.Pernr);
                        if (oData.LeaveType === "CL") {
                            this.getView().byId("idLeaveDays").setVisible(true);
                            this.getView().byId("idLeavestartdate").setVisible(false);
                            this.getView().byId("idleaveEnddate").setVisible(false);
                            this.getView().byId("idLeaveDays").setText(oData.ClDate1 + " , " + oData.ClDate2 + " , " + oData.ClDate3 + " , " + oData.ClDate4);
                            this.getView().byId("idLeavestartdate").setText(oData.StartDate);
                            this.getView().byId("idleaveEnddate").setText(oData.EndDate);
                        } else {
                            this.getView().byId("idLeaveDays").setVisible(false);
                            this.getView().byId("idLeavestartdate").setVisible(true);
                            this.getView().byId("idleaveEnddate").setVisible(true);
                            this.getView().byId("idLeavestartdate").setText(oData.StartDate);
                            this.getView().byId("idleaveEnddate").setText(oData.EndDate);
                        }
                        this.getView().byId("idtypeofvisit").setText(oData.VisitType);
                        this.getView().byId("iddesc").setText(oData.ReqComments);
                        // if (oData.LfcTaken === "X") {
                        //     this.getView().byId("idlfctaken").setSelected(true);
                        // } else {
                        //     this.getView().byId("idlfctaken").setSelected(false);
                        // }
                        // this.getView().byId("idLeaveEncas").setText(oData.LeaveEncashDays);
                        this.getView().byId("idLeavePlanned").setText(oData.ResumeDate);
                    }.bind(this),
                    error: function (error, response) {

                    }.bind(this)

                });
                var value = Number(sPernr).toString();
                this.getView().getModel().read("/AppHeaderSet(Pernr='" + value + "')", {

                    success: function (oData, response) {
                        this.getView().byId("idEmptext").setText("Name :" + oData.Ename);
                        //this.getView().byId("idEmpApptextsnapped").setText(oData.Ename);
                        this.getView().byId("idempId").setText(Number(oData.Pernr).toString());
                        // this.getView().byId("idZonalBranch").setText(oData.Zzone);
                        this.getView().byId("idBankBranchCode").setText(oData.ZbranchText + " (" + oData.Zbranch + ")");
                        this.getView().byId("idDesignation").setText(oData.CadreDesignation + " (" + oData.Zcadre + ")");

                    }.bind(this),
                    error: function (error, response) {

                    }.bind(this)

                });

            },
            onPressNavbutton: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("LeaveApprover");
            },
            onRejectPress: function () {
                var self = this;
                var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                var oView = self.getView();
                var emp = this.getView().byId("idEmptext").getText();
                var oDialog = new Dialog({
                    title: oResourceBundle.getText("rejecttheLeaveRequest"),
                    type: 'Message',
                    content: [
                        new Label({
                            text: oResourceBundle.getText("rejectConfirmationMessage", [emp]),
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: oResourceBundle.getText("requiredNote"),
                            maxLength: 250,
                            showExceededText: true
                        })
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Reject,
                        text: oResourceBundle.getText("reject"),
                        press: function () {
                            self._sAprComments = sap.ui.getCore().byId('rejectDialogTextarea').getValue();

                            if (self._sAprComments.trim() === "") {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("Error");
                            } else {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("None");
                                oDialog.close();
                                self.array[0].ApprDecision = "0";
                                self.array[0].ApprComments = self._sAprComments;
                                self.getView().getModel().create("/CancelLeaveSet", self.array[0], {

                                    success: function (oData, response) {
                                        sap.m.MessageToast.show("Request has been Rejected");

                                    }.bind(self),

                                    error: function (error) {
                                        sap.m.MessageToast.show("Error");
                                    }.bind(self)

                                });
                                var oRouter = sap.ui.core.UIComponent.getRouterFor(self);
                                oRouter.navTo("LeaveApprover");
                            }
                        }
                    }),
                    endButton: new Button({
                        text: oResourceBundle.getText("cancel"),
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
            onAcceptPress: function () {
                var self = this;
                var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                var oView = self.getView();
                var emp = this.getView().byId("idEmptext").getText();
                var oDialog = new Dialog({
                    title: oResourceBundle.getText("ApproveLeaveRequest"),
                    type: 'Message',
                    content: [
                        new Label({
                            text: oResourceBundle.getText("approveConfirmationMessage", [emp]),
                            labelFor: 'approveDialogTextarea'
                        }),
                        new TextArea('approveDialogTextarea', {
                            width: '100%',
                            placeholder: oResourceBundle.getText("optionalNote"),
                            maxLength: 250,
                            showExceededText: true
                        })
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Accept,
                        text: oResourceBundle.getText("approve"),
                        press: function () {
                            self._Comments = sap.ui.getCore().byId('approveDialogTextarea').getValue();
                            oDialog.close();
                            self.array[0].ApprDecision = "1";
                            self.array[0].ApprComments = self._Comments;
                            self.getView().getModel().create("/CancelLeaveSet", self.array[0], {

                                success: function (oData, response) {
                                    sap.m.MessageToast.show("Request has been Approved");

                                }.bind(self),

                                error: function (error) {
                                    // sap.m.MessageToast.show("Error");
                                    sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                                }.bind(self)

                            });
                            var oRouter = sap.ui.core.UIComponent.getRouterFor(self);
                            oRouter.navTo("LeaveApprover");
                        }
                    }),
                    endButton: new Button({
                        text: oResourceBundle.getText("cancel"),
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