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
    "sap/m/UploadCollectionParameter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/routing/History",
    'sap/m/ButtonType',
    "sap/m/TextArea",
    'sap/ui/layout/form/SimpleForm',
    "zbreimbursement7in1/model/formatter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageBox, Dialog, Label, Text, Input, Button, MobileLibrary, UploadCollectionParameter, Filter, FilterOperator, History, ButtonType, TextArea, SimpleForm, formatter) {
        "use strict";
        var that, oDialog1, FestivalAdvLocalMDL, oClaimHistoryModel, oGlobalModel, otherUser, PfNo;
        return Controller.extend("zbreimbursement7in1.controller.FestivalAdv", {
            onInit: function () {
                // IOS Added on 25.9.2025 (Adi)
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idFooterToolbar");
                    if (oToolbar) {
                        oToolbar.removeAllContentRight();

                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button(this.createId("idBtnSubmit"), {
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
                FestivalAdvLocalMDL = new JSONModel([]);
                this.getView().setModel(FestivalAdvLocalMDL, "FestivalAdvLocalMDL");
                FestivalAdvLocalMDL.setSizeLimit("10000");
                this.getView().getModel("FestivalAdvLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("FestivalAdvLocalMDL").setProperty("/DetailsVisible", false);
                this.getView().getModel("FestivalAdvLocalMDL").setProperty("/MonthyrVisible", false);
                this.getView().getModel("FestivalAdvLocalMDL").setProperty("/exitFullScreen", false);
                this.getView().getModel("FestivalAdvLocalMDL").setProperty("/onProbation", false);
                var oClaimHistoryModel = new sap.ui.model.json.JSONModel([]);
                this.getView().setModel(oClaimHistoryModel, "oClaimHistoryModel");

                var oFestivalListModel = new sap.ui.model.json.JSONModel([]);
                this.getView().setModel(oFestivalListModel, "oFestivalListModel");

                var AttachmentModel = new sap.ui.model.json.JSONModel();
                AttachmentModel.setData([]);
                this.getView().setModel(AttachmentModel, "AttachmentModel");
                this.getOwnerComponent().getRouter().getRoute("festivalAdv").attachPatternMatched(this._onObjectMatched, this);

            },
            _onObjectMatched: function () {
                this.refreshData();
            },

            onAfterRendering: function () {
                if (sap.ushell) {
                 var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                 this.oUser = fnGetuser.substring(2, 7);
                    // this.oUser = "33343";
                    
                }
                else {
                    // this.oUser = "33343";
                }


                var date = new Date();
                var today = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMdd"
                }).format(date);
                //   Set application date
                this.getView().getModel("FestivalAdvLocalMDL").setProperty("/MonthYearVal", today);
                this.getView().getModel("FestivalAdvLocalMDL").setProperty("/DateOfApplication", today);
                otherUser = "";
                this.getFestAdvDetails(this.oUser, otherUser);
                // var filters = [];
                // filters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, this.oUser));
                // this.getView().getModel("FestAdvModel").read("/ClaimHistorySet", {
                //     filters: filters,
                //     success: function (oData, response) {
                //         this.getView().getModel("oClaimHistoryModel").setData(oData.results);
                //     }.bind(this),
                //     error: function (error, response) {
                //     }.bind(this)
                // });
                // // Get the list of festivals
                // this.getView().getModel("FestAdvModel").read("/FestivalListSet", {
                //     success: function (oData, response) {
                //         debugger;
                //         this.getView().getModel("oFestivalListModel").setData(oData.results);
                //     }.bind(this),
                //     error: function (error, response) {
                //     }.bind(this)
                // });
            },
            onPressCancel: function () {
                this.refreshData();
            },
            validateFestival: function () {
                var date = this.getView().byId("idFestival").getSelectedKey();

                if (date) {
                    this.getView().byId("idFestival").setValueState("None");
                    var festival = this.getView().byId("idFestival").getSelectedItem().getText();
                    this.getView().getModel("FestivalAdvLocalMDL").setProperty("/Festival", festival);
                    return true;
                } else {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length,
                        sMessage = "Please select the Festival to create the request";
                    this._MessageBox(sMessage, bCompact);
                    this.getView().byId("idFestival").setValueState("Error");
                    return false;
                }

            },
            // Get details based on user login for self requests
            onPressSelfUser: function () {
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var oUser = fnGetuser.substring(2, 7);
                }
                else {
                    oUser = "21773";
                }
                var otherUser = "";
                this.getFestAdvDetails(oUser, otherUser);
                var filters = [];
                filters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, this.oUser));
                this.getView().getModel("FestAdvModel").read("/ClaimHistorySet", {
                    filters: filters,
                    success: function (oData, response) {
                        this.getView().getModel("oClaimHistoryModel").setData(oData.results);
                    }.bind(this),
                    error: function (error, response) {
                    }.bind(this)
                });
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("FestivalAdvLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("FestivalAdvLocalMDL").setProperty("/exitFullScreen", true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("FestivalAdvLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("FestivalAdvLocalMDL").setProperty("/exitFullScreen", false);
            },

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },
            onSwitchUserOk: function (oEvent) {
                var otherUser = sap.ui.getCore().byId('idSwitchUserInput').getValue();
                if (otherUser) {
                    this.oSwitchUserDialog.close();
                    sap.ui.getCore().byId('idSwitchUserInput').setValue("");
                    this.oSwitchUserDialog.destroy();
                    this.oSwitchUserDialog = null;
                    var filters = [];
                    var oUser = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/Pernr");
                    this.getFestAdvDetails(this.oUser, otherUser);
                    filters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, otherUser));
                    this.getView().getModel("FestAdvModel").read("/ClaimHistorySet", {
                        filters: filters,
                        success: function (oData, response) {
                            this.getView().getModel("oClaimHistoryModel").setData(oData.results);
                        }.bind(this),
                        error: function (error, response) {
                        }.bind(this)
                    });
                } else {
                    this.oSwitchUserDialog.close();
                }

            },
            onSwitchUserCancel: function () {
                this.oSwitchUserDialog.destroy();
                this.oSwitchUserDialog = null;

            },
            // Get details of other user
            onPressSwitchUser: function (oEvent) {
                if (!this.oSwitchUserDialog) {
                    this.oSwitchUserDialog = sap.ui.xmlfragment(
                        "zbreimbursement7in1.Fragment.SwitchUserDialog", this);
                    this.getView().addDependent(this.oSwitchUserDialog);
                }
                this.oSwitchUserDialog.open();
            },
            getFestAdvDetails: function (oUser, otherUser) {
                var oDataModel = this.getView().getModel("FestAdvModel");
                PfNo = oUser
                var ClaimDate = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/MonthYearVal");
                var Reqid = "";
                oDataModel.read("/FestivalAdvanceSet(RequestId='" + Reqid + "',PfNo='" + PfNo + "',ClaimDate='" + ClaimDate + "',OtherPernr='" + otherUser + "')", {
                    success: this._onFestAdvReadSuccess.bind(this),
                    error: this._onFestAdvReadError.bind(this)
                });
            },

            _onFestAdvReadSuccess: function (oData) {
                var url = window.location.href.split('#')[0];
                if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    that.OTP();
                } else {
                    PfNo = Number(oData.PfNo).toString();
                    var AccountNo = Number(oData.Accountno).toString();
                    this.getView().getModel("FestivalAdvLocalMDL").setProperty("/Name", oData.Name);
                    this.getView().getModel("FestivalAdvLocalMDL").setProperty("/Pernr", PfNo);
                    this.getView().getModel("FestivalAdvLocalMDL").setProperty("/Cadre", oData.Cadre);
                    this.getView().getModel("FestivalAdvLocalMDL").setProperty("/Zzone", oData.Zzone);
                    this.getView().getModel("FestivalAdvLocalMDL").setProperty("/Branch", oData.Branch);
                    this.getView().getModel("FestivalAdvLocalMDL").setProperty("/ZbranchText", oData.ZbranchText);
                    this.getView().getModel("FestivalAdvLocalMDL").setProperty("/ZzoneText", oData.ZzoneText);
                    this.getView().getModel("FestivalAdvLocalMDL").setProperty("/CadreText", oData.CadreText);
                    this.getView().getModel("FestivalAdvLocalMDL").setProperty("/Accountno", AccountNo);
                    this.getView().getModel("FestivalAdvLocalMDL").setProperty("/Deduction", parseFloat(oData.Deduction).toFixed(2).toString());
                    var filters = [];
                    filters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, PfNo));
                    this.getView().getModel("FestAdvModel").read("/ClaimHistorySet", {
                        filters: filters,
                        success: function (oData, response) {
                            this.getView().getModel("oClaimHistoryModel").setData(oData.results);
                        }.bind(this),
                        error: function (error, response) {
                        }.bind(this)
                    });
                    // Get the list of festivals
                    this.getView().getModel("FestAdvModel").read("/FestivalListSet", {
                        success: function (oData, response) {
                            debugger;
                            this.getView().getModel("oFestivalListModel").setData(oData.results);
                        }.bind(this),
                        error: function (error, response) {
                        }.bind(this)
                    });
                    // format date string coming from odata
                    if (oData.LastfestivalAvaildate !== "00000000") {
                        this.getView().getModel("FestivalAdvLocalMDL").setProperty("/FestadvLastfestAvaliableOn", oData.LastfestivalAvaildate);
                    }
                    if (oData.LastfestivalClosedate !== "00000000") {
                        this.getView().getModel("FestivalAdvLocalMDL").setProperty("/FestadvLastfestivalClosedate", oData.LastfestivalClosedate);
                    }
                    if (oData.LastWorkDay !== "00000000") {
                        this.getView().getModel("FestivalAdvLocalMDL").setProperty("/LWD", oData.LastWorkDay);
                    }
                    if (oData.SuperDate !== "00000000") {
                        this.getView().getModel("FestivalAdvLocalMDL").setProperty("/superDate", oData.SuperDate);
                    }
                    this.getView().getModel("FestivalAdvLocalMDL").setProperty("/LastMonthSalary", oData.Lastmonthsalary);
                    if (oData.FlagProb) {
                        this.getView().getModel("FestivalAdvLocalMDL").setProperty("/onProbation", true);
                    } else {
                        this.getView().getModel("FestivalAdvLocalMDL").setProperty("/onProbation", false);
                    }
                    if (oData.Eligiableamount) {
                        this.getView().getModel("FestivalAdvLocalMDL").setProperty("/FestadvEligiableamount", oData.Eligiableamount);
                    }
                    this.getView().getModel("FestivalAdvLocalMDL").setProperty("/EMI", oData.Monthlyinstallment);
                }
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
                                                        var oBackEndModel = that.getOwnerComponent().getModel("FestAdvModel");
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
                            var oBackEndModel = that.getOwnerComponent().getModel("FestAdvModel");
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
                    that.getFestAdvDetails(oUser, otherUser);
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
            _onFestAdvReadError: function (oError) {
                var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                var sMessage = JSON.parse(oError.responseText).error.message.value;
                this._MessageBox(sMessage, bCompact);
            },
            onExit: function () {
                this.refreshData();
            },
            _MessageBox: function (pMessage, bCompact) {
                MessageBox.error(
                    pMessage,
                    {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    }
                );
            },
            // download PF Guaranter form for users on probation
            onDownloadPFGform: function () {
                var oDataModel = this.getView().getModel("FestAdvModel");
                var Reqid, PfNo;
                Reqid = "";
                PfNo = "";
                var url =
                    oDataModel.read("/AttachmentSet(Pernr='1',ReqId='')", {
                        success: this.downloadFormSuccess.bind(this),
                        error: this.downloadFormError.bind(this)
                    });
            },
            downloadFormSuccess: function (oData, response) {
                window.open(oData.URI);
            },
            downloadFormError: function (oError) {
                var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                var sMessage = JSON.parse(oError.responseText).error.message.value;
                this._MessageBox(sMessage, bCompact);
            },
            //upload Collection
            onChange: function (oEvent) {
                var oDataModel = this.getView().getModel("FestAdvModel");
                var oData = oDataModel.getData();
                var oUploadCollection = oEvent.getSource();
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                oDataModel.refreshSecurityToken();
                // Header Token
                var oCustomerHeaderToken = new UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
                var attachments = [];
                attachments.push(oEvent.getParameters().files[0]);
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss"
                });
                var pernr = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/Pernr");


                var token = oCustomerHeaderToken.getProperty("value");
                attachments[0].Pernr = pernr;
                attachments[0].ReqId = this.RequestId;
                attachments[0].CreateDate = attachments[0].lastModifiedDate;
                attachments[0].FileName = attachments[0].name;
                attachments[0].Size = attachments[0].size;
                attachments[0].MimeType = attachments[0].type;
                attachments[0].AppName = attachments[0].name;
                attachments[0].Value = pernr;
                // var data = JSON.parse(JSON.stringify(attachments));
                var attachModel = this.getView().getModel("AttachmentModel").getData();
                attachModel.push(attachments[0]);
            },

            onFileDeleted: function (oEvent) {
                this.deleteItemById(oEvent.getParameter("documentId"));
            },

            onStartUpload: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";

                if (cFiles > 0) {
                    oUploadCollection.upload();
                }
            },

            onBeforeUploadStarts: function (oEvent) {
                var oSlug = new UploadCollectionParameter({
                    name: "slug",
                    value: oEvent.getParameter("fileName")
                });
                oEvent.getParameters().addHeaderParameter(oSlug);
            },

            onUploadComplete: function (oEvent) {
                var FileName = oEvent.getParameter("files")[0].fileName;
                var oUploadCollection = this.getView().byId("UploadCollection");
                for (var i = 0; i < oUploadCollection.getItems().length; i++) {
                    if (oUploadCollection.getItems()[i].getFileName() === sUploadedFileName) {
                        oUploadCollection.removeItem(oUploadCollection.getItems()[i]);
                        break;
                    }
                }
            },

            onSelectChange: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.setShowSeparators(oEvent.getParameters().selectedItem.getProperty("key"));
            },

            validateClaimAmount: function () {
                var claimAmount = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/FestadvClaimamount");
                var eligibleAmount = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/FestadvEligiableamount");
                // Check if the Claim amount is greater than eligible amount
                if (claimAmount) {
                    if (claimAmount < "0.00" || claimAmount < "0") {
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                        var sMessage = oResourceBundle.getText("validaAmount");
                        this.getView().byId("idClaimAmount").setValueState("Error");
                        this.getView().getModel("FestivalAdvLocalMDL").setProperty("/FestadvMonthlyinstallment", "");
                        MessageBox.error(
                            sMessage,
                            {
                                styleClass: bCompact ? "sapUiSizeCompact" : "",
                            }
                        );
                        this.getView().getModel("FestivalAdvLocalMDL").setProperty("/FestadvClaimamount", "");
                    } else if (claimAmount !== "0.00") {
                        if (isNaN(claimAmount)) {
                            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                            var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                            var sMessage = oResourceBundle.getText("validaAmount");
                            this.getView().byId("idClaimAmount").setValueState("Error");
                            this.getView().getModel("FestivalAdvLocalMDL").setProperty("/FestadvMonthlyinstallment", "");
                            MessageBox.error(
                                sMessage,
                                {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                }
                            );
                        } else {
                            if (parseFloat(claimAmount) > parseFloat(eligibleAmount)) {
                                var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                                var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                                var sMessage = oResourceBundle.getText("validateAmount");
                                this.getView().byId("idClaimAmount").setValueState("Error");
                                this.getView().getModel("FestivalAdvLocalMDL").setProperty("/FestadvMonthlyinstallment", "");
                                MessageBox.error(
                                    sMessage,
                                    {
                                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                                    }
                                );
                            } else {
                                this.getView().byId("idClaimAmount").setValueState("None");
                                this.getView().byId("idSanction").setValue(claimAmount);
                                var months = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/EMI");
                                if (months) {
                                    var EMI = parseFloat(claimAmount).toFixed(2) / Number(months);
                                } else {
                                    var EMI = parseFloat(claimAmount).toFixed(2) / 10;
                                }

                                this.getView().getModel("FestivalAdvLocalMDL").setProperty("/FestadvMonthlyinstallment", EMI.toFixed(2));
                                this.getView().getModel("FestivalAdvLocalMDL").setProperty("/FestadvClaimamount", parseFloat(claimAmount).toFixed(2).toString());
                                this.getView().getModel("FestivalAdvLocalMDL").setProperty("/submitEnable", true);
                                return true;
                            }
                        }
                    } else {
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                        var sMessage = oResourceBundle.getText("enterAmount");
                        this.getView().getModel("FestivalAdvLocalMDL").setProperty("/FestadvMonthlyinstallment", "");
                        MessageBox.error(
                            sMessage,
                            {
                                styleClass: bCompact ? "sapUiSizeCompact" : "",
                            }
                        );
                        this.getView().byId("idClaimAmount").setValueState("Error");
                    }
                } else {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                    var sMessage = oResourceBundle.getText("enterAmount");
                    this.getView().getModel("FestivalAdvLocalMDL").setProperty("/FestadvMonthlyinstallment", "");
                    MessageBox.error(
                        sMessage,
                        {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        }
                    );
                    this.getView().byId("idClaimAmount").setValueState("Error");
                }

            },
            onEnterClaimAmount: function (oEvent) {
                this.validateClaimAmount();
            },

            submitAttachments: function () {

                var attachments = [];
                var attachData = this.getView().getModel("AttachmentModel").getData();
                var Uploaddata = this.getView().byId("UploadCollection").getItems();
                var oDataModel = this.getView().getModel("FestAdvModel");
                if (Uploaddata.length > 0) {
                    for (var i = 0; i < attachData.length; i++) {
                        var obj = attachData[i];
                        obj.childarray = [];
                        for (var j = 0; j < Uploaddata.length; j++) {
                            var obj1 = Uploaddata[j];
                            if (obj.FileName === obj1.getFileName()) {
                                obj.childarray.push(obj1);
                                attachments.push(obj);
                            }
                        }
                    }
                    for (var i in attachments) {
                        this.slug = attachments[i].Pernr + "|" + this.RequestId + "|" + attachments[i].FileName + "|" + "FestAdv";
                        var e = {
                            "x-csrf-token": oDataModel.getSecurityToken(),
                            slug: this.slug
                        }
                        jQuery.ajax({
                            type: "POST",
                            url: oDataModel.sServiceUrl + "/AttachmentSet",
                            headers: e,
                            cache: false,
                            contentType: false,
                            processData: false,
                            data: attachments[i],
                            async: true,
                            success: function (oData, response) {
                            },
                            error: function (error, response) {
                            }
                        })
                    }
                }
            },

            refreshData: function () {
                debugger;
                this.getView().getModel("FestivalAdvLocalMDL").setProperty("/submitEnable", false);
                this.getView().getModel("FestivalAdvLocalMDL").setProperty("/FestadvClaimamount", "");
                this.getView().getModel("FestivalAdvLocalMDL").setProperty("/FestadvMonthlyinstallment", "");
                this.getView().getModel("FestivalAdvLocalMDL").setProperty("/Festival", "");
                this.getView().byId("idFestival").setSelectedKey("");
                //this.getView().byId("idFestival").setSelectedKey("");
                //this.getView().byId("idFestival").setSelectedItem("");
                this.getView().byId("UploadCollection").removeAllItems();
                var filters = [];
                filters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, this.oUser));
                this.getView().getModel("FestAdvModel").read("/ClaimHistorySet", {
                    filters: filters,
                    success: function (oData, response) {
                        this.getView().getModel("oClaimHistoryModel").setData(oData.results);

                        // Added by Adii 07.07.2026
//                            sap.ui.getCore().applyChanges(); 
// var oLayout = this.byId("ObjectPageLayout");
// oLayout.scrollToSection(oLayout.getSections()[0].getId());
                    }.bind(this),
                    error: function (error, response) {
                    }.bind(this)
                });

            },
            validateProbation: function () {
                var probation = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/onProbation");
                var oUploadCollection = this.getView().byId("UploadCollection");
                var length = oUploadCollection.getItems().length;
                if (probation) {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    var guaranter = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/FestadvFestivalGuranterpfnum");
                    if (!guaranter) {
                        MessageBox.error(
                            "Please enter Guaranter PF No",
                            {
                                styleClass: bCompact ? "sapUiSizeCompact" : "",
                            });
                    } else {
                        var pernr = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/Pernr");
                        if ((guaranter === pernr) || (Number(guaranter).toString() === pernr)) {
                            var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                            var sMessage = "Please enter a Guanranter other than yourself";
                            MessageBox.error(
                                sMessage,
                                {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                        } else {
                            if (length < 1) {
                                var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                                var sMessage = oResourceBundle.getText("validateAttachment");
                                MessageBox.error(
                                    sMessage,
                                    {
                                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                                    });
                            } else {
                                return true;
                            }
                        }
                    }
                } else {
                    return true;
                }
            },
            onChangeGuaranter: function (oEvent) {
                var probation = oEvent.getSource().getValue();
                var pernr = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/Pernr");
                var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                if ((probation === pernr) || (Number(probation).toString() === pernr)) {
                    var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                    var sMessage = "Please enter a Guanranter other than yourself";
                    MessageBox.error(
                        sMessage,
                        {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });

                }
            },
            onPressSubmit: function (oEvent) {

                if (this.validateClaimAmount() && this.validateFestival() && this.validateProbation()) {
                    var busy = new sap.m.BusyDialog();
                    busy.open();
                    var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "yyyyMMddHHmmss"
                    });
                    this.getView().getModel("FestivalAdvLocalMDL").setProperty("/submitEnable", false);
                    var pernr = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/Pernr");
                    this.RequestId = "ADV" + oDateTimeInstance.format(new Date()) + pernr;
                    var festival = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/Festival");
                    var Deduction = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/Deduction");
                    var claimAmount = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/FestadvClaimamount");
                    var DateOfApplication = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/DateOfApplication");
                    var superDate = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/superDate");
                    var FestadvFestivalGuranterpfnum = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/FestadvFestivalGuranterpfnum");
                    var LWD = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/LWD");
                    var LastMonthSalary = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/LastMonthSalary");
                    var FestadvMonthlyinstallment = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/FestadvMonthlyinstallment");
                    var FestadvEligiableamount = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/FestadvEligiableamount");
                    var MonthYearVal = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/MonthYearVal");
                    var Name = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/Name");
                    var Cadre = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/Cadre");
                    var CadreTxt = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/CadreText");
                    var Zone = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/Zzone");
                    var ZoneTxt = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/ZzoneText");
                    var Branch = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/Branch");
                    var AccNo = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/Accountno");
                    var BranchTxt = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/ZbranchText");
                    var Name = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/Name");
                    var LFAdate = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/FestadvLastfestAvaliableOn");
                    var LFCdate = this.getView().getModel("FestivalAdvLocalMDL").getProperty("/FestadvLastfestivalClosedate");
                    var obj = {
                        "RequestId": this.RequestId,
                        "PfNo": pernr,
                        "Claimamount": claimAmount,
                        "Festival": festival,
                        "DateOfApplication": DateOfApplication,
                        "Lastmonthsalary": LastMonthSalary,
                        "Monthlyinstallment": FestadvMonthlyinstallment,
                        "Guranterpfnum": FestadvFestivalGuranterpfnum,
                        "Eligiableamount": FestadvEligiableamount,
                        "SuperDate": superDate,
                        "LastWorkDay": LWD,
                        "LastfestivalAvaildate": LFAdate,
                        "LastfestivalClosedate": LFCdate,
                        "ClaimDate": MonthYearVal,
                        "ZbranchText": BranchTxt,
                        "ZzoneText": ZoneTxt,
                        "CadreText": CadreTxt,
                        "Cadre": Cadre,
                        "Zzone": Zone,
                        "Branch": Branch,
                        "Accountno": AccNo,
                        "Name": Name,
                        "Deduction": Deduction

                    }
                    var oDataModel = this.getView().getModel("FestAdvModel");
                    this.submitAttachments();
                    oDataModel.create("/FestivalAdvanceSet", obj, {
                        success: function (oData, response) {
                            oDataModel.setUseBatch(true);
                            busy.close();
                            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                            sap.m.MessageBox.success(
                                "Request " + this.RequestId + " has been successfully submitted", {
                                styleClass: bCompact ? "sapUiSizeCompact" : ""
                            });
                            this.refreshData();
                        }.bind(this),
                        error: function (oError) {
                            busy.close();
                            that.getView().getModel("FestivalAdvLocalMDL").setProperty("/submitEnable", true);
                            if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                                sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                            } else {
                                var sMsg = $(oError.responseText).find('message').first().text();
                            }
                            sap.m.MessageBox.error(sMsg);
                        }.bind(this)
                    });
                }
            }

        });
    });