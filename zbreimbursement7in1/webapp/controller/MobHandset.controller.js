sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "zbreimbursement7in1/model/formatter",
    "sap/m/MessageBox",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/Input",
    "sap/m/Button",
    "sap/m/library",
    "sap/ui/core/routing/History",
    'sap/m/ButtonType',
    "sap/m/TextArea",
    'sap/ui/layout/form/SimpleForm',
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, formatter, MessageBox, Dialog, Label, Text, Input, Button, MobileLibrary, History, ButtonType, TextArea, SimpleForm) {
        "use strict";
        var that, oDialog1, datepicker, MobHandsetLocalMDL, oView, oGlobalModel, totalRows, TotArr, oMobHandModel, PfNo, sOthersPerrn, date, oSelfButton;
        return Controller.extend("zbreimbursement7in1.controller.MobHandset", {
            formatter: formatter,
            onInit: function () {
                // iOS-specific customization added on 25.9.2025 (Adi)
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
                                    text: "Cancel",
                                    type: "Transparent",
                                    visible: true,
                                    enabled: "{oMobHandModel>/Editable}",
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                                    class: "sapMBtn"
                                }),
                                new sap.m.Button({
                                    text: "Submit",
                                    type: "Transparent",
                                    visible: true,
                                    enabled: "{oMobHandModel>/Editable}",
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                                    class: "sapMBtn"
                                })
                            ]
                        });

                        oToolbar.addContentRight(oHBox);
                    }
                }

                that = this;
                totalRows = {
                    results: []
                };
                oMobHandModel = new sap.ui.model.json.JSONModel();
                oMobHandModel.setData([{
                    "BillNo": "",
                    "BillAmount": "",
                    "MerchantName": "",
                    "MerchantGstin": "",
                    "Sgst": "",
                    "Cgst": "",
                    "Igst": "",
                    "TotalAmount": ""

                }]);

                MobHandsetLocalMDL = new JSONModel([]);
                this.getView().setModel(MobHandsetLocalMDL, "MobHandsetLocalMDL");
                MobHandsetLocalMDL.setSizeLimit("10000");
                // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MobHandsetLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("MobHandsetLocalMDL").setProperty("/exitFullScreen", false);
                this.oServiceModel = this.getOwnerComponent().getModel();
                this.header = this.getView().byId("ObjectPageLayout");
                this.getView().setModel(this.oServiceModel);
                debugger;
                date = new Date();
                // this.getView().getModel("MobHandsetLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 3, date.getDate()));

                // new date validation in TR S4DK909310
                var minDate = new Date();
                minDate.setMonth(minDate.getMonth() - 12);
                this.getView().getModel("MobHandsetLocalMDL").setProperty("/minDateMonthYr", minDate);
                //
                this.getView().getModel("MobHandsetLocalMDL").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth(), date.getDate()));
                date = new Date().toString().split(" ")[2] + "." + new Date().toISOString().split("-")[1] + "." + new Date().getFullYear();

                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (fnGetuser !== "DEFAULT_USER") {
                        PfNo = fnGetuser.substring(2, 7);
                    }
                    else {
                        // PfNo = "16848";
                        // PfNo = "16415";
                    }
                }
                else {
                    // PfNo = "33343";
                    // "23651";22924
                    // "25265"
                }
               // PfNo = "30702";

                sOthersPerrn = "";
                var route = this.getOwnerComponent().getRouter().getRoute("mobHandset");
                route.attachPatternMatched(this.onRoutePatternMatched, this);
                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");
                this.getView().setModel(oMobHandModel, "oMobHandModel");
                datepicker = this.getView().byId("bomMonthYear1");
                sap.m.DatePicker.prototype.onAfterRendering = function (e) {
                    $("#" + e.srcControl.getId() + "-inner").prop("readonly", true);
                };

            },

            onRoutePatternMatched: function () {
                debugger

                this.getView().byId("UploadCollection").setVisible(false);
                this.getView().byId("idCreateRequest").setVisible(false);
                this.getView().byId("idcheckflex").setVisible(false);
                this.getView().byId("ipanel").setVisible(false);
                this.getView().byId("idToolbar").setVisible(false);
                //     datepicker.$().find('INPUT').attr('disabled', true).css('color', '#ccc');         
                var oMonth = new Date().getMonth() + 1;
                this.oRequestId = "MOB" + "" + new Date().getFullYear() + oMonth + new Date().getDate() + new Date().getHours() + new Date().getMinutes() + new Date().getSeconds() + PfNo;
                // var path = "/MobHeadSet(RequestId='',PfNo='" + PfNo + "',Date='" + date + "',OtherPfNo='" + sOthersPerrn + "')";

                // Change in TR S4DK909310
                var path = "/MobHeadSet(RequestId='',PfNo='" + PfNo + "',Date='',OtherPfNo='" + sOthersPerrn + "')";
                //
                oView = this.getView();
                this.header.bindElement({
                    path: path,
                    events: {
                        dataReceived: function (oEvent) {
                            var url = window.location.href.split('#')[0];
                            if ((oEvent.mParameters.data.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oEvent.mParameters.data.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oEvent.mParameters.data.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                                that.getView().byId("idName").setText();
                                that.getView().byId("idPfNo").setText();
                                that.getView().byId("idCadre").setText();
                                that.getView().byId("idZone").setText();
                                that.getView().byId("idAccNo").setText();
                                that.getView().byId("idBranch").setText();

                                that.OTP();
                            } else {
                                if (oEvent.getParameter("error")) {
                                }
                                else {
                                    if (oEvent.getSource().getModel().mMessages[path] !== undefined && oEvent.getSource().getModel().mMessages[path] !== null) {
                                        oView.getModel("oMobHandModel").setProperty("/Editable", false);
                                        sap.m.MessageBox.error(oEvent.getSource().getModel().mMessages[path][0].message);
                                    } else {
                                        oView.getModel("oMobHandModel").setProperty("/Editable", true);
                                        if (oEvent.mParameters.data.LastPurchaseDate == null) {
                                            that.getView().byId("idLastPurchange").setEnabled(true);
                                        }
                                        else {
                                            that.getView().byId("idLastPurchange").setEnabled(false);

                                        }
                                    }

                                }
                            }
                        }
                    }
                });
                that.onPressCancel();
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
                                                        var oBackEndModel = that.getOwnerComponent().getModel();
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
                            var oBackEndModel = that.getOwnerComponent().getModel();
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
                if (oData.Status == "X") {
                    that.onRoutePatternMatched;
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

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                // oGlobalModel = this.getView().getModel("oGlobalModel");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("MobHandsetLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("MobHandsetLocalMDL").setProperty("/exitFullScreen", true);
            },
            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("MobHandsetLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("MobHandsetLocalMDL").setProperty("/exitFullScreen", false);
            },
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            onPressSubmit: function (oEvent) {
                var eligible = this.getView().byId("idEligibility").getValue();
                var checkdecl = this.getView().byId("idcheckbox").getSelected();
                if (!checkdecl) {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Select Check Box", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                    return;
                }
                this.getView().byId("idBtnCreate").setEnabled(false);

                if (this.getView().byId("UploadCollection").getItems().length === 0) {
                    sap.m.MessageBox.error("Please attach Invoice / Bill of Mobile Handset purchased.");
                    this.getView().byId("idBtnCreate").setEnabled(true);
                }  // changes in TR S4DK909310
                else if (eligible == "0.00") {                                           // if eligibity is zero request should not be submitted
                    sap.m.MessageBox.error("Eligibility is Zero.Cannot submit request");
                    this.getView().byId("idEligibility").setValueState("Error");
                    this.getView().byId("idBtnCreate").setEnabled(true);
                }
                else {
                    var oRowContext = this.getView().getModel("oMobHandModel").getData();
                    var oRowLength = oRowContext.length;
                    if (oRowLength !== 0) {
                        var oMonth = new Date().getMonth() + 1;
                        var results = [];
                        var requestbody = {};
                        var mParameters = {};
                        var ValidateFlag = false;
                        //    if (oRowLength > 0) {
                        for (var i = 0; i < oRowLength; i++) {
                            if (oRowContext[i].BillNo === "") {
                                sap.m.MessageBox.error("Please enter Bill Number.");
                                this.getView().byId("idBtnCreate").setEnabled(true);
                                ValidateFlag = true;
                            }
                            else if (oRowContext[i].BillNo !== "" && oRowContext[i].BillAmount !== "" && oRowContext[i].MerchantName !== "" && oRowContext[i].Sgst !== "" && oRowContext[i].MerchantGstin !== "") {
                                var oInputTotalValue = parseFloat(this.getView().byId("idinput").getValue());
                                // var oEligibility = parseFloat(this.getView().byId("idEligibility").getValue());
                                if (oInputTotalValue !== "") {
                                    requestbody.RequestId = this.oRequestId;
                                    requestbody.ClaimType = "";
                                    requestbody.PfNo = this.getView().byId("idPfNo").getText().split(": ")[1];
                                    requestbody.Name = this.getView().byId("idName").getText().split(": ")[1];
                                    // requestbody.AccountNo = this.getView().byId("idAccNo").getText();
                                    // Account No issue 04.11.25 (Keerthi)
                                    requestbody.AccountNo = this.getView().byId("idAccNo").getText().split(":")[1];

                                    // Offset issue Added on 13.10.2025 (Adi)
                                    // requestbody.AccountNo = this.getView().byId("idAccNo").getText().split(": ")[1];

                                    requestbody.Cadre = this.getView().byId("idCadre").getText().split("(")[1].split(")")[0];
                                    requestbody.Zzone = this.getView().byId("idZone").getText().split("(")[1].split(")")[0];
                                    requestbody.Branch = this.getView().byId("idBranch").getText().split("(")[1].split(")")[0];
                                    requestbody.CurtainLastClaimBilldate = "";
                                    requestbody.CurtainCurrentClaimBilldate = "";
                                    requestbody.Eligibility = this.getView().byId("idEligibility").getValue();
                                    requestbody.Approver = "";
                                    requestbody.SanctionedDate = "";
                                    requestbody.SanctionedAmount = "0";
                                    requestbody.AttachmentStatus = "";
                                    requestbody.ClaimStatus = "";
                                    requestbody.RequestMaker = "";
                                    requestbody.RequestChecker = "";
                                    requestbody.RequestBranch = "";
                                    requestbody.FromAccountNo = "";
                                    requestbody.ToAccountNo = "";
                                    requestbody.Amount = this.getView().byId("idinput").getValue();
                                    requestbody.StatementNarrative = "";
                                    requestbody.CbsStatus = "";
                                    requestbody.ClaimStatus = "";
                                    requestbody.CbsResponseCode = "";
                                    requestbody.CbsResponseMessage = "";
                                    requestbody.JournalNo = "";
                                    requestbody.CbsAccountNo = "";
                                    requestbody.ClaimDate = date.replace(/-/g, ".");
                                    requestbody.Date = " "
                                    requestbody.MonthYear = new Date(this.getView().byId("bomMonthYear1").getDateValue().getTime() + 86400000);;
                                    requestbody.ClaimAmt = this.getView().byId("idclaiminput").getValue(),
                                        requestbody.BranchText = this.getView().byId("idBranch").getText().split("(")[0];
                                    requestbody.ZoneText = this.getView().byId("idZone").getText().split("(")[0];
                                    requestbody.CadreText = this.getView().byId("idCadre").getText().split("(")[0];
                                    requestbody.LastPurchaseDate = formatter.fnDate(this.getView().byId("idLastPurchange").getValue());
                                    requestbody.LastClaimAmount = this.getView().byId("idSanctionAmt").getValue();

                                    results.push({
                                        "RequestId": "",
                                        "PfNo": this.getView().byId("idPfNo").getText().split(": ")[1],
                                        "BillNo": oRowContext[i].BillNo,
                                        "BillAmount": oRowContext[i].BillAmount,
                                        "MerchantName": oRowContext[i].MerchantName,
                                        "MerchantGstin": oRowContext[i].MerchantGstin,
                                        "Sgst": oRowContext[i].Sgst,
                                        "Cgst": oRowContext[i].Cgst,
                                        "Igst": oRowContext[i].Igst,
                                        // "TotalAmount": this.getView().byId("idinput").getValue()
                                        //S4DK906667 below added toFixed(2)
                                        "TotalAmount": (Number(oRowContext[i].BillAmount) + Number(oRowContext[i].TotalAmount)).toFixed(2).toString()
                                    });
                                    requestbody.MobItemNav = results;
                                    mParameters.success = function (oData, response) {
                                        busy.close();
                                        this.onUpload();
                                        this.onPressCancel();
                                        sap.ui.core.BusyIndicator.hide();
                                        sap.m.MessageBox.success("Request :  " + this.oRequestId + "  has been created");
                                        this.oRequestId = "MOB" + "" + new Date().getFullYear() + oMonth + new Date().getDate() + new Date().getHours() + new Date().getMinutes() + new Date().getSeconds() + PfNo;
                                        this.getView().byId("idcheckbox").setSelected(false);
                                        // this.getView().byId("idcheckbox").setVisible(false);
                                    }.bind(this);
                                    mParameters.error = function (error) {
                                        busy.close();
                                        sap.ui.core.BusyIndicator.hide();
                                        sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                                        this.getView().byId("idBtnCreate").setEnabled(true);
                                    }.bind(this);
                                }
                                else {
                                    for (var j = 0; j < 1; j++) {
                                        if (i === 0) { break; }
                                        sap.m.MessageBox.error("Bill Amount Should not be greater than Eligibility Amount.")
                                        this.getView().byId("idBtnCreate").setEnabled(true);
                                    }
                                }
                            }
                            else {
                                sap.m.MessageBox.error("Please fill required values.");
                                this.getView().byId("idBtnCreate").setEnabled(true);
                                ValidateFlag = true;
                                // break;
                            }
                        }

                        if (ValidateFlag == false) {
                            var busy = new sap.m.BusyDialog();
                            busy.open();
                            sap.ui.core.BusyIndicator.show(0);
                            this.oServiceModel.create("/MobHeadSet", requestbody, mParameters);
                        }

                    }

                }


            },
            onUpload: function (oEvent) {
                debugger;
                var data = this.getView().getModel("AttachModel").getData();
                for (var k = 0; k < data.length; k++) {
                    var p = 0;
                    var i = this.getView().getModel();
                    var c = new sap.m.UploadCollectionParameter({
                        name: "x-csrf-token",
                        value: i.getSecurityToken()
                    });
                    this.token = c.getProperty("value");
                    this.slug = PfNo + "|" + this.oRequestId + "|" + data[k].FileContent.name + "|" + "MOBHANDSET";;
                    var e = {
                        "x-csrf-token": this.token,
                        slug: this.slug
                    };
                    jQuery.ajax({
                        type: "POST",
                        url: this.oServiceModel.sServiceUrl + "/UploadDocSet",
                        headers: e,
                        cache: false,
                        contentType: false,
                        processData: false,
                        data: data[k].FileContent,
                        async: true,
                        success: function (e) {
                            debugger;

                        },
                        error: function (e) {
                            debugger;

                        }
                    })
                }

            },
            onChange: function (oEvent) {
                debugger;
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var oUploadCollection = oEvent.getSource();
                var oModel = this.oServiceModel;
                var array = [];
                array.push(oEvent.getParameters().files[0]);
                oModel.refreshSecurityToken();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: oModel.getSecurityToken()
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
                var obj = {
                    "FileContent": fileContent,
                    "FileID": Math.floor(Math.random() * 143143),
                };
                var jmodel = this.getView().getModel("AttachModel").getData();
                jmodel.push(obj);
            },
            onUploadComplete: function (oEvent) {
                var oView = this.getView();
                var oBinding = oView.byId("UploadCollection").getBinding("items");
                var sUploadedFile = oEvent.getParameter("files")[0].fileName;
                if (!sUploadedFile) {
                    var aUploadedFile = (oEvent.getParameters().getSource().getProperty("value")).split(/\" "/);
                    sUploadedFile = aUploadedFile[0];
                }
                oItem = {
                    "AttachID": jQuery.now().toString(),
                    "FileName": sUploadedFile
                };
            },
            onFileDeleted: function (oEvent) {
                debugger;
            },
            onBeforeUploadStarts: function (oEvent) {
                var data = this.getView().getModel("AttachModel").getData();
                for (var k = 0; k < data.length; k++) {
                    var oCustomerHeaderSlug = new UploadCollectionParameter({
                        name: "slug",
                        value: oEvent.getParameter("fileName")
                    });
                    oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
                }
            },
            onPressSwitchUser: function () {
                this._idOpenDialogSwitchUser = sap.ui.xmlfragment("zbreimbursement7in1.Fragment.SwitchUser", this);
                this.getView().addDependent(this._idOpenDialogSwitchUser);

                this._idOpenDialogSwitchUser.open();
            },
            onPressOKSwitchUser: function (oEvent) {
                debugger;
                sOthersPerrn = sap.ui.getCore().byId("idOthersPerrn").getValue();
                if (sOthersPerrn.trim() !== "") {
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this._idOpenDialogSwitchUser.close();
                    this._idOpenDialogSwitchUser.destroy();
                    this.resetPageData();
                    // subType = this.getView().byId("idIllnessTypeSelect").getSelectedKey();
                    // sap.ui.getCore().byId("idOthersPerrn").setValue("");
                } else {
                    sap.m.MessageToast.show("Enter Employee Number")
                }
            },
            onPressCancelSwitchUser: function () {
                // sap.ui.getCore().byId("idOthersPerrn").setValue("");
                this._idOpenDialogSwitchUser.close();
                this._idOpenDialogSwitchUser.destroy();
            },
            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    sOthersPerrn = "";
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.resetPageData();
                } else {
                    sap.m.MessageToast.show("Already in self mode");
                }
            },
            resetPageData: function () {
                oSelfButton = this.byId("idSelfSwitchUserBtn");
                if (sOthersPerrn !== "") {
                    // var path = "/MobHeadSet(RequestId='',PfNo='" + PfNo + "',Date='" + date.replace(/-/g, ".") + "',OtherPfNo='" + sOthersPerrn + "')";
                    var path = "/MobHeadSet(RequestId='',PfNo='" + PfNo + "',Date='',OtherPfNo='" + sOthersPerrn + "')";
                    this.header.bindElement({
                        path: path,
                        events: {
                            dataReceived: function (oEvent) {
                                if (oEvent.getParameter("error")) {
                                    this._idOpenDialogSwitchUser.destroy();
                                } else {
                                    if (oEvent.getSource().getModel().mMessages[path] !== undefined) {
                                        sap.m.MessageBox.error(oEvent.getSource().getModel().mMessages[path][0].message);
                                        // oSelfButton.firePress();
                                    }
                                }
                            }
                        }
                    });
                }
                else {
                    sOthersPerrn = "";
                    // var path = "/MobHeadSet(RequestId='',PfNo='" + PfNo + "',Date='" + date.replace(/-/g, ".") + "',OtherPfNo='" + sOthersPerrn + "')";
                    var path = "/MobHeadSet(RequestId='',PfNo='" + PfNo + "',Date='',OtherPfNo='" + sOthersPerrn + "')";
                    this.header.bindElement({
                        path: path,
                        events: {
                            dataReceived: function (oEvent) {
                                if (oEvent.getParameter("error")) {
                                    this._idOpenDialogSwitchUser.destroy();
                                } else {
                                    if (oEvent.getSource().getModel().mMessages[path] !== undefined) {
                                        sap.m.MessageBox.error(oEvent.getSource().getModel().mMessages[path][0].message);
                                        oSelfButton.firePress();
                                    }
                                }
                            }
                        }
                    });


                }

            },

            onChangeLastPurchaseDate: function (oEvent) {
                var purchaseDate = oEvent.getSource().getDateValue();
                var currDate = new Date();
                var diff = Math.abs(currDate.getTime() - purchaseDate.getTime());
                var diffD = Math.ceil(diff / (1000 * 60 * 60 * 24));
                if (purchaseDate > new Date('2022', '07', '19')) {
                    if (diffD >= 1095) {
                        oView.getModel("oMobHandModel").setProperty("/Editable", true);                           // 365*3 (3 years)
                    }
                    else {
                        oView.getModel("oMobHandModel").setProperty("/Editable", false);
                        sap.m.MessageBox.error("Not Eligible - Already Availed");
                    }
                }
                else {
                    if (diffD >= 730) {                    // 365*2 (2 years)
                        oView.getModel("oMobHandModel").setProperty("/Editable", true);
                    }
                    else {
                        oView.getModel("oMobHandModel").setProperty("/Editable", false);
                        sap.m.MessageBox.error("Not Eligible - Already Availed");
                    }
                }
            },

            _onMonthYearSelect: function () {
                // debugger;
                // date = new Date().toDateString().split(" ")[2] + "." + this.getView().byId("bomMonthYear1").getValue().replace("-",".");
                date = this.getView().byId("bomMonthYear1").getValue().replace(/-/g, ".");
                var path = "/MobHeadSet(RequestId='',PfNo='" + PfNo + "',Date='" + date + "',OtherPfNo='" + sOthersPerrn + "')";
                this.header.bindElement({
                    path: path,
                    events: {
                        dataReceived: function (oEvent) {
                            if (oEvent.getParameter("error")) {
                            }
                            else {
                                if (oEvent.getSource().getModel().mMessages[path] !== undefined) {
                                    sap.m.MessageBox.error(oEvent.getSource().getModel().mMessages[path][0].message);

                                }
                                else {
                                    that.getView().byId("UploadCollection").setVisible(true);
                                    that.getView().byId("idCreateRequest").setVisible(true);
                                    that.getView().byId("idcheckflex").setVisible(true);
                                    that.getView().byId("ipanel").setVisible(true);
                                    that.getView().byId("idToolbar").setVisible(true);
                                }
                            }
                        }
                    }
                });


            },
            OnaddItem: function () {
                var Model = this.getView().getModel("oMobHandModel").getData();
                Model.push({
                    "BillNo": "",
                    "BillAmount": "",
                    "MerchantName": "",
                    "MerchantGstin": "",
                    "Sgst": "",
                    "Cgst": "",
                    "Igst": "",
                    "TotalAmount": ""
                });
                this.getView().getModel("oMobHandModel").setData(Model);
            },
            OndeleteItem: function () {
                debugger;
                var arr = [];
                var selActData = this.getView().byId("idCreateRequest").getSelectedItem().getBindingContext("oMobHandModel").getPath().split("/")[1];
                var accModel = this.getView().getModel("oMobHandModel");
                var accData = accModel.getData();
                accData.splice(selActData, 1);
                this.getView().getModel("oMobHandModel").setData(accData);
                var selectedValues = this.getView().byId("idCreateRequest").getItems();
                for (var i = 0; i < selectedValues.length; i++) {
                    var selectedObject = selectedValues[i].getBindingContext("oMobHandModel").getModel();
                    var obj = parseFloat(selectedObject.getData()[i].BillAmount);
                    arr.push(obj);
                }
                this.sum(arr);
                this.fnChangeTotalGSTAmount();
            },
            onCurrencychange: function (oEvent) {
                debugger;
                var arr = [];
                var regex = /^[0-9., ]+$/;

                this.el = parseFloat(this.getView().byId("idEligibility").getValue());
                if (oEvent !== undefined) {
                    var oInputValue = oEvent.getSource().getValue();
                    if (regex.test(oInputValue)) {
                        // if (oInputValue <= this.el && regex.test(oInputValue)) {
                        this.getView().byId("idflexbox").setVisible(true);
                        this.selectedValues = this.getView().byId("idCreateRequest").getItems();
                        for (var i = 0; i < this.selectedValues.length; i++) {
                            var selectedObject = this.selectedValues[i].getBindingContext("oMobHandModel").getModel();
                            var obj = parseFloat(selectedObject.getData()[i].BillAmount);
                            arr.push(obj);
                        }
                        this.sum(arr);
                        this.fnGSTAmount();
                        this.fnChangeTotalGSTAmount();

                        // }
                        // else {

                        //     oEvent.getSource().setValue(0);
                        //     this.getView().byId("idflexbox").setVisible(true);
                        //     this.selectedValues = this.getView().byId("idCreateRequest").getItems();
                        //     for (var i = 0; i < this.selectedValues.length; i++) {
                        //         var selectedObject = this.selectedValues[i].getBindingContext("oMobHandModel").getModel();
                        //         var obj = parseFloat(selectedObject.getData()[i].BillAmount);
                        //         arr.push(obj);
                        //     }
                        //     this.sum(arr);
                        //     this.fnGSTAmount();
                        //     this.fnChangeTotalGSTAmount();

                        //     // sap.m.MessageBox.error("Bill Amount Should not be greater than Eligibility Amount.");
                        //     // oEvent.getSource().setValue('');
                        // }
                    }
                    else {
                        sap.m.MessageBox.error("Please Enter Numeric Values Only.")
                        oEvent.getSource().setValue(" ");
                        this.getView().byId("idflexbox").setVisible(false);
                    }

                }

            },
            sum: function (a) {
                if (a.length !== 0) {
                    var sum = a.reduce(function (a, b) { return a + b; });
                    this.getView().byId("idinput").setValue(parseFloat(sum).toFixed(2));
                } else {
                    this.getView().byId("idinput").setValue("0");
                    this.getView().byId("idflexbox").setVisible(false);
                }
            },
            changeSection: function () {

                var oTable = this.getView().byId("idClaimHistoryTable");
                oTable.setModel(this.oServiceModel);
                // var aFilter1 = [];
                var oFilter2 = new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, PfNo);

                var mParameters = {};
                var total = {
                    results: []
                };
                mParameters.filters = [oFilter2];
                mParameters.success = function (oData, response) {
                    sap.ui.core.BusyIndicator.hide();
                    for (var k = 0; k < oData.results.length; k++) {
                        total.results.push({
                            "Requestid": oData.results[k].Requestid,
                            "ClaimDate": oData.results[k].ClaimDate,
                            "ClaimMonth": oData.results[k].ClaimMonth,
                            "Amount": oData.results[k].Amount,
                            "ClaimAmt": oData.results[k].ClaimAmt,
                            "SanctionAmount": oData.results[k].SanctionAmount,
                            "Approvaldate": oData.results[k].Approvaldate,
                            "Status": oData.results[k].Status,
                            "CbsStatus": oData.results[k].CbsStatus,
                            "RejectionComments": oData.results[k].RejectionComments,
                        });
                    }
                    var Model = new JSONModel(total);
                    oTable.setModel(Model);
                    Model.refresh();
                }.bind(this),
                    mParameters.error = function (err) {
                        sap.m.MessageToast.show(JSON.parse(error.responseText).error.message.value);
                    }
                this.oServiceModel.read("/ClaimHistorySet", mParameters);


            },
            fnGSTAmount: function (oEvent) {
                if (oEvent === undefined) {
                    var oRow = this.getView().byId("idCreateRequest").getModel("oMobHandModel").getData();
                    var oModel = [];
                    for (var k = 0; k < oRow.length; k++) {
                        oModel.push({
                            "BillNo": oRow[k].BillNo,
                            "BillAmount": parseFloat(oRow[k].BillAmount).toFixed(2),
                            "MerchantName": oRow[k].MerchantName,
                            "MerchantGstin": oRow[k].MerchantGstin,
                            "Sgst": oRow[k].Sgst,
                            "Cgst": "",
                            "Igst": "",
                            "TotalAmount": (oRow[k].BillAmount * oRow[k].Sgst) / 100

                        });
                    }
                    this.getView().byId("idCreateRequest").getModel("oMobHandModel").setData(oModel);
                    this.fnChangeTotalGSTAmount();

                }
                else {
                    var regex = /^[0-9., ]+$/;
                    if (regex.test(oEvent.getSource().getValue())) {
                        var oRow = this.getView().byId("idCreateRequest").getModel("oMobHandModel").getData();
                        var oModel = [];
                        for (var k = 0; k < oRow.length; k++) {
                            oModel.push({
                                "BillNo": oRow[k].BillNo,
                                "BillAmount": oRow[k].BillAmount,
                                "MerchantName": oRow[k].MerchantName,
                                "MerchantGstin": oRow[k].MerchantGstin,
                                "Sgst": parseFloat(oRow[k].Sgst).toFixed(2),
                                "Cgst": "",
                                "Igst": "",
                                "TotalAmount": parseFloat((oRow[k].BillAmount * oRow[k].Sgst) / 100).toFixed(2)

                            });
                        }
                        this.getView().byId("idCreateRequest").getModel("oMobHandModel").setData(oModel);
                        this.fnChangeTotalGSTAmount();

                    } else {
                        sap.m.MessageBox.error("Please Enter Numeric Values Only.")
                        oEvent.getSource().setValue(" ");
                        var oRow = this.getView().byId("idCreateRequest").getModel("oMobHandModel").getData();
                        var oModel = [];
                        for (var k = 0; k < oRow.length; k++) {
                            oModel.push({
                                "BillNo": oRow[k].BillNo,
                                "BillAmount": parseFloat(oRow[k].BillAmount).toFixed(2),
                                "MerchantName": oRow[k].MerchantName,
                                "MerchantGstin": oRow[k].MerchantGstin,
                                "Sgst": "",
                                "Cgst": "",
                                "Igst": "",
                                "TotalAmount": ""

                            });
                        }
                        this.getView().byId("idCreateRequest").getModel("oMobHandModel").setData(oModel);
                        this.fnChangeTotalGSTAmount();
                    }

                }

            },

            fnChangeTotalGSTAmount: function () {
                debugger;
                TotArr = [];
                this.selectedValues = this.getView().byId("idCreateRequest").getItems();
                for (var i = 0; i < this.selectedValues.length; i++) {
                    var selectedObject = this.selectedValues[i].getBindingContext("oMobHandModel").getModel();
                    var obj = parseFloat(selectedObject.getData()[i].TotalAmount).toFixed(2);
                    TotArr.push(obj);
                }
                this.totalClaimAmount(TotArr);
            },

            totalClaimAmount: function (a) {
                if (a.length !== 0) {
                    var sum = a.reduce(function (a, b) { return a + b; });
                    // this.getView().byId("idclaiminput").setVisible(true);
                    var TotalBillAmount = this.getView().byId("idinput").getValue();

                    if (isNaN(sum)) {
                        this.getView().byId("idclaiminput").setValue(" ");
                    } else {
                        var TotalClaimAmount = Number(TotalBillAmount) + Number(sum);
                        this.getView().byId("idclaiminput").setValue(parseFloat(TotalClaimAmount).toFixed(2)); // fixed logic added S4DK906667
                    }

                }
                else {
                    this.getView().byId("idinput").setValue("0");
                    this.getView().byId("idflexbox").setVisible(false);
                }
            },

            onPressCancel: function () {
                debugger;
                oMobHandModel.setData([{
                    "BillNo": "",
                    "BillAmount": "",
                    "MerchantName": "",
                    "MerchantGstin": "",
                    "Sgst": "",
                    "Cgst": "",
                    "Igst": "",
                    "TotalAmount": ""

                }]);
                this.getView().byId("idLastPurchange").setValue("");
                this.getView().byId("idclaiminput").setValue("");
                this.getView().byId("idinput").setValue("");
                this.getView().byId("bomMonthYear1").setValue("");
                this.getView().byId("idflexbox").setVisible(false);
                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();
            },

            fnChangeGSTN: function (oEvent) {
                debugger;
                var oValue = oEvent.getSource().getValue();
                var gstinformat = new RegExp('^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9]{1}Z[a-zA-Z0-9]{1}$');
                if (gstinformat.test(oValue)) {
                    return true;
                } else {
                    sap.m.MessageBox.error("Please Enter Valid GSTIN Number");

                }
            }

        });
    });