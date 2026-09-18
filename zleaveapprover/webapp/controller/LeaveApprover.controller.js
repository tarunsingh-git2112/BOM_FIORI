sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/routing/History",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    'sap/m/Dialog',
    'sap/m/Button',
    'sap/m/ButtonType',
    'sap/m/Text',
    "sap/m/Label",
    "sap/m/TextArea",
    "sap/m/library",
    'sap/ui/layout/form/SimpleForm',
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, Filter, FilterOperator, History, MessageToast, MessageBox, Dialog, Button, ButtonType, Text, Label, TextArea, MobileLibrary, SimpleForm) {
        "use strict";
        var that, ApproverTableMDL, MessageBox, CancelTableMDL, sPernr, ListModel, value, oDialog1;
        return Controller.extend("zleaveapprover.controller.LeaveApprover", {
            onInit: function () {
                that = this;
                this.getOwnerComponent().getRouter().getRoute("LeaveApprover").attachPatternMatched(this._onObjectMatched, this);
            },

            onInputLivechange: function (oEvent) {
                var regex = /^[0-9., ]+$/;
                var oInput = oEvent.getSource();
                var oInputValue = oInput.getValue();
                if (regex.test(oInputValue)) {
                    this.getView().byId("idEmpuser").setValueState("None");
                    oInput.setValue(oInputValue);
                } else {
                    this.getView().byId("idEmpuser").setValueState("Error");
                    oEvent.getSource().setValueStateText("Please Enter Valied User");
                }
            },

            _onObjectMatched: function () {

                //Approver Table
                var sEmptyUC = [];
                ApproverTableMDL = new JSONModel([]);
                ApproverTableMDL.setData(sEmptyUC);
                ApproverTableMDL.setSizeLimit("10000");
                this.getView().setModel(ApproverTableMDL, "ApproverTableMDL");

                //Cancel Table
                var sEmptyUC = [];
                CancelTableMDL = new JSONModel();
                CancelTableMDL.setData(sEmptyUC);
                CancelTableMDL.setSizeLimit("10000");
                this.getView().setModel(CancelTableMDL, "CancelTableMDL");


                ListModel = new sap.ui.model.json.JSONModel();
                ListModel.setData([]);
                this.getView().setModel(ListModel, "ListModel");

                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    sPernr = fnGetuser.substring(2, 7);
                }
                else {
                    //  sPernr = "22924";
                    //  sPernr = "13825";
                    //  sPernr = "16848";
                    //  sPernr = "24080";
                    //  sPernr = "14787";
                    // sPernr = "20072";
                    // sPernr = "24595";
                    // sPernr = "16415";
                    // sPernr = "24555";
                }

                // sPernr = "20072";
                // sPernr = "33343";
                // sPernr = "13825";
                // sPernr = "16415";

                this.getView().byId("idStartDate").setDateValue(new Date());
                this.fGetCall();
            },

            fGetCall: function () {
                this.getView().byId("idStartDate").setDateValue(new Date());

                // var value = Number(sPernr).toString();

                // // var value  ="16848";

                // var aFilters = [];
                // aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, value));
                var PerId = Number(sPernr).toString();

                // //Approver Table - Read Call
                // var oBackEndModel = that.getOwnerComponent().getModel();
                // sap.ui.core.BusyIndicator.show();

                // //Cancel Table - Read Call
                // oBackEndModel.read("/CancelListSet()", {
                //     filters: aFilters,
                //     success: (that._fGetCancelTSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                // oBackEndModel.read("/ApproveListSet()", {
                //     filters: aFilters,
                //     success: (that._fGetApproverTSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                // var PerId = Number("16848").toString();
                this.getView().getModel().read("/AppHeaderSet(Pernr='" + PerId + "')", {

                    success: function (oData, response) {
                        var url = window.location.href.split('#')[0];
                        if ((oData.Status_otp == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status_otp == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status_otp == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                            that.OTP();
                        } else {
                            this.getView().byId("idEmpApptext").setText("Name :" + oData.Ename);
                            this.getView().byId("idEmpApptextsnapped").setText(oData.Ename);
                            this.getView().byId("idempAppId").setText(Number(oData.Pernr).toString());
                            // this.getView().byId("idZonalBranch").setText(oData.Zzone);
                            this.getView().byId("idBankBranchCode").setText(oData.ZbranchText + " (" + oData.Zbranch + ")");
                            this.getView().byId("idDesignation").setText(oData.CadreDesignation + " (" + oData.Zcadre + ")");

                            //Get Call Function for Cancel Table and Approver
                            var value = Number(sPernr).toString();

                            // var value  ="16848";

                            var aFilters = [];
                            aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, value));
                            var PerId = Number(sPernr).toString();


                            var oBackEndModel = that.getOwnerComponent().getModel();
                            sap.ui.core.BusyIndicator.show();

                            //Cancel Table - Read Call
                            oBackEndModel.read("/CancelListSet()", {
                                filters: aFilters,
                                success: (that._fGetCancelTSuccess),
                                error: (that._fBackEndInvocationError)
                            });
                            //Approver Table - Read Call
                            oBackEndModel.read("/ApproveListSet()", {
                                filters: aFilters,
                                success: (that._fGetApproverTSuccess),
                                error: (that._fBackEndInvocationError)
                            });
                        }

                    }.bind(this),
                    error: function (error, response) {

                    }.bind(this)

                });
            },

            //Navigate to Home Page
            onNavToHomePage: function () {
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                oCrossAppNavigator.isIntentSupported(["Shell-home"])
                    .done(function (aResponses) { })
                    .fail(function () { });
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        shellHash: "#Shell-home"
                        // semanticObject: "Shell",
                        // action: "home"
                    }

                }));

                var url = window.location.href.split('#')[0] + hash;
                // sap.m.URLHelper.redirect(url, true);
                sap.m.URLHelper.redirect(url);
            },

            OTP: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: '',
                    type: 'Message',
                    content: [
                        new Text({
                            text: 'Validate Captcha and OTP',
                            labelFor: 'sOTP'
                        }),
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Yes,
                        text: 'OK',
                        press: function () {
                            oDialog.destroy();
                            that._fOTPSuccess();
                        }
                    }),
                    endButton: new Button({
                        text: 'Back',
                        press: function () {
                            that.onNavToHomePage();
                            oDialog.destroy();
                            // oDialog.close();
                        }
                    }),
                    afterClose: function () {
                        oDialog.destroy();
                    }
                });
                oDialog.open();
            },

            _fOTPSuccess: function () {
                sap.ui.core.BusyIndicator.hide();

                var self = that;
                var oView = self.getView();

                oDialog1 = new Dialog({
                    title: 'Validate your Captcha and OTP',
                    contentWidth: "70%",
                    contentHeight: "70%",
                    content: [
                        new SimpleForm({
                            title: 'Validate your Captcha',
                            layout: "ResponsiveGridLayout",
                            editable: false,
                            labelSpanXL: 3,
                            labelSpanL: 3,
                            labelSpanM: 3,
                            labelSpanS: 12,
                            adjustLabelSpan: true,
                            emptySpanXL: 4,
                            emptySpanL: 4,
                            emptySpanM: 4,
                            emptySpanS: 0,
                            columnsXL: 1,
                            columnsL: 1,
                            columnsM: 1,
                            singleContainerFullSize: false,
                            content: [
                                new TextArea({
                                    editable: false,
                                    id: 'generatecaptcha',
                                }),
                                new Button({
                                    text: 'Refresh',
                                    width: '80%',
                                    id: 'idRefresh',
                                    press: function () {
                                        sap.ui.getCore().byId("idEotp").setVisible(false);
                                        sap.ui.getCore().byId("sOTP").setVisible(false);
                                        sap.ui.getCore().byId("idValidate").setVisible(false);
                                        sap.ui.getCore().byId("captchacheck").setValue("");
                                        var alpha = new Array("A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
                                            "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
                                            "U", "V", "W", "X", "Y", "Z", "a", "b", "c", "d",
                                            "e", "f", "g", "h", "i", "j", "k", "l", "m", "n",
                                            "o", "p", "q", "r", "s", "t", "u", "v", "w", "x",
                                            "y", "z");
                                        for (var i = 0; i < 6; i++) {
                                            var a = alpha[Math.floor(Math.random() * alpha.length)];
                                            var b = Math.ceil(Math.random() * 10) + "";
                                            var c = alpha[Math.floor(Math.random() * alpha.length)];
                                            var d = alpha[Math.floor(Math.random() * alpha.length)];
                                            var e = Math.ceil(Math.random() * 10) + "";
                                            var f = alpha[Math.floor(Math.random() * alpha.length)];
                                            var g = alpha[Math.floor(Math.random() * alpha.length)];
                                        }
                                        self.code = a + " " + b + " " + " " + c + " " + d + " " + e + " " + f + " " + g;
                                        self.bCode = self.code.split(" ").join("");
                                        sap.ui.getCore().byId("generatecaptcha").setValue(self.bCode);
                                    }
                                }),
                                new Label({
                                    text: "Please Enter the Captcha"
                                }),
                                new TextArea('captchacheck', {
                                    editable: true,
                                    placeholder: 'Enter Captcha',
                                    liveChange: function () {
                                        $('#captchacheck').on("paste", function (e) {
                                            e.preventDefault();
                                        });

                                    }
                                }),
                                new Button({
                                    text: 'Check',
                                    width: '80%',
                                    id: 'idCheck',
                                    press: function () {
                                        self.Input1 = sap.ui.getCore().byId("generatecaptcha").getValue();
                                        self.Input2 = sap.ui.getCore().byId("captchacheck").getValue();
                                        if (self.Input1 === "") {
                                            sap.m.MessageBox.error("Please enter the captcha");
                                        }
                                        else if (self.Input1 === self.Input2) {
                                            sap.m.MessageBox.success("Enter captcha is correct", {
                                                title: "Success",
                                                actions: [sap.m.MessageBox.Action.OK],
                                                EmphasizedAction: sap.m.MessageBox.Action.OK,
                                                onClose: function (oAction) {
                                                    if (oAction === "OK") {
                                                        sap.ui.getCore().byId("captchacheck").setEditable(false);
                                                        sap.ui.getCore().byId("idCheck").setEnabled(false);
                                                        sap.ui.getCore().byId("idRefresh").setEnabled(false);
                                                        var oBackEndModel = that.getOwnerComponent().getModel();
                                                        oBackEndModel.setUseBatch(false);
                                                        sap.ui.core.BusyIndicator.show();

                                                        oBackEndModel.read("/OTPSet(Pernr='" + sPernr + "',OTP_val='')", {
                                                            success: function (oData, response) {
                                                                sap.ui.core.BusyIndicator.hide();
                                                                sap.ui.getCore().byId("idEotp").setVisible(true);
                                                                sap.ui.getCore().byId("sOTP").setVisible(true);
                                                                sap.ui.getCore().byId("idValidate").setVisible(true);
                                                            }.bind(this),
                                                            error: (that._fBackEndInvocationError1)
                                                        });
                                                    }
                                                }
                                            });
                                        }
                                        else {
                                            sap.m.MessageBox.error("Enter captcha is wrong", {
                                                title: "Error",
                                                actions: [sap.m.MessageBox.Action.OK],
                                                EmphasizedAction: sap.m.MessageBox.Action.OK,
                                                onClose: function (oAction) {
                                                    if (oAction === "OK") {
                                                        sap.ui.getCore().byId("captchacheck").setValue("");
                                                    }
                                                }
                                            });
                                        }
                                    }
                                }),
                                new Label({
                                    text: 'Enter Your OTP',
                                    labelFor: 'otp',
                                    id: 'idEotp',
                                    visible: false
                                }),
                                new TextArea('sOTP', {
                                    width: '100%',
                                    placeholder: 'Enter OTP',
                                    maxLength: 6,
                                    showExceededText: true,
                                    visible: false
                                })
                            ]
                        }),
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Validate,
                        text: 'Validate',
                        id: 'idValidate',
                        visible: false,
                        press: function () {
                            self._sOTP = sap.ui.getCore().byId('sOTP').getValue();
                            if (self._sOTP == "") {
                                sap.m.MessageBox.error("Please the OTP");
                                return;
                            }
                            var regex = /^([0-9]+\.?[0-9]*|\.[0-9]+)$/;
                            var sVal = self._sOTP;
                            if (regex.test(sVal)) {
                                self._sOTP;
                            } else {
                                sap.m.MessageBox.warning("Incorrect OTP", {
                                    title: "Information",
                                    actions: [MessageBox.Action.OK],
                                    emphasizedAction: sap.m.MessageBox.Action.OK,
                                    onClose: function (oAction) {
                                        if (oAction === "OK") {
                                            var url = window.location.href.split('#')[0];
                                            if ((url.includes("testbomhrms.bankofmaharashtra.bank.in"))) {
                                                window.location.href = "https://testbomhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=220";
                                            }
                                            if ((url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                                                window.location.href = "https://bomstaffhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=420";
                                            }
                                        }
                                    }
                                });
                                return;
                            }
                            var oBackEndModel = that.getOwnerComponent().getModel();
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();
                            oBackEndModel.read("/OTPSet(Pernr='" + sPernr + "',OTP_val='" + self._sOTP + "')", {
                                success: (that._fupdateOTPSuccess),
                                error: (that._fBackEndInvocationError1)
                            });
                            oDialog1.destroy();
                            // } else {
                            //     sap.m.MessageBox.error("Incorrect OTP", {
                            //         title: "Error",
                            //         actions: [sap.m.MessageBox.Action.OK],
                            //         EmphasizedAction: sap.m.MessageBox.Action.OK,
                            //         onClose: function (oAction) {
                            //             if (oAction === "OK") {
                            //                 window.location.href = "https://testbomhrms.bankofmaharashtra.in:44300/sap/public/bc/icf/logoff?sap-client=220";
                            //             }
                            //         }
                            //     });
                            // }
                        }
                    }),

                    endButton: new Button({
                        text: 'Cancel',
                        press: function () {
                            that.onNavToHomePage();
                            oDialog1.destroy();
                            // oDialog.close();
                        }
                    }),
                    afterClose: function () {
                        oDialog1.destroy();
                    }
                });

                oDialog1.open();
                that.Captcha();
                that.CaptchaCopy();
            },
            Captcha: function () {
                var self = that;
                var alpha = new Array("A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
                    "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
                    "U", "V", "W", "X", "Y", "Z", "a", "b", "c", "d",
                    "e", "f", "g", "h", "i", "j", "k", "l", "m", "n",
                    "o", "p", "q", "r", "s", "t", "u", "v", "w", "x",
                    "y", "z");
                for (var i = 0; i < 6; i++) {
                    var a = alpha[Math.floor(Math.random() * alpha.length)];
                    var b = Math.ceil(Math.random() * 10) + "";
                    var c = alpha[Math.floor(Math.random() * alpha.length)];
                    var d = alpha[Math.floor(Math.random() * alpha.length)];
                    var e = Math.ceil(Math.random() * 10) + "";
                    var f = alpha[Math.floor(Math.random() * alpha.length)];
                    var g = alpha[Math.floor(Math.random() * alpha.length)];
                }
                var code = a + " " + b + " " + " " + c + " " + d + " " + e + " " + f + " " + g;
                var bCode = code.split(" ").join("");
                sap.ui.getCore().byId("generatecaptcha").setValue(bCode);
            },

            _fupdateOTPSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                if (oData.Status == "X") {
                    that.fGetCall();
                }
                else {
                    sap.m.MessageBox.error("Incorrect OTP", {
                        title: "Error",
                        actions: [sap.m.MessageBox.Action.OK],
                        EmphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                var url = window.location.href.split('#')[0];
                                if ((url.includes("testbomhrms.bankofmaharashtra.bank.in"))) {
                                    window.location.href = "https://testbomhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=220";
                                }
                                if ((url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                                    window.location.href = "https://bomstaffhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=420";
                                }
                            }
                        }
                    });
                }
            },

            CaptchaCopy: function () {
                $('#captchacheck').on("paste", function (e) {
                    e.preventDefault();
                });
            },
            _fBackEndInvocationError1: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var Mssg = oData.responseText.slice(72, 101);
                sap.m.MessageBox.error(Mssg, {
                    title: "Error",
                    actions: [sap.m.MessageBox.Action.OK],
                    EmphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.onNavToHomePage();
                            oDialog1.destroy();
                        }
                    }
                });
            },
            //Cancel Table
            _fGetCancelTSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("CancelTableMDL").setData(oData.results);
                that.getView().getModel("CancelTableMDL").updateBindings();
                // CancelTableMDL.refresh();
                // that.getView().getModel("CancelTableMDL").refresh(true);
                // this.byId("idCancelTable").refresh(true);
                that.getView().byId("idCancelTable").getBinding("items").refresh();

                // let CancelTableMDL = new JSONModel();
                // CancelTableMDL.setData(oData.results);
                // CancelTableMDL.setSizeLimit("10000");
                // that.getView().setModel(CancelTableMDL, "CancelTableMDL");
                // that.getView().getModel("CancelTableMDL").refresh(true);
            },


            //Approver Table
            _fGetApproverTSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("ApproverTableMDL").setData(oData.results);
                that.getView().getModel("ApproverTableMDL").updateBindings();
            },


            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = response.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            Pernrchange: function (oValue) {
                return Number(oValue).toString();
            },

            onPress: function (oEvent) {
                debugger;
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                // var Obj = oEvent.getSource().getBindingContext().getObject(); //commented
                var Obj = oEvent.getSource().getBindingContext("ApproverTableMDL").getObject();
                var ReqId = Obj.RequestId;
                var PerId = Obj.Pernr;
                oRouter.navTo("LeaveDetails", {
                    EMPID: PerId,
                    ReqId: ReqId
                });
            },

            onCancelPress: function (oEvent) {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                // var Obj = oEvent.getSource().getBindingContext().getObject(); //commented
                var Obj = oEvent.getSource().getBindingContext("CancelTableMDL").getObject();
                var ReqId = Obj.ReqId;
                var PerId = Obj.Pernr;
                oRouter.navTo("LeaveCancel", {
                    EMPID: PerId,
                    ReqId: ReqId
                });
            },

            Onhandledate: function () {
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var sPernr = fnGetuser.substring(2, 7);
                }
                else {
                    // var sPernr = "16848";
                }
                var startdate = this.getView().byId("idStartDate").getValue();
                var enddate = this.getView().byId("idEndDate").getValue();
                var value = Number(sPernr).toString();
                // var value = "16848"
                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("ApproverNo", sap.ui.model.FilterOperator.EQ, value));
                aFilters.push(new sap.ui.model.Filter("StartDate", sap.ui.model.FilterOperator.EQ, startdate));
                aFilters.push(new sap.ui.model.Filter("EndDate", sap.ui.model.FilterOperator.EQ, enddate));
                this.getView().byId("idListItemDisTable").getBinding("items").filter(aFilters.length === 0 ? aFilters : new sap.ui.model.Filter(aFilters, true));
            },

            OnpressDetails: function () {
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var sPernr = fnGetuser.substring(2, 7);
                }
                else {
                    // var sPernr = "16848";
                }

                var ApproverNo = Number(sPernr).toString();
                var Pernr = this.getView().byId("idEmpuser").getValue();
                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("ApproverNo", sap.ui.model.FilterOperator.EQ, ApproverNo));
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, Pernr));
                this.getView().getModel().read("/EmpLeaveHistorySet", {
                    filters: [new sap.ui.model.Filter(aFilters, true)],
                    success: function (oData, response) {
                        this.getView().getModel("ListModel").setData(oData.results);
                    }.bind(this),
                    error: function (error, response) {
                    }.bind(this)
                });
                //  this.getView().byId("idListItemTable").getBinding("items").filter(aFilters.length === 0 ? aFilters : new sap.ui.model.Filter(aFilters, true));
            },

            //Reports - Leave Type
            onPressLeaveType: function () {
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                oCrossAppNavigator.isIntentSupported(["LeaveRequest-displayLeaveType"])
                    .done(function (aResponses) { })
                    .fail(function () { });
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        semanticObject: "LeaveRequest",
                        action: "displayLeaveType"
                    }

                }));

                var url = window.location.href.split('#')[0] + hash;
                sap.m.URLHelper.redirect(url, true);
            },

            //Reports - Leave Balance
            onPressLeaveBalance: function () {
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                oCrossAppNavigator.isIntentSupported(["LeaveRequest-displayLeaveBalance"])
                    .done(function (aResponses) { })
                    .fail(function () { });
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        semanticObject: "LeaveRequest",
                        action: "displayLeaveBalance"
                    }

                }));

                var url = window.location.href.split('#')[0] + hash;
                sap.m.URLHelper.redirect(url, true);
            }

        });
    });
