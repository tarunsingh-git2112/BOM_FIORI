sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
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
    function (Controller, JSONModel, MessageToast, MessageBox, Dialog, Button, ButtonType, Text, Label, TextArea, MobileLibrary, SimpleForm) {
        "use strict";
        var oForm16MDL, Flag, that, OtherPernr, pernr, oDialog1;
        return Controller.extend("zbpenincometax.controller.Form16", {
            onInit: function () {

                // iOS-specific customization added on 25.9.2025 (Adi)
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("IDBAR");
                    if (oToolbar) {
                        oToolbar.removeAllContentRight();

                        // Safely access i18n model
                        var oModel = this.getView().getModel("i18n");
                        var sPreviewText = "Preview";
                        var sDownloadText = "Download";

                        if (oModel && oModel.getResourceBundle()) {
                            var oBundle = oModel.getResourceBundle();
                            sPreviewText = oBundle.getText("Preview");
                            sDownloadText = oBundle.getText("Download");
                        }

                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button({
                                    text: sPreviewText,
                                    type: "Emphasized",
                                    press: this.onPressPreview.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: sDownloadText,
                                    type: "Emphasized",
                                    press: this.onPressDownload.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContentRight(oHBox);
                    }
                }
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.getRoute("Form16").attachPatternMatched(this._onObjectMatched, this);
            },
            _onObjectMatched: function (oEvent) {
                // debugger;
                that = this;
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (fnGetuser !== 'DEFAULT_USER') {
                        pernr = fnGetuser.substring(2, 7);
                    } else {
                        pernr = "31948";
                    }
                }
                else {
                    pernr = "31948"; //"12144";

                }
                // pernr = "33343";
                OtherPernr = "";
                this.getEmployeeDetails(pernr, OtherPernr);
            },

            onAfterRendering: function () {
                this.getView().byId("idFull").setVisible(true);
                this.getView().byId("idExitFull").setVisible(false);
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(false);
                this.getView().byId("idExitFull").setVisible(true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(true);
                this.getView().byId("idExitFull").setVisible(false);
            },

            //close button will appear on mobile device - for master-detail navigation
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            getEmployeeDetails: function (pernr, Otherpernr) {
                sap.ui.core.BusyIndicator.show(0);

                this.getView().getModel("Form16").read("/HeaderSet(Pernr='" + pernr + "',Otherpernr='" + Otherpernr + "')", {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var url = window.location.href.split('#')[0];
                        if (oData.PenX == "R" || (oData.PenX == "R") && (sap.ui.Device.system.phone) || (oData.PenX == "R") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.PenX == "R") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                            that.getView().byId("idOthersSwitchUserBtn").setVisible(false);
                            that.getView().byId("idSelfSwitchUserBtn").setVisible(false);
                        }
                        if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                            that.OTP();
                        }
                        else {
                            const d = new Date();
                            oData.yr = d.getFullYear()
                            oForm16MDL = new JSONModel(oData);
                            this.getView().setModel(oForm16MDL, "oForm16MDL");
                            oForm16MDL.setDefaultBindingMode("TwoWay");
                        }
                    }.bind(this),
                    error: function (oError, response) {
                        sap.ui.core.BusyIndicator.hide();

                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        var sMessage = JSON.parse(oError.responseText).error.message.value;
                        sap.m.MessageBox.error(
                            sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        });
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
                                                        var oBackEndModel = that.getOwnerComponent().getModel("Form16");
                                                        oBackEndModel.setUseBatch(false);
                                                        sap.ui.core.BusyIndicator.show();

                                                        oBackEndModel.read("/OTPSet(Pernr='" + pernr + "',OTP_val='')", {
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
                            var oBackEndModel = that.getOwnerComponent().getModel("Form16");
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();
                            oBackEndModel.read("/OTPSet(Pernr='" + pernr + "',OTP_val='" + self._sOTP + "')", {
                                success: (that._fupdateOTPSuccess),
                                error: (that._fBackEndInvocationError1)
                            });
                            oDialog1.destroy();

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
                    that.getEmployeeDetails(pernr, OtherPernr);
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

            onPressPreview: function () {
                var Pernr = this.getView().getModel("oForm16MDL").getProperty("/Pernr");
                var Pan = this.getView().getModel("oForm16MDL").getProperty("/zPan");

                var year = this.getView().byId("idSelectFYYear").getSelectedKey();
                if (year) {
                    var opdfViewer = new sap.m.PDFViewer();
                    var sServiceURL = this.getView().getModel("Form16").sServiceUrl;
                    var type = 'P';

                    Pernr = this.getView().getModel("oForm16MDL").getData().Pernr;
                    Pan = this.getView().getModel("oForm16MDL").getData().zPan;
                    var Type = this.getView().byId("idSelectPart").getSelectedKey();

                    var oModel = new sap.ui.model.odata.ODataModel("/sap/opu/odata/sap/ZPY_GW_FORM16_SRV");

                    oModel.read("/Form16pdfSet(Panno='" + Pan + "',Zyear='" + year + "',Pernr='" + Pernr + "',Type='" + Type + "',App='F')/$value", {
                        success: function (oData, response) {
                            sap.ui.core.BusyIndicator.hide();
                            var file = response.requestUri;
                            var url1 = window.location.href.split('#')[0];
                            if ((sap.ui.Device.system.phone) || (sap.ui.Device.system.phone) && (url1.includes("testbomhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.phone) && (url1.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                                window.open(file);
                            } else {
                                window.open(file, '_parent');
                            }
                            // opdfViewer.setSource(file);
                            // opdfViewer.setShowDownloadButton(false);
                            // opdfViewer.setTitle("Form 16");
                            // opdfViewer.open();
                        }.bind(this),
                        error: function (oError, response) {
                            sap.ui.core.BusyIndicator.hide();

                            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                            var sMessage = oError.response.body.slice(667, 702);
                            sap.m.MessageBox.error(
                                sMessage, {
                                styleClass: bCompact ? "sapUiSizeCompact" : ""
                            });
                        }.bind(this)
                    });

                    // var sSource = sServiceURL + "/Form16pdfSet(Panno='" + Pan + "',Zyear='" + year + "',Pernr='" + Pernr + "',Type='" + Type + "',App='F')/$value";
                    // opdfViewer.setSource(sSource);
                    // opdfViewer.setShowDownloadButton(false);
                    // opdfViewer.setTitle("Form 16");
                    // opdfViewer.open();
                } else {
                    this.getView().byId("idSelectFYYear").setValueState("Error");
                    var sMessage = "Please select a valid Year to proceed";
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    });
                }
            },

            onPressDownload: function () {

                var Pan = this.getView().getModel("oForm16MDL").getProperty("/zPan");

                var Pernr = this.getView().getModel("oForm16MDL").getProperty("/Pernr");
                var year = this.getView().byId("idSelectFYYear").getSelectedKey();
                if (year) {
                    var sServiceURL = this.getView().getModel("Form16").sServiceUrl;
                    var type = 'D';
                    var Type = this.getView().byId("idSelectPart").getSelectedKey();
                    var oModel = new sap.ui.model.odata.ODataModel("/sap/opu/odata/sap/ZPY_GW_FORM16_SRV");

                    oModel.read("/Form16pdfSet(Panno='" + Pan + "',Zyear='" + year + "',Pernr='" + Pernr + "',Type='" + Type + "',App='F')/$value", {
                        success: function (oData, response) {
                            sap.ui.core.BusyIndicator.hide();
                            var file = response.requestUri;
                            // window.open(file);
                            var url1 = window.location.href.split('#')[0];
                            if ((sap.ui.Device.system.phone) || (sap.ui.Device.system.phone) && (url1.includes("testbomhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.phone) && (url1.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                                window.open(file);
                            } else {
                                window.open(file, '_parent');
                            }
                        }.bind(this),
                        error: function (oError, response) {
                            sap.ui.core.BusyIndicator.hide();

                            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                            var sMessage = oError.response.body.slice(667, 702);
                            sap.m.MessageBox.error(
                                sMessage, {
                                styleClass: bCompact ? "sapUiSizeCompact" : ""
                            });
                        }.bind(this)
                    });
                    // var url = sServiceURL + "/Form16pdfSet(Panno='" + Pan + "',Zyear='" + year + "',Pernr='" + Pernr + "',Type='" + Type + "',App='F')/$value";
                    // window.open(url);
                } else {
                    this.getView().byId("idSelectFYYear").setValueState("Error");
                    var sMessage = "Please select a valid Year to proceed";
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    });
                }
            },

            onPressSelfUser: function () {
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var pernr = fnGetuser.substring(2, 7);
                }
                else {
                    var pernr = "30125";
                }

                var OtherPernr = "";
                this.getEmployeeDetails(pernr, OtherPernr);

            },

            // Get details of other user
            onPressSwitchUser: function (oEvent) {
                MasterView.onPressSwitchUser(oEvent, this, "oForm16MDL");
            }

        });
    });
