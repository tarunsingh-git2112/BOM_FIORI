sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/Input",
    "sap/m/Button",
    "sap/m/library",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/routing/History",
    'sap/m/ButtonType',
    "sap/m/TextArea",
    'sap/ui/layout/form/SimpleForm',
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageBox, Dialog, Label, Text, Input, Button, MobileLibrary, Filter, FilterOperator, History, ButtonType, TextArea, SimpleForm) {
        "use strict";
        var that, oDialog1, FestivalAdvPreLocalMDL, oGlobalModel, oUser;
        return Controller.extend("zbreimbursement7in1.controller.FestivalAdvPre", {
            onInit: function () {
                // iOS Added on 25.9.2025 (Adi)
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idFooterToolbar");
                    if (oToolbar) {
                        oToolbar.removeAllContentRight();
                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button({
                                    text: "Submit",
                                    type: "Emphasized",
                                    visible: true,
                                    enabled: false,
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                                    class: "sapMBtn"
                                }),
                                new sap.m.Button({
                                    text: "{i18n>Cancel}",
                                    type: "Emphasized",
                                    enabled: true,
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                                    class: "sapMBtn"
                                })
                            ]
                        });

                        oToolbar.addContentRight(oHBox);
                    }
                }

                that = this;
                FestivalAdvPreLocalMDL = new JSONModel([]);
                this.getView().setModel(FestivalAdvPreLocalMDL, "FestivalAdvPreLocalMDL");
                FestivalAdvPreLocalMDL.setSizeLimit("10000");
                this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/exitFullScreen", false);
                this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/Flag", false);
                var oHistoryModel = new sap.ui.model.json.JSONModel();
                oHistoryModel.setData([]);
                this.getView().setModel(oHistoryModel, "oHistoryModel");
            },

            onAfterRendering: function () {
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    oUser = fnGetuser.substring(2, 7);
                }
                else {
                    //  oUser = "16415";
               }
                var date = new Date();
                var today = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd/MM/yyyy"
                }).format(date);
                var ClaimDate = this.getView().byId("idClaimDate").setValue(today);
                this.getFestAdvPreclosureDetails(oUser);
                // var filters = [];
                // filters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, oUser));
                // this.getView().getModel("FestAdvPreModel").read("/Adv_PreclosureSet", {
                //     filters: filters,
                //     success: function (oData, response) {
                //         this.getView().getModel("oHistoryModel").setData(oData.results);
                //     }.bind(this),
                //     error: function (error, response) {

                //     }.bind(this)
                // });
            },
            getFestAdvPreclosureDetails: function (oUser) {

                var ClaimDate;
                var ClaimDate = this.getView().byId("idClaimDate").getValue();
                if (!ClaimDate) {
                    ClaimDate = "";
                }
                var otherPernr = "";
                var filters = [];
                filters.push(new sap.ui.model.Filter("Claimdate", sap.ui.model.FilterOperator.EQ, ClaimDate));
                filters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, oUser));
                this.getView().getModel("FestAdvPreModel").read("/Adv_PreclosureSet(PfNo='" + oUser + "',Otherpernr='" + otherPernr + "')", {
                    filters: filters,
                    success: function (oData, response) {
                        var url = window.location.href.split('#')[0];
                        if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                            that.OTP();
                        } else {
                            this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/Outstandingbal", oData.Outstandingbal);
                            this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/Advsysno", oData.Advsysno);
                            this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/Name", oData.Name);
                            this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/PfNo", Number(oData.PfNo).toString());
                            this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/Cadre", oData.Cadre);
                            this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/Zzone", oData.Zzone);
                            this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/Branch", oData.Branch);
                            this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/ZbranchText", oData.Zbranchtext);
                            this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/ZzoneText", oData.Zzonetext);
                            this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/CadreText", oData.Cadretext);
                            this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/Accountno", Number(oData.Accountno).toString());
                            var filters = [];
                            filters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, oUser));
                            this.getView().getModel("FestAdvPreModel").read("/Adv_PreclosureSet", {
                                filters: filters,
                                success: function (oData, response) {
                                    this.getView().getModel("oHistoryModel").setData(oData.results);
                                }.bind(this),
                                error: function (error, response) {

                                }.bind(this)

                            });
                        }
                    }.bind(this),
                    error: function (oError, response) {
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        var sMessage = JSON.parse(oError.responseText).error.message.value;
                        sap.m.MessageBox.error(
                            sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                    }.bind(this)
                });
            },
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
                                                        var oBackEndModel = that.getOwnerComponent().getModel("FestAdvPreModel");
                                                        oBackEndModel.setUseBatch(false);
                                                        sap.ui.core.BusyIndicator.show();

                                                        oBackEndModel.read("/OTPSet(Pernr='" + PfNo + "',OTP_val='')", {
                                                            success: function (oData, response) {
                                                                sap.ui.core.BusyIndicator.hide();
                                                                sap.ui.getCore().byId("idEotp").setVisible(true);
                                                                sap.ui.getCore().byId("sOTP").setVisible(true);
                                                                sap.ui.getCore().byId("idValidate").setVisible(true);
                                                            }.bind(this),
                                                            error: (that._fBackEndInvocationError)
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
                            var oBackEndModel = that.getOwnerComponent().getModel("FestAdvPreModel");
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();
                            oBackEndModel.read("/OTPSet(Pernr='" + PfNo + "',OTP_val='" + self._sOTP + "')", {
                                success: (that._fupdateOTPSuccess),
                                error: (that._fBackEndInvocationError)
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
                var oUser = oData.Pernr;
                if (oData.Status == "X") {
                    that.getFestAdvPreclosureDetails(oUser);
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
            _fBackEndInvocationError: function (oData, response) {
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
                            // window.location.href = "https://testbomhrms.bankofmaharashtra.in:44300/sap/bc/ui5_ui5/ui2/ushell/shells/abap/FioriLaunchpad.html?sapclient=220#Zreimbursementall-display";
                        }
                    }
                });
            },
            onEnterAmount: function (oEvent) {
                var amount = oEvent.getSource().getValue();
                if (isNaN(amount)) {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please enter a valid amount", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    });
                } else {
                    var outstandingbalance = this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/Outstandingbal");
                    if (parseFloat(amount).toFixed(2) !== outstandingbalance) {
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            "Amount should be equal to the outstanding balance", {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                    } else {
                        this.getView().byId("idBtnSubmit").setEnabled(true);
                    }
                }
            },
            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/exitFullScreen", true);
            },
            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/exitFullScreen", false);
            },
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },
            validateAmount: function () {
                var amount = this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/Amttopaid");
                var outstandingbalance = this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/Outstandingbal");
                if (amount) {
                    if (parseFloat(amount).toFixed(2) !== outstandingbalance) {
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            "Amount should be equal to the outstanding balance", {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                    } else {

                        this.getView().byId("idBtnSubmit").setEnabled(true);
                        return true;
                    }
                } else {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please enter the Amount to be paid", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                }
            },
            onSwitchUserOk: function (oEvent) {
                var otherPernr = sap.ui.getCore().byId('idSwitchUserInput').getValue();
                if (otherPernr) {
                    this.oSwitchUserDialog.close();
                    sap.ui.getCore().byId('idSwitchUserInput').setValue("");
                    this.oSwitchUserDialog.destroy();
                    this.oSwitchUserDialog = null;

                    var ClaimDate = this.getView().byId("idClaimDate").getValue() || "";

                    // var pfNo = this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/PfNo");

                    var filters = [
                        new sap.ui.model.Filter("Claimdate", sap.ui.model.FilterOperator.EQ, ClaimDate)
                    ];

                    this.getView().getModel("FestAdvPreModel").read("/Adv_PreclosureSet(PfNo='" + oUser + "',Otherpernr='" + otherPernr + "')", {
                        filters: filters,
                        success: function (oData, response) {
                            var localModel = this.getView().getModel("FestivalAdvPreLocalMDL");
                            localModel.setProperty("/Outstandingbal", oData.Outstandingbal);
                            localModel.setProperty("/Advsysno", oData.Advsysno);
                            localModel.setProperty("/Name", oData.Name);
                            localModel.setProperty("/PfNo", Number(oData.PfNo).toString());
                            localModel.setProperty("/Cadre", oData.Cadre);
                            localModel.setProperty("/Zzone", oData.Zzone);
                            localModel.setProperty("/Branch", oData.Branch);
                            localModel.setProperty("/ZbranchText", oData.Zbranchtext);
                            localModel.setProperty("/ZzoneText", oData.Zzonetext);
                            localModel.setProperty("/CadreText", oData.Cadretext);
                            localModel.setProperty("/Accountno", Number(oData.Accountno).toString());
                        }.bind(this),
                        error: function (oError, response) {
                            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                            var sMessage = "An unexpected error occurred.";

                            try {
                                var errorObj = JSON.parse(oError.responseText);
                                if (errorObj && errorObj.error && errorObj.error.message) {
                                    sMessage = errorObj.error.message.value;
                                }
                            } catch (e) {

                                sMessage = oError.responseText || sMessage;
                            }

                            sap.m.MessageBox.error(sMessage, {
                                styleClass: bCompact ? "sapUiSizeCompact" : ""
                            });
                        }.bind(this)
                    });

                    filters = [
                        new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, otherPernr)
                    ];

                    this.getView().getModel("FestAdvPreModel").read("/Adv_PreclosureSet", {
                        filters: filters,
                        success: function (oData, response) {
                            this.getView().getModel("oHistoryModel").setData(oData.results);
                        }.bind(this),
                        error: function (error, response) {

                        }.bind(this)
                    });
                }
            },

            onSwitchUserCancel: function () {
                this.oSwitchUserDialog.destroy();
                this.oSwitchUserDialog = null;
            },
            onPressSwitchUser: function (oEvent) {
                if (!this.oSwitchUserDialog) {

                    this.oSwitchUserDialog = sap.ui.xmlfragment(
                        "zbreimbursement7in1.Fragment.SwitchUserDialog", this);
                    this.getView().addDependent(this.oSwitchUserDialog);
                }
                this.oSwitchUserDialog.open();

            },
            onPressSelfUser: function () {
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var oUser = fnGetuser.substring(2, 7);
                }
                else {
                    // var oUser = "28692";
                }
                var ClaimDate;
                var ClaimDate = this.getView().byId("idClaimDate").getValue();
                if (!ClaimDate) {
                    ClaimDate = "";
                }
                var otherPernr = "";
                var filters = [];
                filters.push(new sap.ui.model.Filter("Claimdate", sap.ui.model.FilterOperator.EQ, ClaimDate));
                filters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, oUser));
                this.getView().getModel("FestAdvPreModel").read("/Adv_PreclosureSet(PfNo='" + oUser + "',Otherpernr='" + otherPernr + "')", {
                    filters: filters,
                    success: function (oData, response) {
                        this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/Outstandingbal", oData.Outstandingbal);
                        this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/Advsysno", oData.Advsysno);
                        this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/Name", oData.Name);
                        this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/PfNo", Number(oData.PfNo).toString());
                        this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/Cadre", oData.Cadre);
                        this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/Zzone", oData.Zzone);
                        this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/Branch", oData.Branch);
                        this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/ZbranchText", oData.Zbranchtext);
                        this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/ZzoneText", oData.Zzonetext);
                        this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/CadreText", oData.Cadretext);
                        this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/Accountno", Number(oData.Accountno).toString());
                    }.bind(this),
                    error: function (oError, response) {
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        var sMessage = JSON.parse(oError.responseText).error.message.value;
                        sap.m.MessageBox.error(
                            sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                    }.bind(this)
                });

                filters = [];
                filters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, oUser));
                this.getView().getModel("FestAdvPreModel").read("/Adv_PreclosureSet", {
                    filters: filters,
                    success: function (oData, response) {
                        this.getView().getModel("oHistoryModel").setData(oData.results);
                    }.bind(this),
                    error: function (error, response) {

                    }.bind(this)

                });

            },

            refreshData: function () {
                this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/Flag", false);
                this.getView().getModel("FestivalAdvPreLocalMDL").setProperty("/Amttopaid", "");
                this.getView().byId("idBtnSubmit").setEnabled(false);
                var filters = [];
                var pfNo = this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/PfNo");
                filters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, pfNo));
                this.getView().getModel("FestAdvPreModel").read("/Adv_PreclosureSet", {
                    filters: filters,
                    success: function (oData, response) {
                        this.getView().getModel("oHistoryModel").setData(oData.results);
                    }.bind(this),
                    error: function (error, response) {

                    }.bind(this)

                });
            },

            onPressCancel: function () {
                this.refreshData();
            },
            onPressSubmit: function (oEvent) {
                var flag;
                if (this.validateAmount()) {
                    var busy = new sap.m.BusyDialog();
                    busy.open();
                    this.getView().byId("idBtnSubmit").setEnabled(false);
                    if (this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/Flag")) {
                        flag = "X";
                        var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                            pattern: "yyyyMMddHHmmss"
                        });
                        var date = new Date();
                        var today = sap.ui.core.format.DateFormat.getDateTimeInstance({
                            pattern: "yyyyMMdd"
                        }).format(date);
                        var pfNo = this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/PfNo");
                        var reqKey = "ADP" + oDateTimeInstance.format(new Date()) + pfNo;
                        var outstandingbalance = this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/Outstandingbal");
                        var advancesysno = this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/Advsysno");
                        var amounttobepaid = this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/Amttopaid");
                        // var claimDate = this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/ClaimDate");
                        var name = this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/Name");
                        var pfNo = this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/PfNo");
                        var cadre = this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/Cadre");
                        var zone = this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/Zzone");
                        var branch = this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/Branch");
                        var branchtext = this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/ZbranchText");
                        var zoneText = this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/ZzoneText");
                        var cadreText = this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/CadreText");
                        var AccountNo = this.getView().getModel("FestivalAdvPreLocalMDL").getProperty("/Accountno");
                        amounttobepaid = amounttobepaid.toString();
                        var obj = {
                            "Clstatus": "P",
                            "Otherpernr": "",
                            "Flag": flag,
                            "Cbsstatus": "",
                            "PfNo": pfNo,
                            "Requestid": reqKey,
                            "Claimdate": today,
                            "Name": name,
                            "Claimmonthyr": today.substr(0, 4),
                            "Zzone": zone,
                            "Branch": branch,
                            "Claimamt": "0000000000",
                            "Cadre": cadre,
                            "Sanamt": "0000000000",
                            "Appdat": "",
                            "Zbranchtext": branchtext,
                            "Zzonetext": zoneText,
                            "Cadretext": cadreText,
                            "Accountno": AccountNo,
                            "Outstandingbal": outstandingbalance,
                            "Amttopaid": Number(amounttobepaid).toString(),
                            "Advsysno": advancesysno
                        };
                        var oModel = this.getView().getModel("FestAdvPreModel");

                        oModel.create("/Adv_PreclosureSet", obj, {
                            success: function (oData, response) {
                                oModel.setUseBatch(true);
                                busy.close();
                                var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                                var message = "Request" + " " + reqKey + "  has been Successfully Submitted";
                                sap.m.MessageBox.success(
                                    message, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : ""
                                });
                                this.refreshData();
                            }.bind(this),
                            error: function (oError) {
                                busy.close();
                                that.getView().byId("idBtnSubmit").setEnabled(true);
                                var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                                sap.m.MessageBox.error(
                                    JSON.parse(oError.responseText).error.message.value, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : ""
                                }
                                );
                            }.bind(this)
                        });

                    } else {
                        that.getView().byId("idBtnSubmit").setEnabled(true);
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.warning(
                            "Please check the box", {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        });
                    }
                }
            }
        });
    });