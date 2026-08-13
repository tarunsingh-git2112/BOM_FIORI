sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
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
    function (Controller, JSONModel, MessageBox, MessageToast, Dialog, Button, ButtonType, Text, Label, TextArea, MobileLibrary, SimpleForm) {
        "use strict";
        var that, oDialog1, WelfareModel, oInItSetModel, sPernr;
        return Controller.extend("zwelfarerequest.controller.View1", {
            onInit: function () {
                that = this;
                WelfareModel = new JSONModel([]);
                this.getView().setModel(WelfareModel, "WelfareModel");
                WelfareModel.setSizeLimit("10000");

                oInItSetModel = new JSONModel();
                this.getView().setModel(oInItSetModel, "oInItSetModel");
                oInItSetModel.setSizeLimit("10000");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "33343";

                that.marquee(); //flash text
                that.getCall();
            },

            getCall: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("AcademicExcellenceoData");
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.read("/WelfareListSet", {
                    success: (this._fGetWelfareSchemeSuccess),
                    error: (this._fBackEndInvocationError)
                });
            },

            _fGetWelfareSchemeSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var url = window.location.href.split('#')[0];
                if ((oData.results[0].Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.results[0].Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.results[0].Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    that.OTP();
                } else {
                    oInItSetModel.setProperty("/WelfareSchemeList", oData.results);
                }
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
                                                        var oBackEndModel = that.getOwnerComponent().getModel("AcademicExcellenceoData");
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
                            // if (OTP == self._sOTP) {

                            var oBackEndModel = that.getOwnerComponent().getModel("AcademicExcellenceoData");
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
                    that.getCall();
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
            _fBackEndInvocationError1: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var Mssg = oData.responseText.slice(72, 97);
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
            CaptchaCopy: function () {
                $('#captchacheck').on("paste", function (e) {
                    e.preventDefault();
                });
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }

                sap.m.MessageBox.error(sMsg);
            },

            onPressApply: function () {
                var sWelfareType = this.getView().getModel("WelfareModel").getProperty("/WelfareType");
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation"); // get a handle on the global XAppNav service
                // if (sWelfareType == "CollegeFees") {
                //     this.getOwnerComponent().getRouter().navTo("collegeFees");
                // } else if (sWelfareType == "Academic") {
                //     this.getOwnerComponent().getRouter().navTo("academic");
                // } else if (sWelfareType == "LFC") {
                //     this.getOwnerComponent().getRouter().navTo("lfc");
                // } else if (sWelfareType == "Distress") {
                //     this.getOwnerComponent().getRouter().navTo("distress");
                // } else if (sWelfareType == "Creche") {
                //     this.getOwnerComponent().getRouter().navTo("creche");
                // } else if (sWelfareType == "Annualmedicalcheckup") {
                //     this.getOwnerComponent().getRouter().navTo("annualmedicalcheckup");
                // } else if (sWelfareType == "Eyecheckup") {
                //     this.getOwnerComponent().getRouter().navTo("eyecheckup");
                // } else if (sWelfareType == "Farewell") {
                //     this.getOwnerComponent().getRouter().navTo("farewell");
                // } else if (sWelfareType == "Reimcovid19") {
                //     this.getOwnerComponent().getRouter().navTo("reimcovid19");
                // }

                switch (sWelfareType) {

                    case "CollegeFees":

                        this.getOwnerComponent().getRouter().navTo("collegeFees");
                        break;

                    case "Academic":

                        this.getOwnerComponent().getRouter().navTo("academic");
                        break;

                    case "LFC":

                        this.getOwnerComponent().getRouter().navTo("lfc");
                        break;

                    case "Distress":

                        this.getOwnerComponent().getRouter().navTo("distress");
                        break;

                    case "Creche":

                        this.getOwnerComponent().getRouter().navTo("creche");
                        break;

                    case "Annualmedicalcheckup":

                        this.getOwnerComponent().getRouter().navTo("annualmedicalcheckup");
                        break;

                    case "Eyecheckup":

                        this.getOwnerComponent().getRouter().navTo("eyecheckup");
                        break;

                    case "Farewell":

                        this.getOwnerComponent().getRouter().navTo("farewell");
                        break;

                    case "Reimcovid19":

                        this.getOwnerComponent().getRouter().navTo("reimcovid19");
                        break;

                    case "MedicalExpenses":

                        this.getOwnerComponent().getRouter().navTo("MedicalExpenses");
                        break;

                    case "DistressRelief":

                        this.getOwnerComponent().getRouter().navTo("DistressRelief");
                        break;

                    case "OtherYearly":

                        this.getOwnerComponent().getRouter().navTo("OtherYearly");
                        break;

                    case "Disabilities":

                        this.getOwnerComponent().getRouter().navTo("disabilities");
                        break;

                    case "IBAActive":

                        var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({

                            target: {

                                semanticObject: "Zwelfare_request",

                                action: "display"

                            },

                        })) || ""; // generate the Hash to display a Supplier

                        oCrossAppNavigator.toExternal({

                            target: {

                                shellHash: hash

                            }

                        });

                        break;

                    case "IBARetire":

                        var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({

                            target: {

                                semanticObject: "ZWELFARE",

                                action: "display"

                            },

                        })) || ""; // generate the Hash to display a Supplier

                        oCrossAppNavigator.toExternal({

                            target: {

                                shellHash: hash

                            }

                        });

                        break;

                    case "IBARetiredOct":

                        var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({

                            target: {

                                semanticObject: "WelfareIBARetireOctPrem",

                                action: "create"

                            },

                        })) || ""; // generate the Hash to display a Supplier

                        oCrossAppNavigator.toExternal({

                            target: {

                                shellHash: hash

                            }

                        });

                        break;

                    case "BOMMarchPolicy":

                        var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({

                            target: {

                                semanticObject: "Zwelfare_request",

                                action: "groupdisplay"

                            },

                        })) || ""; // generate the Hash to display a Supplier

                        oCrossAppNavigator.toExternal({

                            target: {

                                shellHash: hash

                            }

                        });

                        break;

                }

            },

            //to display flash msg
            marquee: function () {
                //cross app navigation for Dependent App
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                oCrossAppNavigator.isIntentSupported(["MyDependents-display"])
                    .done(function (aResponses) { })
                    .fail(function () { });
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        semanticObject: "MyDependents",
                        action: "display"
                    }
                }));

                var url = window.location.href.split('#')[0] + hash;
                // var url = "http://www.google.com";


                var msg = "Please update dependent details in HRMS for all schemes involving dependents ! ";
                that.byId("idScrollText").setContent('<marquee style="font-size: 1.0rem;color: blue;font-height: 3.0rem;font-weight: italic">' + msg + '<a href=' + url + ' onmouseover="this.parentNode.stop()" onmouseout="this.parentNode.start()" target="_blank" >Navigate to My Dependent App</a>' + '</marquee>');

            }

        });
    });
