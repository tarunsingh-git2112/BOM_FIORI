sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "zbreimbursement7in1/model/formatter",
    "sap/ui/core/format/DateFormat",
    "sap/m/Dialog",
    "sap/ui/core/routing/History",
    "sap/m/Label",
    "sap/m/Input",
    "sap/m/Button",
    'sap/m/ButtonType',
    "sap/m/Text",
    "sap/m/TextArea",
    'sap/ui/layout/form/SimpleForm',
    "sap/m/library",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageBox, Filter, FilterOperator, MessageToast, UploadCollectionParameter, formatter, DateFormat, Dialog, History, Label, Input, Button, ButtonType, Text, TextArea, SimpleForm, MobileLibrary) {
        "use strict";
        var that, oDialog1, BDELocalMDL, oGlobalModel, BDEHeaderLocalMDL, BDEClaimHistoryModel, BDEHeaderVehicleDetLocalMDL, sPernr, sOthersPerrn, sReqId, oServiceModel, excelContent = [];
        return Controller.extend("zbreimbursement7in1.controller.BDEReim", {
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
                                    text: "Submit",
                                    type: "Accept",
                                    visible: "{BDELocalMDL>/SubmitVisible}",
                                    enabled: "{BDELocalMDL>/SubmitEnabled}",
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                                    class: "sapUiSizeCozy"
                                }),
                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Reject",
                                    visible: "{BDELocalMDL>/SubmitVisible}",
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                                    class: "sapUiSizeCozy"
                                })
                            ]
                        });

                        oToolbar.addContentRight(oHBox);
                    }
                }

                // sap.ui.core.BusyIndicator.show(0);

                // BDELocalMDL = new JSONModel([]);
                // this.getView().setModel(BDELocalMDL, "BDELocalMDL");
                // BDELocalMDL.setSizeLimit("10000");

                // var obj = {
                //     "Attachments": []
                // };
                // var oModel = new JSONModel(obj);
                // this.getView().setModel(oModel, "ProjectData");
                // oServiceModel = this.getOwnerComponent().getModel("BDEOData");

                // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");

                // this.getView().getModel("BDELocalMDL").setProperty("/fullScreen", true);
                // this.getView().getModel("BDELocalMDL").setProperty("/exitFullScreen", false);

                this.getOwnerComponent().getRouter().getRoute("BDEReim").attachPatternMatched(this._onObjectMatched, this);
            },

            //handling full screen layout
            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                // oGlobalModel = this.getView().getModel("oGlobalModel");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("BDELocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("BDELocalMDL").setProperty("/exitFullScreen", true);
                // this.getOwnerComponent().getRouter().navTo("tourReq");
            },

            //handling two column layout
            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("BDELocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("BDELocalMDL").setProperty("/exitFullScreen", false);

            },

            //close button will appear on mobile device - for master-detail navigation
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _onObjectMatched: function () {
                that = this;

                BDELocalMDL = new JSONModel([]);
                this.getView().setModel(BDELocalMDL, "BDELocalMDL");
                BDELocalMDL.setSizeLimit("10000");

                this.getView().getModel("BDELocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("BDELocalMDL").setProperty("/exitFullScreen", false);
                this.getView().getModel("BDELocalMDL").setProperty("/BDECreateReqVisible", false);
                this.getView().getModel("BDELocalMDL").setProperty("/FuelDetailVisible", false);
                this.getView().getModel("BDELocalMDL").setProperty("/SubmitVisible", false);
                this.getView().getModel("BDELocalMDL").setProperty("/MonthYearVisible", true);

                //Setting Date Range - only last 3 months allowed
                // var date = new Date(); //new Date('2022', '1', '27')
                // this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 1, '01'));
                // this.getView().getModel("BDELocalMDL").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth(), date.getDate()));
                // this.byId("MonthYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 1, '01')); //setting initial focus at start to override default current selected Date/Month behavior

                //setting Date Range - May, June, July
                // if (date.getMonth() == 4) { //May
                //     this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 1, '01'));
                // } else if (date.getMonth() == 5) { //June
                //     this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 2, '01'));
                // }

                //Setting Date Range
                this._MonthVisiblity();

                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel("BDEOData");


                //Header
                BDEHeaderLocalMDL = new JSONModel();
                this.getView().setModel(BDEHeaderLocalMDL, "BDEHeaderLocalMDL");
                BDEHeaderLocalMDL.setSizeLimit("10000");

                BDEHeaderVehicleDetLocalMDL = new JSONModel();
                this.getView().setModel(BDEHeaderVehicleDetLocalMDL, "BDEHeaderVehicleDetLocalMDL");
                BDEHeaderVehicleDetLocalMDL.setSizeLimit("10000");

                //Claim History
                var sEmptyUC = [];
                BDEClaimHistoryModel = new JSONModel([]);
                BDEClaimHistoryModel.setData(sEmptyUC);
                this.getView().setModel(BDEClaimHistoryModel, "BDEClaimHistoryModel");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "00030125";
                // sPernr = "00001";
                // sPernr = "12775";
                // sPernr = "35846";
                // sPernr = "33956";    
                // sPernr = "20582";
                // sPernr = "22924";
                // sPernr = "23670";
                // sPernr = "24049";
                // sPernr = "16415";
                // sPernr = "24301";
                // sPernr = "25108";
                // sPernr = "26081";
                // sPernr = "19244";
                // sPernr = "27073";
                // sPernr = "30780";
                // sPernr = "33343";
                // sPernr = "25646";

                sOthersPerrn = "";

                // Call Header Set
                this.getCall();

                //Load initial fields of line items 
                this._onInitAppData();
            },

            getCall: function () {
                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                var oBackEndModel = this.getOwnerComponent().getModel("BDEOData");
                sap.ui.core.BusyIndicator.show(0);

                // oBackEndModel.read("/BDEHeadSet(Pernr='" + sPernr + "',OtherPernr='" + sOthersPerrn + "')", {
                //     urlParameters: {
                //     	"$expand": "HeaderToAttachNav,HeaderToApprovNav,HeaderToMsgNav"
                //     },
                //     success: (this._fGetHeaderSuccess),
                //     error: (this._fBackEndInvocationError)
                // });

                //Displaying Header details
                oBackEndModel.read("/BDEHeadSet()", {
                    filters: aFilters,
                    success: (that._fGetBDEHeadSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            //Header 
            _fGetBDEHeadSuccess: function (oData) {
                debugger;
                sap.ui.core.BusyIndicator.hide();

                // sap.m.MessageBox.error("Under Maintenance");
                // return;
                // var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                // oRouter.attachRouteMatched(this.routeMatched, this);
                var url = window.location.href.split('#')[0];
                if ((oData.results[0].Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.results[0].Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.results[0].Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    that.OTP();
                } else {
                    that.getView().getModel("BDEHeaderLocalMDL").setData(oData.results[0]);
                    that.getView().getModel("BDELocalMDL").setProperty("/BdoFlag", oData.results[0].BdoFlag);

                    var sBdeAmtLastMonth = that.getView().getModel("BDEHeaderLocalMDL").getProperty("/BdeAmtLastMonth");
                    that.getView().getModel("BDEHeaderLocalMDL").setProperty("/BdeAmtLastMonth", sBdeAmtLastMonth.trim());

                    //Removing intial zeros from PF in Header 
                    var HeaderPF1 = that.getView().getModel("BDEHeaderLocalMDL").getProperty("/Pernr");
                    var HeaderPF = HeaderPF1.substring(3, 8);
                    that.getView().getModel("BDEHeaderLocalMDL").setProperty("/Pernr", HeaderPF);

                    //begin of addition of code for TR S4DK905401 - 1st time BDO screen was not visible
                    //Fuel Details only visible to BDO
                    if (that.getView().getModel("BDELocalMDL").getProperty("/BdoFlag")) {
                        that.getView().getModel("BDELocalMDL").setProperty("/FuelDetailVisible", true);
                    }
                    //end of addition of code for TR S4DK905401
                }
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
                                                        var oBackEndModel = that.getOwnerComponent().getModel("BDEOData");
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
                            var oBackEndModel = that.getOwnerComponent().getModel("BDEOData");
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
                            // window.location.href = "https://testbomhrms.bankofmaharashtra.in:44300/sap/bc/ui5_ui5/ui2/ushell/shells/abap/FioriLaunchpad.html?sapclient=220#Zreimbursementall-display";
                        }
                    }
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

            //Header for the error message
            _fGetBDEHeadSuccesseMsg: function (oData) {
                debugger;
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("BDEHeaderLocalMDL").setData(oData.results[0]);
                that.getView().getModel("BDELocalMDL").setProperty("/BdoFlag", oData.results[0].BdoFlag);

                var sBdeAmtLastMonth = that.getView().getModel("BDEHeaderLocalMDL").getProperty("/BdeAmtLastMonth");
                that.getView().getModel("BDEHeaderLocalMDL").setProperty("/BdeAmtLastMonth", sBdeAmtLastMonth.trim());

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("BDEHeaderLocalMDL").getProperty("/Pernr");
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("BDEHeaderLocalMDL").setProperty("/Pernr", HeaderPF);

                //begin of addition of code for TR S4DK905401 - 1st time BDO screen was not visible
                //Fuel Details only visible to BDO
                if (that.getView().getModel("BDELocalMDL").getProperty("/BdoFlag")) {
                    that.getView().getModel("BDELocalMDL").setProperty("/FuelDetailVisible", true);
                }
                //end of addition of code for TR S4DK905401

                var vAvailB = oData.results[0].AvailBal;

                that._errorMsgAvailableBalance(vAvailB);
            },

            _errorMsgAvailableBalance: function (vAvailB) {
                debugger;

                if (vAvailB <= "0") {

                    this.getView().getModel("BDELocalMDL").setProperty("/SubmitVisible", false);

                    var msg = "Your BDE Available Balance is NIL, you cannot create a request for the selected month.";
                    MessageBox.warning(msg, {
                        title: "Information"
                    });
                } else {

                    this.getView().getModel("BDELocalMDL").setProperty("/SubmitVisible", true);

                }
            },


            //Claim History
            _fGetClaimHisTSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("BDEClaimHistoryModel").setData(oData.results);
                that.getView().getModel("BDEClaimHistoryModel").updateBindings();
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("BDELocalMDL").setProperty("/SubmitEnabled", true);
                // that._dialog.close();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                if (sMsg == "You are not eligible for BDE Reimbursement.") {
                    that.getView().getModel("BDELocalMDL").setProperty("/MonthYearVisible", false);
                }
                sap.m.MessageBox.error(sMsg);
            },

            //BDE item
            _BDEExpenseEmptyModel: function (oEvt) {
                return [
                    {
                        "ExpenseDate": '',
                        "ExpenseClaimAmount": ''
                    }
                ]
            },

            //Fuel item
            _FuelEmptyModel: function (oEvt) {
                return [
                    {
                        "BillNo": '',
                        "BillDate": '',
                        "Litres": '',
                        "Rates": '',
                        "FuelClaim": ''
                    }
                ]
            },

            //initial loading of line items
            _onInitAppData: function (oEvt) {
                var aBDETabData = this._BDEExpenseEmptyModel(),
                    aFuelTabData = this._FuelEmptyModel(),

                    oBDEModel = new JSONModel(),
                    oFuelModel = new JSONModel();

                oBDEModel.setData(aBDETabData);
                oFuelModel.setData(aFuelTabData);

                this.getView().byId("idBDEExpenseTable").setModel(oBDEModel, "BDETabModel");
                this.getView().byId("idFuelTable").setModel(oFuelModel, 'FuelTabModel');

            },

            //Add button - BDE Table
            _onAddBDEExpenseTRow: function (oEvt) {
                var aBDEData = this._BDEExpenseEmptyModel(), arrFiltered = [],
                    bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length,
                    arrData = this.getView().byId("idBDEExpenseTable").getModel('BDETabModel').getData(),
                    oBDEModel = new JSONModel(), sMessage;

                arrFiltered = arrData.filter(function (val, indx, ares) {
                    return val.ExpenseClaimAmount == '';
                })
                if (arrFiltered.length) {
                    sMessage = "Please enter the Empty Row to add new Row!";
                    sap.m.MessageBox.warning(sMessage);

                } else {
                    arrData.push(aBDEData[0]);
                }
                oBDEModel.setData(arrData);
                this.getView().byId("idBDEExpenseTable").setModel(oBDEModel, 'BDETabModel');
            },

            //Add button - Fuel Table
            _onAddFuelTabRow: function (oEvt) {
                var aFuelData = this._FuelEmptyModel(), arrFiltered = [],
                    bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length,
                    arrData = this.getView().byId("idFuelTable").getModel('FuelTabModel').getData(),
                    oFuelModel = new JSONModel(), sMessage;

                arrFiltered = arrData.filter(function (val, indx, ares) {
                    return val.Rates == '';
                })
                if (arrFiltered.length) {
                    sMessage = "Please enter the Empty Row to add new Row!";
                    sap.m.MessageBox.warning(sMessage);

                } else {
                    arrData.push(aFuelData[0]);
                }
                oFuelModel.setData(arrData);
                this.getView().byId("idFuelTable").setModel(oFuelModel, 'FuelTabModel');
            },

            //BDE table - Amount input field
            _onBDEAmtChange: function (oEvt) {
                var oVal = oEvt.getSource().getValue();
                var ValidateFlag = false;
                var sMsg = "";

                // //only numeric value allowed
                if (isNaN(oVal)) {
                    ValidateFlag = true;
                    oEvt.getSource().setValue('');
                    sMsg = "Only Numeric values allowed";
                    sap.m.MessageBox.success(sMsg, {
                        title: "Information"
                    });
                }

                //calculate Fuel Amount
                this.calculateBDEAmount(ValidateFlag);

            },

            //calculate amount for BDE Table
            calculateBDEAmount: function (ValidateFlag) {
                var arrData = this.getView().byId("idBDEExpenseTable").getModel("BDETabModel").getData(),
                    sTotal = 0, stotalClaimAmt = 0;

                for (var indx = 0; indx < arrData.length; indx++) {
                    if (parseFloat(arrData[indx].ExpenseClaimAmount) && ValidateFlag == false) {
                        // if (parseFloat(arrData[indx].Litres) <= 60 && parseFloat(arrData[indx].Rates) <= Number(Maxpric)) {
                        arrData[indx].ExpenseClaimAmount = parseFloat(arrData[indx].ExpenseClaimAmount);
                        arrData[indx].ExpenseClaimAmount = (arrData[indx].ExpenseClaimAmount.toFixed(2)).toString();
                        sTotal = sTotal + parseFloat(arrData[indx].ExpenseClaimAmount);
                        // }
                        // } else {
                        //     arrData[indx].ExpenseClaimAmount = '';
                    }
                    if (this.getView().getModel("BDELocalMDL").getProperty("/FuelBillTotalAmt")) {
                        var stotalFuelBill = this.getView().getModel("BDELocalMDL").getProperty("/FuelBillTotalAmt");
                        stotalClaimAmt = sTotal + parseFloat(stotalFuelBill);
                    } else {
                        stotalClaimAmt = sTotal;
                    }
                    this.getView().getModel("BDELocalMDL").setProperty("/BDEExpenseTTotalAmt", (sTotal.toFixed(2)).toString());
                    this.getView().getModel("BDELocalMDL").setProperty("/TotalClaimAmt", (stotalClaimAmt.toFixed(2)).toString());
                }
            },

            //Delete Button - BDE table
            _onDeleteBDEExpenseTRow: function () {
                var arrData = [], arrSelectedPaths = [],
                    oModel = new JSONModel(), index, indx, arrDeleteRecs = [], arrFinalData = [], arrFilteredData = [],
                    sTotal = 0, stotalClaimAmt = 0;

                //calculate index of deleted row
                arrSelectedPaths = this.getView().byId("idBDEExpenseTable").getSelectedContextPaths();
                arrData = this.getView().byId("idBDEExpenseTable").getModel('BDETabModel').getData();

                //removing the row
                for (index = 0; index < arrSelectedPaths.length; index++) {
                    arrFilteredData = arrData.filter(function (val, ind, res) {
                        return ind == parseInt(arrSelectedPaths[index].slice(1));
                    });
                    arrDeleteRecs.push(arrFilteredData[0]);
                }
                for (indx = 0; indx < arrDeleteRecs.length; indx++) {
                    arrData = arrData.filter(function (val, ind, res) {
                        return val.ExpenseDate !== arrDeleteRecs[indx].ExpenseDate;
                    });
                }
                oModel.setData(arrData);
                this.getView().byId("idBDEExpenseTable").setModel(oModel, 'BDETabModel');

                //Re-calculating BDE and Total Amount
                var ValidateFlag = false;
                if (arrData.length == 0) {
                    //BDE table is made empty
                    this.getView().getModel("BDELocalMDL").setProperty("/BDEExpenseTTotalAmt", (sTotal.toFixed(2)).toString());
                    if (this.getView().getModel("BDELocalMDL").getProperty("/FuelBillTotalAmt")) {
                        var Fueltot = this.getView().getModel("BDELocalMDL").getProperty("/FuelBillTotalAmt");
                        stotalClaimAmt = stotalClaimAmt + parseFloat(Fueltot);
                        this.getView().getModel("BDELocalMDL").setProperty("/TotalClaimAmt", (stotalClaimAmt.toFixed(2)).toString());
                    } else {
                        this.getView().getModel("BDELocalMDL").setProperty("/TotalClaimAmt", (stotalClaimAmt.toFixed(2)).toString());
                    }
                } else {
                    this.calculateBDEAmount(ValidateFlag);
                }
            },

            //Fuel table - Litre input field
            _onChangeLitre: function (oEvt) {
                var oVal = oEvt.getSource().getValue();
                var ValidateFlag = false;
                var sMsg = "";

                // //only numeric value allowed
                if (isNaN(oVal)) {
                    ValidateFlag = true;
                    oEvt.getSource().setValue('');
                    sMsg = "Only Numeric values allowed";
                    sap.m.MessageBox.success(sMsg, {
                        title: "Information"
                    });
                }

                //calculate Fuel Amount
                this.calculateFuelAmount(ValidateFlag);

                // this.getView().getModel("BDELocalMDL").setProperty("/ValidateFlag", ValidateFlag);
            },

            //Fuel Table - Rate input field
            _onChangeRate: function (oEvt) {
                var oVal = oEvt.getSource().getValue();
                var ValidateFlag = false;
                var sMsg = "";

                // //only numeric value allowed
                if (isNaN(oVal)) {
                    ValidateFlag = true;
                    oEvt.getSource().setValue('');
                    sMsg = "Only Numeric values allowed";
                    sap.m.MessageBox.success(sMsg, {
                        title: "Information"
                    });
                }

                //calculate Fuel Amount
                this.calculateFuelAmount(ValidateFlag);

                // this.getView().getModel("BDELocalMDL").setProperty("/ValidateFlag", ValidateFlag);

            },

            //calculate amount for Fuel table
            calculateFuelAmount: function (ValidateFlag) {
                var arrData = this.getView().byId("idFuelTable").getModel("FuelTabModel").getData(),
                    sSelecetedVehTyp = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/VehType"),
                    Maxfuel = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/MaxFuel"),
                    Maxpric = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/MaxPrice"),
                    sTotal = 0, stotalClaimAmt = 0;
                for (var indx = 0; indx < arrData.length; indx++) {
                    if (arrData[indx].Rates && parseFloat(arrData[indx].Litres) && ValidateFlag == false) {
                        if (sSelecetedVehTyp === 'Z2WH') {
                            if (parseFloat(arrData[indx].Litres) <= Number(Maxfuel) && parseFloat(arrData[indx].Rates) <= Number(Maxpric)) {
                                arrData[indx].FuelClaim = parseFloat(arrData[indx].Rates) * parseFloat(arrData[indx].Litres);
                                arrData[indx].FuelClaim = (arrData[indx].FuelClaim.toFixed(2)).toString();
                                sTotal = sTotal + parseFloat(arrData[indx].FuelClaim);
                            } else if (parseFloat(arrData[indx].Litres) > Number(Maxfuel)) {
                                var sMsg = "For Two wheeler upto " + Number(Maxfuel) + " Litres can be claimed!";
                                sap.m.MessageBox.success(sMsg, {
                                    title: "Information"
                                });
                                arrData[indx].Litres = '';
                                arrData[indx].Rates = '';
                                arrData[indx].FuelClaim = '';
                                // return;
                            } else if (parseFloat(arrData[indx].Rates) > Number(Maxpric)) {
                                var sMsg = "For Two wheeler upto" + " " + Number(Maxpric) + " " + "Rupees can be claimed!";
                                sap.m.MessageBox.success(sMsg, {
                                    title: "Information"
                                });
                                arrData[indx].Litres = '';
                                arrData[indx].Rates = '';
                                arrData[indx].FuelClaim = '';
                                // return;
                            }
                        } else if (sSelecetedVehTyp === 'Z4WH') {
                            if (parseFloat(arrData[indx].Litres) <= Number(Maxfuel) && parseFloat(arrData[indx].Rates) <= Number(Maxpric)) {
                                arrData[indx].FuelClaim = parseFloat(arrData[indx].Rates) * parseFloat(arrData[indx].Litres);
                                arrData[indx].FuelClaim = (arrData[indx].FuelClaim.toFixed(2)).toString();
                                sTotal = sTotal + parseFloat(arrData[indx].FuelClaim);
                            } else if (parseFloat(arrData[indx].Litres) > Number(Maxfuel)) {
                                var sMsg = "For Four wheeler upto " + Number(Maxfuel) + " Litres can be claimed!";
                                sap.m.MessageBox.success(sMsg, {
                                    title: "Information"
                                });
                                arrData[indx].Litres = '';
                                arrData[indx].Rates = '';
                                arrData[indx].FuelClaim = '';
                                // return;
                            } else if (parseFloat(arrData[indx].Rates) > Number(Maxpric)) {
                                var sMsg = "For Four wheeler upto" + " " + Number(Maxpric) + " " + "Rupees can be claimed!";
                                sap.m.MessageBox.success(sMsg, {
                                    title: "Information"
                                });
                                arrData[indx].Litres = '';
                                arrData[indx].Rates = '';
                                arrData[indx].FuelClaim = '';
                                // return;
                            }
                        } else {
                            var sMsg = "Please select Vehical type!";
                            sap.m.MessageBox.success(sMsg, {
                                title: "Information"
                            });
                            arrData[indx].Litres = '';
                            arrData[indx].Rates = '';
                            arrData[indx].FuelClaim = '';
                        }
                    } else {
                        // if (sMsg.indexOf("Litre") !== -1) {
                        //     arrData[indx].Litres = '';
                        //     sap.m.MessageBox.success(sMsg, {
                        //         title: "Information"
                        //     });
                        // } else if (sMsg.indexOf("Rate") !== -1) {
                        //     arrData[indx].Rates = '';
                        //     sap.m.MessageBox.success(sMsg, {
                        //         title: "Information"
                        //     });
                        // }
                        arrData[indx].FuelClaim = '';
                    }
                    if (this.getView().getModel("BDELocalMDL").getProperty("/BDEExpenseTTotalAmt")) {
                        var stotalBDEExp = this.getView().getModel("BDELocalMDL").getProperty("/BDEExpenseTTotalAmt");
                        stotalClaimAmt = sTotal + parseFloat(stotalBDEExp);
                    } else {
                        stotalClaimAmt = sTotal;
                    }
                    this.getView().getModel("BDELocalMDL").setProperty("/FuelBillTotalAmt", (sTotal.toFixed(2)).toString());
                    this.getView().getModel("BDELocalMDL").setProperty("/TotalClaimAmt", (stotalClaimAmt.toFixed(2)).toString());
                }
            },

            //Delete Button - Fuel table
            _onDeleteFuelTabrow: function () {
                var arrData = [], arrSelectedPaths = [],
                    oModel = new JSONModel(), index, indx, arrDeleteRecs = [], arrFinalData = [], arrFilteredData = [],
                    sTotal = 0, stotalClaimAmt = 0;

                //calculate index of deleted row
                arrSelectedPaths = this.getView().byId("idFuelTable").getSelectedContextPaths();
                arrData = this.getView().byId("idFuelTable").getModel('FuelTabModel').getData();

                //removing the row
                for (index = 0; index < arrSelectedPaths.length; index++) {
                    arrFilteredData = arrData.filter(function (val, ind, res) {
                        return ind == parseInt(arrSelectedPaths[index].slice(1));
                    });
                    arrDeleteRecs.push(arrFilteredData[0]);
                }
                for (indx = 0; indx < arrDeleteRecs.length; indx++) {
                    arrData = arrData.filter(function (val, ind, res) {
                        return val.BillNo !== arrDeleteRecs[indx].BillNo;
                    });
                }
                oModel.setData(arrData);
                this.getView().byId("idFuelTable").setModel(oModel, 'FuelTabModel');

                //Re-calculating Fuel and Total Amount
                var ValidateFlag = false;
                if (arrData.length == 0) {
                    //Fuel table is made empty
                    this.getView().getModel("BDELocalMDL").setProperty("/FuelBillTotalAmt", (sTotal.toFixed(2)).toString());
                    if (this.getView().getModel("BDELocalMDL").getProperty("/BDEExpenseTTotalAmt")) {
                        var BDEtot = this.getView().getModel("BDELocalMDL").getProperty("/BDEExpenseTTotalAmt");
                        stotalClaimAmt = stotalClaimAmt + parseFloat(BDEtot);
                        this.getView().getModel("BDELocalMDL").setProperty("/TotalClaimAmt", (stotalClaimAmt.toFixed(2)).toString());
                    } else {
                        this.getView().getModel("BDELocalMDL").setProperty("/TotalClaimAmt", (stotalClaimAmt.toFixed(2)).toString());
                    }
                } else {
                    this.calculateFuelAmount(ValidateFlag);
                }
            },

            //BDE table - Date validation
            _onBDEExpenseTDateValidate: function (oEvt) {
                var sDateVal = oEvt.getSource().getValue(),
                    sVal = oEvt.getSource();
                // this._onDateValidate(sVal, sDateVal); //commented for TR S4DK905401

            },

            //Fuel table - Date validation
            _onFuelDateValidate: function (oEvt) {
                var sDateVal = oEvt.getSource().getValue(),
                    sVal = oEvt.getSource();
                this._onDateValidate(sVal, sDateVal);
            },

            _onDateValidate: function (sVal, pDateVal) {
                var sMonthYr = this.getView().getModel("BDELocalMDL").getProperty("/MonthYearVal"),
                    bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;

                if (parseInt(sMonthYr.split('-')[0]) !== parseInt(pDateVal.split('.')[1]) || parseInt(sMonthYr.split('-')[1]) !== parseInt(pDateVal.split('.')[2])) {
                    sap.m.MessageBox.warning(
                        "Please select the correct Month and Year as per above selection!",
                        {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                            onClose: function (sAction) { sVal.setValue(''); }
                        }
                    );
                    return;
                }

                //future date selection not allowed
                var date = new Date();
                // this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 3, date.getDate())); //commented for TR S4DK905401
                if (parseInt(date.getMonth() + 1) == parseInt(pDateVal.split('.')[1])) {
                    if (parseInt(date.getDate()) < parseInt(pDateVal.split('.')[0])) {
                        sap.m.MessageBox.warning(
                            "Future Date selction is not allowed!",
                            {
                                styleClass: bCompact ? "sapUiSizeCompact" : "",
                                onClose: function (sAction) { sVal.setValue(''); }
                            }
                        );
                    }
                }
            },

            //upload Collection
            onChange: function (oEvent) {
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                // oEvent.getSource().removeAllItems(); // allowing multiple file upload

                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
                //  MessageToast.show("Event change triggered");
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();

                //files with same name - not allowed
                var uploadedFileNam = fileContent.name;
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (uploadedFileNam == UI_items[a].getFileName()) {
                        var msg = "Files cannot be uploaded with same name";
                        sap.m.MessageBox.success(msg, {
                            title: "Information"
                        });
                        oEvent.getSource().removeItem(a);
                        return;
                    }
                }

                var obj = {
                    "FileContent": fileContent,
                    "FileID": Math.floor(Math.random() * 143143),
                };
                // oModelData.Attachments = []; // allowing multiple file upload
                oModelData.Attachments.push(obj);
            },

            onFileDeleted: function (oEvent) {
                MessageToast.show("Event fileDeleted triggered");
            },

            onStartUpload: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";

                var UI_items = oUploadCollection.getItems();
                var oModelData = this.getView().getModel("ProjectData").getData();
                if (oModelData.Attachments.length > 0) {
                    for (var i = 0; i < oModelData.Attachments.length; i++) {
                        var attachFound = false;
                        var oModelData_fileName = oModelData.Attachments[i].FileContent.name;
                        for (var j = 0; j < UI_items.length; j++) {
                            if (oModelData.Attachments[i].FileContent.name == UI_items[j].getFileName()) {
                                attachFound = true;
                            }
                        }
                        if (attachFound == false) {
                            oModelData.Attachments.splice(i, 1);
                        }
                    }
                }

                if (cFiles > 0) {
                    oUploadCollection.upload();
                    //MessageToast.show("Method Upload is called (" + uploadInfo + ")");
                    // sap.m.MessageBox.information("Uploaded " + uploadInfo);
                }
            },

            onBeforeUploadStarts: function (oEvent) {
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var iLength = oModelData.Attachments.length;
                for (var k = 0; k < iLength; k++) {
                    var p = 0;
                    // Header Slug
                    var oCustomerHeaderSlug = new UploadCollectionParameter({
                        name: "slug",
                        value: oEvent.getParameter("fileName")
                    });
                    oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
                    var that = this;
                    var i = this.getView().getModel();
                    var c = new sap.m.UploadCollectionParameter({
                        name: "x-csrf-token",
                        value: i.getSecurityToken()
                    });
                    this.token = c.getProperty("value");
                    // this.slug = oModelData.Pernr + "," + oModelData.SelectedAddressKey + "," + oModelData.OtherPernr + "," + oModelData.Attachments[k].FileContent.name;
                    this.slug = sPernr + "|" + oModelData.Attachments[k].FileContent.name + "|" + sReqId;
                    var e = {
                        "x-csrf-token": this.token,
                        slug: this.slug
                    };
                    sap.ui.core.BusyIndicator.show(0);
                    jQuery.ajax({
                        type: "POST",
                        url: oServiceModel.sServiceUrl + "/AttachmentUploadSet",
                        headers: e,
                        cache: false,
                        contentType: false,
                        processData: false,
                        data: oModelData.Attachments[k].FileContent,
                        async: true,
                        success: function (e) {
                            p++;
                            // if (iLength === p) {
                            sap.ui.core.BusyIndicator.hide();
                            oModelData.Attachments = [];
                            // MessageToast.show("Uploaded successfully");
                            // }
                        },
                        error: function (e) {
                            sap.ui.core.BusyIndicator.hide();
                            var o = new DOMParser;
                            var a = o.parseFromString(e.responseText, "application/xml");
                            MessageToast.show(a.documentElement.textContent);
                            //d.getView().getModel("ProjectData").getData().Description = "";
                            d.getView().getModel("ProjectData").refresh(true);
                        }
                    })
                }
            },

            onUploadComplete: function (oEvent) {
                var sUploadedFileName = oEvent.getParameter("files")[0].fileName;
                setTimeout(function () {
                    var oUploadCollection = this.getView().byId("UploadCollection");

                    for (var i = 0; i < oUploadCollection.getItems().length; i++) {
                        if (oUploadCollection.getItems()[i].getFileName() === sUploadedFileName) {
                            oUploadCollection.removeItem(oUploadCollection.getItems()[i]);
                            break;
                        }
                    }

                    // delay the success message in order to see other messages before
                    // MessageToast.show("Event uploadComplete triggered");
                }.bind(this), 8000);
            },

            onSelectChange: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.setShowSeparators(oEvent.getParameters().selectedItem.getProperty("key"));
            },

            //Payload Attachment
            onAttachmentPress: function (oEvent) {
                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                //files with same name - not allowed
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var uploadedFileNam = fileContent.name;
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (uploadedFileNam == UI_items[a].getFileName()) {
                        var msg = "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                        sap.m.MessageBox.success(msg, {
                            title: "Information"
                        });
                        oEvent.getSource().removeItem(a);
                        return;
                    }
                }

                sap.m.MessageToast.show("File Selected");
                // For Files to base64 string array-----
                //	var j = 0;
                //	var filedata = [];
                excelContent = [];
                that = this;
                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    // var viewId = this.getView().getId();
                    // var b = document.getElementById(viewId + "--UploadCollection");
                    //	b.addEventListener('change', handleFileSelect, false);
                    this.handleFileSelect(oEvent);
                } else {
                    //alert('The File APIs are not fully supported in this browser.');
                }
            },

            handleFileSelect: function (evt) {
                var ftype1;
                var filedata = [];
                var j = 0;
                //	var files = evt.target.files;
                var files = evt.getParameters().files;
                for (var i = 0; i < files.length; i++) {
                    var file = files[i];
                    var reader = new FileReader();
                    var Linum = j;
                    /*	var fname = files.item(name).name;
                        var fileName = files.item(name).name;
                        var ftype = files.item(name).type;*/
                    var fname = file.name;
                    var ftype = file.type;

                    if (ftype === "image/jpeg") {
                        ftype1 = ".JPG";
                    } else if (ftype === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
                        ftype1 = ".xlsx";
                    } else if (ftype === "application/kswps") {
                        ftype1 = ".PDF";
                    } else {
                        ftype1 = ftype;
                    }
                    reader.onload = function (readerEvt) {
                        var binaryString;
                        if (!readerEvt) {
                            binaryString = reader.content;
                        } else {
                            binaryString = readerEvt.target.result;
                        }
                        var base64 = btoa(binaryString);
                        var xfdata = {
                            Linum: Linum.toString(),
                            Fname: fname.toString(),
                            Ftype: ftype1.toString(),
                            Fdata: base64
                        };
                        filedata.push(xfdata);
                        excelContent.push(filedata);
                        // aUploadedAtttachArray.push(xfdata);
                        var oModel = that.getView().getModel("ProjectData");
                        var oModelData = oModel.getData();
                        oModelData.Attachments.push(xfdata);
                    };
                    if (FileReader.prototype.readAsBinaryString === undefined) {
                        FileReader.prototype.readAsBinaryString = function (
                            fileData) {
                            var binary = "";
                            var pt = this;
                            var reader = new FileReader();
                            reader.onload = function (readerEvt) {
                                var bytes = new Uint8Array(
                                    reader.result);
                                var length = bytes.byteLength;
                                for (var i = 0; i < length; i++) {
                                    binary += String.fromCharCode(bytes[i]);
                                }
                                pt.content = binary;
                                $(pt).trigger('onload');
                            };
                            reader.readAsArrayBuffer(fileData);
                            excelContent.push(filedata);
                            //		var fileName = filedata[0].Fname;

                        };
                    }
                    reader.readAsBinaryString(file);
                    j = j + 1;

                }
            },

            // switch user - for others
            onPressSwitchUser: function () {
                if (!this._idOpenDialogSwitchUser) {
                    this._idOpenDialogSwitchUser = sap.ui.xmlfragment(
                        "zbreimbursement7in1.Fragment.SwitchUser", this);
                    this.getView().addDependent(this._idOpenDialogSwitchUser);
                }
                this._idOpenDialogSwitchUser.open();
            },

            onPressOKSwitchUser: function () {
                sOthersPerrn = sap.ui.getCore().byId("idOthersPerrn").getValue();
                // oGlobalModel = this.getView().getModel("oGlobalModel");
                // this.getView().getModel("oGlobalModel").setProperty("/OtherPernr", sOthersPerrn);
                if (sOthersPerrn.trim() !== "") {
                    // oModelData.OtherPerrn = sOthersPerrn;
                    // oModel.updateBindings(true);     
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    sap.ui.getCore().byId("idOthersPerrn").setValue("");
                    this._idOpenDialogSwitchUser.close();
                    this.resetPageData();
                } else {
                    MessageToast.show("Enter Employee Number");
                }
            },

            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    sOthersPerrn = "";
                    // oGlobalModel = this.getView().getModel("oGlobalModel");
                    // this.getView().getModel("oGlobalModel").setProperty("/OtherPernr", sOthersPerrn);
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.resetPageData();
                } else {
                    MessageToast.show("Already in self mode");
                }
            },

            resetPageData: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("BDEOData");
                sap.ui.core.BusyIndicator.show(0);

                var aFilters = [];
                if (sOthersPerrn !== "") {
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOthersPerrn));
                } else {
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                }

                //Displaying Header details
                // oBackEndModel.read("/BDEHeadSet(Pernr='" + sPernr + "',OtherPernr='" + sOthersPerrn + "')", {
                oBackEndModel.read("/BDEHeadSet()", {
                    // urlParameters: {
                    // 	"$expand": "HeaderToAttachNav,HeaderToApprovNav,HeaderToMsgNav"
                    // },
                    filters: aFilters,
                    success: (this._fGetBDEHeadSuccesseMsg),
                    error: (this._fBackEndInvocationError)
                });
            },

            onPressCancelSwitchUser: function () {
                sap.ui.getCore().byId("idOthersPerrn").setValue("");
                this._idOpenDialogSwitchUser.close();
                // this.getView().byId("idSwtchUserBtn").setState(false);
            },

            //switch sections on details page
            onChangeSection: function (oEvent) {
                var oTitle = oEvent.getParameters().section._sInternalTitle;
                if (oTitle == "Create Request" || oTitle == "CREATE REQUEST") {
                    // this.getView().getModel("BDELocalMDL").setProperty("/SubmitVisible", true);
                }
                if (oTitle == "Claim History" || oTitle == "CLAIM HISTORY") {
                    this.getView().getModel("BDELocalMDL").setProperty("/SubmitVisible", false);
                    this.getView().getModel("BDELocalMDL").setProperty("/BDECreateReqVisible", false);
                    this.getView().getModel("BDELocalMDL").setProperty("/FuelDetailVisible", false);
                    this.getView().getModel("BDELocalMDL").setProperty("/MonthYearVal", "");

                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                    var oBackEndModel = this.getOwnerComponent().getModel("BDEOData");
                    sap.ui.core.BusyIndicator.show(0);

                    //Claim History Table - Read call
                    oBackEndModel.read("/BDEHistorySet()", {
                        filters: aFilters,
                        success: (that._fGetClaimHisTSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            //Select Month-Year Date
            _onMonthYearSelect: function (oEvent) {
                this._BDEExpenseDateMonthVisibility(); //added for TR S4DK905401 - Restricting months on date-Year selection

                var aFilters = [],
                    sSelDate1 = this.getView().getModel("BDELocalMDL").getProperty("/MonthYearVal");
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                aFilters.push(new sap.ui.model.Filter("ClaimDate", sap.ui.model.FilterOperator.EQ, "01." + sSelDate1.split('-')[0] + "." + sSelDate1.split('-')[1]));

                var oBackEndModel = this.getOwnerComponent().getModel("BDEOData");
                sap.ui.core.BusyIndicator.show(0);

                //Displaying Header details
                oBackEndModel.read("/BDEHeadSet()", {
                    filters: aFilters,
                    success: (that._fGetBDEHeadSuccesseMsg),
                    error: (that._fBackEndInvocationError)
                });

                this.onPressCancel();
                this.getView().getModel("BDELocalMDL").setProperty("/BDECreateReqVisible", true);
                this.getView().getModel("BDELocalMDL").setProperty("/SubmitVisible", true);

                //Fuel Details only visible to BDO
                if (this.getView().getModel("BDELocalMDL").getProperty("/BdoFlag")) {
                    this.getView().getModel("BDELocalMDL").setProperty("/FuelDetailVisible", true);
                }
            },

            //vehicle type selection in Header
            _onVechicalTypeSelect: function (oEvt) {
                // this._onMonthYearSelect();
                this.onPressCancel();

                var sVal = oEvt.getSource();
                var sVehType = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/VehType");
                if (sVehType == "Z2WH") {
                    if (this.getView().getModel("BDEHeaderLocalMDL").getProperty("/VehNo2w")) {
                        this.getView().getModel("BDEHeaderLocalMDL").setProperty("/VehNo", this.getView().getModel("BDEHeaderLocalMDL").getProperty("/VehNo2w"));
                        this.getView().getModel("BDEHeaderLocalMDL").setProperty("/VehElg", this.getView().getModel("BDEHeaderLocalMDL").getProperty("/Veh2wEli"));
                        this.getView().getModel("BDEHeaderLocalMDL").setProperty("/MaxFuel", "40");

                        if (this.getView().getModel("BDEHeaderLocalMDL").getProperty("/Veh2wEli")) {
                            var sVeh2wEli = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/Veh2wEli"),
                                sVeh2wEli = parseFloat(sVeh2wEli),
                                sFuelExpBde = parseFloat(sVeh2wEli / 2);
                            this.getView().getModel("BDEHeaderLocalMDL").setProperty("/FuelExpBde", sFuelExpBde.toString());
                        } else {
                            this.getView().getModel("BDEHeaderLocalMDL").setProperty("/VehNo", "");
                            this.getView().getModel("BDEHeaderLocalMDL").setProperty("/VehElg", "");
                            this.getView().getModel("BDEHeaderLocalMDL").setProperty("/MaxFuel", "");
                            this.getView().getModel("BDEHeaderLocalMDL").setProperty("/FuelExpBde", "0.00");
                            sap.m.MessageBox.warning("Eligibility not maintained for selected Vehicle Type", {
                                title: "Informtion",
                                onClose: function (sAction) { sVal.setValue(''); }
                            });
                            return;
                        }

                    } else {
                        this.getView().getModel("BDEHeaderLocalMDL").setProperty("/VehNo", "");
                        this.getView().getModel("BDEHeaderLocalMDL").setProperty("/VehElg", "");
                        this.getView().getModel("BDEHeaderLocalMDL").setProperty("/MaxFuel", "");
                        this.getView().getModel("BDEHeaderLocalMDL").setProperty("/FuelExpBde", "0.00");
                        sap.m.MessageBox.warning("Vehicle Registration number is missing in system, Fuel bills submission not allowed", {
                            title: "Informtion",
                            onClose: function (sAction) { sVal.setValue(''); }
                        });
                        return;
                    }
                } else if (sVehType == "Z4WH") {
                    if (this.getView().getModel("BDEHeaderLocalMDL").getProperty("/VehNo4w")) {
                        this.getView().getModel("BDEHeaderLocalMDL").setProperty("/VehNo", this.getView().getModel("BDEHeaderLocalMDL").getProperty("/VehNo4w"));
                        this.getView().getModel("BDEHeaderLocalMDL").setProperty("/VehElg", this.getView().getModel("BDEHeaderLocalMDL").getProperty("/Veh4wEli"));
                        this.getView().getModel("BDEHeaderLocalMDL").setProperty("/MaxFuel", "60");

                        if (this.getView().getModel("BDEHeaderLocalMDL").getProperty("/Veh4wEli")) {
                            var sVeh4wEli = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/Veh4wEli"),
                                sVeh4wEli = parseFloat(sVeh4wEli),
                                sFuelExpBde = parseFloat(sVeh4wEli / 2);
                            this.getView().getModel("BDEHeaderLocalMDL").setProperty("/FuelExpBde", sFuelExpBde.toString());
                        } else {
                            this.getView().byId("idVehtyp").setValue(null);
                            this.getView().getModel("BDEHeaderLocalMDL").setProperty("/VehNo", "");
                            this.getView().getModel("BDEHeaderLocalMDL").setProperty("/VehElg", "");
                            this.getView().getModel("BDEHeaderLocalMDL").setProperty("/MaxFuel", "");
                            this.getView().getModel("BDEHeaderLocalMDL").setProperty("/FuelExpBde", "0.00");
                            sap.m.MessageBox.warning("Eligibility not maintained for selected Vehicle Type", {
                                title: "Informtion",
                                onClose: function (sAction) { sVal.setValue(''); }
                            });
                            return;
                        }

                    } else {
                        this.getView().byId("idVehtyp").setValue(null);
                        this.getView().getModel("BDEHeaderLocalMDL").setProperty("/VehNo", "");
                        this.getView().getModel("BDEHeaderLocalMDL").setProperty("/VehElg", "");
                        this.getView().getModel("BDEHeaderLocalMDL").setProperty("/MaxFuel", "");
                        this.getView().getModel("BDEHeaderLocalMDL").setProperty("/FuelExpBde", "0.00");
                        sap.m.MessageBox.warning("Vehicle Registration number is missing in system, Fuel bills submission not allowed", {
                            title: "Informtion",
                            onClose: function (sAction) { sVal.setValue(''); }
                        });
                        return;
                    }
                }
            },

            //Press Submit Button
            // onPressSubmit: function (oEvent) {
            //     // instantiate dialog
            //     if (!this._dialog) {
            //         this._dialog = sap.ui.xmlfragment("reimbursement7in1.Fragment.BusyDialog", this);
            //         this.getView().addDependent(this._dialog);
            //     }

            //     // open dialog
            //     jQuery.sap.syncStyleClass("sapUiSizeCompact", this.getView(), this._dialog);
            //     this._dialog.open();

            //     //Final Submit
            //     this.onPressFinalSubmit();
            // },

            //Final Submit button
            onPressSubmit: function () {
                this.getView().getModel("BDELocalMDL").setProperty("/SubmitEnabled", false);
                var oBDEHeadData = {}, aBDEItemData = [], aFuelItemData = [],
                    index, sTotalLitres = 0, sBDETotalAmt = 0, arrData = [], atabData = [], sClaimType;

                //Req ID
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);
                sReqId = "BDE" + oDatTime + sPernr;

                //Header Data
                oBDEHeadData.Pernr = sPernr;
                oBDEHeadData.RequestId = sReqId;
                oBDEHeadData.ClaimType = "";
                oBDEHeadData.Name = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/Name");
                oBDEHeadData.Cadre = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/Cadre");
                oBDEHeadData.CadreDesignation = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/CadreDesignation");
                oBDEHeadData.Zzone = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/Zzone");
                oBDEHeadData.ZzoneText = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/ZzoneText");
                oBDEHeadData.Branch = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/Branch");
                oBDEHeadData.ZbranchText = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/ZbranchText");
                oBDEHeadData.Zposition = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/Zposition");
                oBDEHeadData.AvailBal = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/AvailBal");
                oBDEHeadData.Eligibility = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/Eligibility"); //added for TR S4DK905401
                oBDEHeadData.BdeEligibility = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/BdeEligibility");
                oBDEHeadData.BdeAmtLastMonth = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/BdeAmtLastMonth");
                // oBDEHeadData.FuelEligibility = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/FuelEligibility");
                // oBDEHeadData.FuelExpBde = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/FuelExpBde");
                oBDEHeadData.AccountNo = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/AccountNo");
                oBDEHeadData.TotalBdeAmt = this.getView().getModel("BDELocalMDL").getProperty("/BDEExpenseTTotalAmt");
                // oBDEHeadData.TotalFuelAmt = this.getView().getModel("BDELocalMDL").getProperty("/FuelBillTotalAmt");
                oBDEHeadData.BdoFlag = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/BdoFlag");

                //added for TR S4DK905401
                if (oBDEHeadData.Eligibility) {
                    oBDEHeadData.Eligibility = (oBDEHeadData.Eligibility).trim();
                }

                var sMonthYr = this.getView().getModel("BDELocalMDL").getProperty("/MonthYearVal"),
                    sClaimDate = "01" + "." + sMonthYr.split('-')[0] + "." + sMonthYr.split('-')[1];
                oBDEHeadData.ClaimDate = sClaimDate;

                var sTotalClaimAmt = this.getView().getModel("BDELocalMDL").getProperty("/TotalClaimAmt");
                if (sTotalClaimAmt == 0.00) {
                    sap.m.MessageBox.warning("Please enter atleast one expense item to continue", {
                        title: "Informtion"
                    });
                    this.getView().getModel("BDELocalMDL").setProperty("/SubmitEnabled", true);
                    return;
                }

                //BDE Item Data
                aBDEItemData = this.getView().byId("idBDEExpenseTable").getModel('BDETabModel').getData();

                // Validation - Making item level data "Required" for submission
                if (aBDEItemData[0].ExpenseDate !== "" || aBDEItemData[0].ExpenseClaimAmount !== "") {
                    for (index = 0; index < aBDEItemData.length; index++) {
                        if (aBDEItemData[index].ExpenseDate == "" || aBDEItemData[index].ExpenseClaimAmount == "") {

                            sap.m.MessageBox.warning("Item such as Expense Date and Expense Amount can not be empty", {
                                title: "Informtion"
                            });
                            this.getView().getModel("BDELocalMDL").setProperty("/SubmitEnabled", true);
                            return;
                        }
                        sBDETotalAmt = sBDETotalAmt + Number(aBDEItemData[index].ExpenseClaimAmount);
                        sClaimType = "BDE";
                    }

                    //check monthly BDE eligibility
                    var sBdeAmtLastMonth = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/BdeAmtLastMonth");
                    // if (sBDETotalAmt > Number(sBdeAmtLastMonth)) {
                    //     sap.m.MessageBox.warning("BDE elibility is only for " + Number(sBdeAmtLastMonth) + " monthly", {
                    //         title: "Informtion"
                    //     });
                    //     return;
                    // }

                    // oBDEHeadData.BDE_ExpenseItemSet = aBDEItemData;
                    oBDEHeadData.HeaderToBDENav = aBDEItemData;
                }


                //Fuel Item Data
                aFuelItemData = this.getView().byId("idFuelTable").getModel('FuelTabModel').getData();
                if (aFuelItemData[0].BillNo !== "" || aFuelItemData[0].BillDate !== "" || aFuelItemData[0].Litres !== ""
                    || aFuelItemData[0].Rates !== "") {

                    //Fuel - only in case of BDO
                    if (this.getView().getModel("BDELocalMDL").getProperty("/BdoFlag")) {
                        if (this.getView().getModel("BDEHeaderLocalMDL").getProperty("/VehNo")) {
                            //Fuel Header Data
                            oBDEHeadData.FuelEligibility = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/FuelEligibility");
                            oBDEHeadData.FuelExpBde = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/FuelExpBde");
                            oBDEHeadData.TotalFuelAmt = this.getView().getModel("BDELocalMDL").getProperty("/FuelBillTotalAmt");

                            // Validation - Making item level data "Required" for submission
                            for (index = 0; index < aFuelItemData.length; index++) {
                                if (aFuelItemData[index].BillNo == "" || aFuelItemData[index].BillDate == "" || aFuelItemData[index].Litres == ""
                                    || aFuelItemData[index].Rates == "") {

                                    sap.m.MessageBox.warning("Item such as Bill No, Bill Date, Litre and Rate can not be empty", {
                                        title: "Informtion"
                                    });
                                    this.getView().getModel("BDELocalMDL").setProperty("/SubmitEnabled", true);
                                    return;
                                }

                                sTotalLitres = sTotalLitres + Number(aFuelItemData[index].Litres);
                                sClaimType = "BDE_Fuel";
                            }

                            //check monthly litre eligibility
                            // var sVehElg = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/VehElg");
                            var sFuelExpBde = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/FuelExpBde");
                            // if (sTotalLitres > Number(sVehElg)) {

                            // if (sTotalLitres > parseFloat(sFuelExpBde)) {
                            //     sap.m.MessageBox.warning("Fuel elibility is only for " + parseFloat(sFuelExpBde) + " Litres", {
                            //         title: "Informtion"
                            //     });
                            //     return;
                            // }

                            // oBDEHeadData.BDE_BillItemsSet = aFuelItemData;
                            oBDEHeadData.HeaderToBillItemsNav = aFuelItemData;

                        } else {
                            sap.m.MessageBox.warning("Vehicle Registration number is missing in system, Fuel bills submission not allowed", {
                                title: "Informtion"
                            });
                            this.getView().getModel("BDELocalMDL").setProperty("/SubmitEnabled", true);
                            return;
                        }
                    }
                }

                oBDEHeadData.ClaimType = sClaimType;
                if (sClaimType == "BDE_Fuel") {
                    var sVehType = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/VehType");
                    if (sVehType == "Z2WH") {
                        if (this.getView().getModel("BDEHeaderLocalMDL").getProperty("/VehNo2w")) {
                            oBDEHeadData.VehType2w = sVehType;
                            oBDEHeadData.VehNo2w = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/VehNo");
                            oBDEHeadData.Veh2wEli = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/VehElg");
                        }
                    }

                    if (sVehType == "Z4WH") {
                        if (this.getView().getModel("BDEHeaderLocalMDL").getProperty("/VehNo4w")) {
                            oBDEHeadData.VehType4w = sVehType;
                            oBDEHeadData.VehNo4w = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/VehNo");
                            oBDEHeadData.Veh4wEli = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/VehElg");
                        }
                    }
                }

                arrData = []; atabData = [], aBDEItemData = [], aFuelItemData = [];

                //Attachments
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";
                //Remove deleted Attachments
                var UI_items = oUploadCollection.getItems();
                var oModelData = this.getView().getModel("ProjectData").getData();
                if (oModelData.Attachments.length > 0) {
                    for (var i = 0; i < oModelData.Attachments.length; i++) {
                        var attachFound = false;
                        var oModelData_fileName = oModelData.Attachments[i].Fname;
                        for (var j = 0; j < UI_items.length; j++) {
                            if (oModelData.Attachments[i].Fname == UI_items[j].getFileName()) {
                                attachFound = true;
                            }
                        }
                        if (attachFound == false) {
                            oModelData.Attachments.splice(i, 1);
                        }
                    }
                }

                //final attachment list - to be pushed with payload
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var aFinalAttachArray = [];
                for (var k = 0; k < oModelData.Attachments.length; k++) {
                    var oDatTime1 = new Date();
                    var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "dd.MM.yyyy",
                    });
                    var oFormatTime = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "HH:mm:ss",
                    });
                    var oDate = oFormatDate.format(oDatTime1);
                    var oTime = oFormatTime.format(oDatTime1);
                    var aAttachObj = {
                        Pernr: sPernr,
                        ReqId: sReqId,
                        CreateDate: oDate.toString(),
                        CreateTime: oTime.toString(),
                        AppName: "BDE",
                        FileName: oModelData.Attachments[k].Fname,
                        Value: oModelData.Attachments[k].Fdata,
                        MimeType: oModelData.Attachments[k].Ftype,
                        Priority: "",
                        Slart: ""
                    };
                    aFinalAttachArray.push(aAttachObj);
                }
                oBDEHeadData.HeaderToAttachmentsNav = aFinalAttachArray;
                var oBackEndModel = this.getOwnerComponent().getModel("BDEOData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);
                oBackEndModel.create(
                    "/BDEHeadSet", oBDEHeadData, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });

            },
            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var oBackEndModel = this.getOwnerComponent().getModel("BDEOData");
                oBackEndModel.setUseBatch(true);
                oBackEndModel.refresh();
                // oBackEndModel.setRefreshAfterChange(false);
                that.getView().getModel("BDELocalMDL").setProperty("/SubmitEnabled", true);
                // that._dialog.close();

                if (response.statusCode == "201") {
                    // that.onStartUpload(); //upload Attachment 
                    // sap.m.MessageToast.show("Request Submitted and sent for approval");
                    sap.m.MessageBox.success("Request: " + sReqId + " submitted and sent for approval", {
                        title: "Success",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.onPressCancel(); //clearing the fields,post submission

                                //begin of addition of code for TR S4DK905401 - to bring screen to initial
                                that.getView().getModel("BDELocalMDL").setProperty("/BDECreateReqVisible", false);
                                that.getView().getModel("BDELocalMDL").setProperty("/FuelDetailVisible", false);
                                that.getView().getModel("BDELocalMDL").setProperty("/SubmitVisible", false);
                                //end of addition of code for TR S4DK905401

                                //Begin of commenting for TR S4DK905401 - to bring screen to initial

                                // //Refreshing Eligibility - post submission
                                // var aFilters = [],
                                //     sSelDate1 = that.getView().getModel("BDELocalMDL").getProperty("/MonthYearVal");
                                // aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                                // aFilters.push(new sap.ui.model.Filter("ClaimDate", sap.ui.model.FilterOperator.EQ, "01." + sSelDate1.split('-')[0] + "." + sSelDate1.split('-')[1]));

                                // var oBackEndModel = that.getOwnerComponent().getModel("BDEOData");
                                // sap.ui.core.BusyIndicator.show(0);

                                // //Displaying Header details
                                // oBackEndModel.read("/BDEHeadSet()", {
                                //     filters: aFilters,
                                //     // success: (that._fGetBDEHeadSuccesseMsg),
                                //     // console: (that._fBackEndInvocationError1)

                                //     success: function (oData, response) {
                                //         sap.ui.core.BusyIndicator.hide();
                                //         debugger;
                                //         that.getView().getModel("BDEHeaderLocalMDL").setData(oData.results[0]);
                                //         that.getView().getModel("BDELocalMDL").setProperty("/BdoFlag", oData.results[0].BdoFlag);

                                //         var sBdeAmtLastMonth = that.getView().getModel("BDEHeaderLocalMDL").getProperty("/BdeAmtLastMonth");
                                //         that.getView().getModel("BDEHeaderLocalMDL").setProperty("/BdeAmtLastMonth", sBdeAmtLastMonth.trim());

                                //         //Removing intial zeros from PF in Header 
                                //         var HeaderPF1 = that.getView().getModel("BDEHeaderLocalMDL").getProperty("/Pernr");
                                //         var HeaderPF = HeaderPF1.substring(3, 8);
                                //         that.getView().getModel("BDEHeaderLocalMDL").setProperty("/Pernr", HeaderPF);

                                //     }.bind(this),
                                //     error: function (oData, response) {
                                //         sap.ui.core.BusyIndicator.hide();
                                //         debugger;
                                //         that.getView().getModel("BDELocalMDL").setProperty("/SubmitEnabled", true);
                                //         // that._dialog.close();
                                //         var sMsg;
                                //         if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                                //             sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                                //         } else {
                                //             sMsg = oData.responseText;
                                //         }
                                //         if (sMsg == "You are not eligible for BDE Reimbursement.") {
                                //             that.getView().getModel("BDELocalMDL").setProperty("/MonthYearVisible", false);
                                //         }
                                //         // sap.m.MessageBox.error(sMsg);
                                //     }.bind(this)

                                // });

                                //End of commenting for TR S4DK905401
                            }
                        }
                    });
                    // that.onSetDependentJsonModel();
                    // that.getOwnerComponent().getRouter().navTo("RouteView1");
                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error",
                    });
                }

            },

            //cancel button
            onPressCancel: function () {
                this._onInitAppData();

                var sTotal = 0;
                this.getView().getModel("BDELocalMDL").setProperty("/BDEExpenseTTotalAmt", (sTotal.toFixed(2)).toString());
                this.getView().getModel("BDELocalMDL").setProperty("/FuelBillTotalAmt", (sTotal.toFixed(2)).toString());
                this.getView().getModel("BDELocalMDL").setProperty("/TotalClaimAmt", (sTotal.toFixed(2)).toString());

                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                oModelData.Attachments = [];

            },

            //Selction Month Logic
            _MonthVisiblity: function () {
                var date = new Date(); //new Date('2022', '1', '27')
                // this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 1, '01'));
                this.getView().getModel("BDELocalMDL").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth(), date.getDate()));
                // this.getView().getModel("BDELocalMDL").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 1, date.getDate()));
                // this.byId("MonthYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 1, '01')); //setting initial focus at start to override default current selected Date/Month behavior

                //setting Date Range
                if ((date.getFullYear() == 2022) && (date.getMonth() == 0 || date.getMonth() == 1 || date.getMonth() == 2)) { //2022 - Jan,Feb,Mar
                    if (date.getMonth() == 0) { //2022-Jan
                        this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth(), '01'));
                        this.byId("MonthYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth(), '01'));
                    }
                    if (date.getMonth() == 1) { //2022-Feb
                        this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 1, '01'));
                        this.byId("MonthYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 1, '01'));
                    }
                    if (date.getMonth() == 2) { //2022-Mar
                        this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 2, '01'));
                        this.byId("MonthYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 2, '01'));
                    }
                } else {
                    if (date.getMonth() == 3) { //Apr
                        this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 0, '01'));
                        this.byId("MonthYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 0, '01'));
                    } else if (date.getMonth() == 4) { //May
                        this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 1, '01'));
                        this.byId("MonthYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 1, '01'));
                    } else if (date.getMonth() == 5) { //June
                        this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 2, '01'));
                        this.byId("MonthYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 2, '01'));
                    } else if (date.getMonth() == 6) { //July
                        this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 3, '01'));
                        this.byId("MonthYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 3, '01'));
                    } else if (date.getMonth() == 7) { //Aug
                        this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 4, '01'));
                        this.byId("MonthYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 4, '01'));
                    } else if (date.getMonth() == 8) { //Sep
                        this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 5, '01'));
                        this.byId("MonthYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 5, '01'));
                    } else if (date.getMonth() == 9) { //Oct
                        this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 6, '01'));
                        this.byId("MonthYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 6, '01'));
                    } else if (date.getMonth() == 10) { //Nov
                        this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 7, '01'));
                        this.byId("MonthYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 7, '01'));
                    } else if (date.getMonth() == 11) { //Dec
                        this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 8, '01'));
                        this.byId("MonthYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 8, '01'));
                    } else if (date.getMonth() == 0) { //Jan
                        this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 9, '01'));
                        this.byId("MonthYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 9, '01'));
                    } else if (date.getMonth() == 1) { //Feb
                        this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 10, '01'));
                        this.byId("MonthYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 10, '01'));
                    } else if (date.getMonth() == 2) { //Mar
                        this.getView().getModel("BDELocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 11, '01'));
                        this.byId("MonthYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 11, '01'));
                    }
                }
            },

            //BDE Expense Date logic
            //begin of changes for TR S4DK905401 - Restricting months on date-Year selection
            _BDEExpenseDateMonthVisibility: function () {
                var sTodayDate = new Date(), maxBDEExpenseDate1,
                    sSelectedMonthYear = this.getView().getModel("BDELocalMDL").getProperty("/MonthYearVal"),
                    sSelectedMonth = Number(sSelectedMonthYear.split('-')[0]) - 1,
                    sSelectedYear = sSelectedMonthYear.split('-')[1],
                    sminBDEExpDate = this.getView().getModel("BDELocalMDL").getProperty("/minDateMonthYr");

                if (sTodayDate.getFullYear() == sSelectedYear && sTodayDate.getMonth() == sSelectedMonth) {
                    this.getView().getModel("BDELocalMDL").setProperty("/maxBDEExpenseDate", new Date());
                    this.getView().getModel("BDELocalMDL").setProperty("/minBDEExpenseDate", sminBDEExpDate);
                    // this.byId("idExpDate").setInitialFocusedDateValue(new Date());
                    this.getView().getModel("BDELocalMDL").setProperty("/BDEExpenseInitialDate", new Date());
                } else {
                    if (sSelectedMonth == "0" || sSelectedMonth == "2" || sSelectedMonth == "4" ||
                        sSelectedMonth == "6" || sSelectedMonth == "7" || sSelectedMonth == "9" ||
                        sSelectedMonth == "11") { //Jan Mar May Jul Aug Oct Dec
                        this.getView().getModel("BDELocalMDL").setProperty("/maxBDEExpenseDate", new Date(sSelectedYear, sSelectedMonth, '31'));
                        this.getView().getModel("BDELocalMDL").setProperty("/minBDEExpenseDate", new Date(sminBDEExpDate));
                        maxBDEExpenseDate1 = this.getView().getModel("BDELocalMDL").getProperty("/maxBDEExpenseDate");
                        this.getView().getModel("BDELocalMDL").setProperty("/BDEExpenseInitialDate", maxBDEExpenseDate1);
                    } else if (sSelectedMonth == "3" || sSelectedMonth == "5" || sSelectedMonth == "8" ||
                        sSelectedMonth == "10") { //Apr Jun Sep Nov
                        this.getView().getModel("BDELocalMDL").setProperty("/maxBDEExpenseDate", new Date(sSelectedYear, sSelectedMonth, '30'));
                        this.getView().getModel("BDELocalMDL").setProperty("/minBDEExpenseDate", sminBDEExpDate);
                        // this.byId("idExpDate").setInitialFocusedDateValue(new Date(sSelectedYear, sSelectedMonth, '01'));
                        maxBDEExpenseDate1 = this.getView().getModel("BDELocalMDL").getProperty("/maxBDEExpenseDate");
                        this.getView().getModel("BDELocalMDL").setProperty("/BDEExpenseInitialDate", maxBDEExpenseDate1);
                    } else if (Number(sSelectedYear) % 4 == 0 && sSelectedMonth == "1") { //Leap Year - Feb
                        this.getView().getModel("BDELocalMDL").setProperty("/maxBDEExpenseDate", new Date(sSelectedYear, sSelectedMonth, '29'));
                        this.getView().getModel("BDELocalMDL").setProperty("/minBDEExpenseDate", sminBDEExpDate);
                        // this.byId("idExpDate").setInitialFocusedDateValue(new Date(sSelectedYear, sSelectedMonth, '01'));
                        maxBDEExpenseDate1 = this.getView().getModel("BDELocalMDL").getProperty("/maxBDEExpenseDate");
                        this.getView().getModel("BDELocalMDL").setProperty("/BDEExpenseInitialDate", maxBDEExpenseDate1);
                    } else if (Number(sSelectedYear) % 4 !== 0 && sSelectedMonth == "1") { //Non Leap Year - Feb
                        this.getView().getModel("BDELocalMDL").setProperty("/maxBDEExpenseDate", new Date(sSelectedYear, sSelectedMonth, '28'));
                        this.getView().getModel("BDELocalMDL").setProperty("/minBDEExpenseDate", sminBDEExpDate);
                        // this.byId("idExpDate").setInitialFocusedDateValue(new Date(sSelectedYear, sSelectedMonth, '01'));
                        maxBDEExpenseDate1 = this.getView().getModel("BDELocalMDL").getProperty("/maxBDEExpenseDate");
                        this.getView().getModel("BDELocalMDL").setProperty("/BDEExpenseInitialDate", maxBDEExpenseDate1);
                    }
                }
            }
            //end of changes for TR S4DK905401

        });
    });