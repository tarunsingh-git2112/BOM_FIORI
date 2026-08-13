sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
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
    function (Controller, Filter, FilterOperator, JSONModel, MessageBox, MessageToast, Dialog, Button, ButtonType, Text, Label, TextArea, MobileLibrary, SimpleForm) {
        "use strict";
        var that, oDialog1, WelfareHeaderLocalMDL, oApprlistModel, sPernr_appr, ApprPFNo;
        return Controller.extend("zwelfareapr.controller.View1", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('RouteView1').attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function () {
                that = this;

                //Header Model
                WelfareHeaderLocalMDL = new JSONModel([]);
                this.getView().setModel(WelfareHeaderLocalMDL, "WelfareHeaderLocalMDL");
                WelfareHeaderLocalMDL.setSizeLimit("10000");

                //Pending List Model
                var sEmptyUC = [];
                oApprlistModel = new JSONModel([]);
                oApprlistModel.setData(sEmptyUC);
                this.getView().setModel(oApprlistModel, "oApprlistModel");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr_appr = fnGetuser.substring(2, 7);

                // sPernr_appr = "25566";
                // sPernr_appr = "15211";
                // sPernr_appr = "16415";
                // sPernr_appr = "30496";
                // sPernr_appr = "20150";
                // sPernr_appr = "25801";
                // sPernr_appr = "23611"; //1st level
                // sPernr_appr = "24301";
                // sPernr_appr = "16605";
                // sPernr_appr = "33343";
                // sPernr_appr = "29184";
                // sPernr_appr = "16893"; //3rd level
                // sPernr_appr = "35704";
                // sPernr_appr = "25646";
                // sPernr_appr = "28397"; //2nd level

                that.getCall();
            },
            getCall: function () {
                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                //Displaying Header details
                oBackEndModel.read("/ApprListheadSet(ApproverPfNo='" + sPernr_appr + "')", {
                    success: (that._fGetWelfareApprHeadSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // var aFilters = [];
                // aFilters.push(new sap.ui.model.Filter("ApproverPfNo", sap.ui.model.FilterOperator.EQ, sPernr_appr));

                // //Pending List
                // oBackEndModel.read("/ApprovalListSet()", {
                //     filters: aFilters,
                //     success: (that._fGetPendingListSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

            },

            //Header
            _fGetWelfareApprHeadSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var url = window.location.href.split('#')[0];
                if ((oData.Status_otp == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status_otp == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status_otp == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    that.OTP();
                } else {
                    var oBackEndModel = that.getOwnerComponent().getModel();
                    sap.ui.core.BusyIndicator.show();
                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("ApproverPfNo", sap.ui.model.FilterOperator.EQ, sPernr_appr));

                    //Pending List
                    oBackEndModel.read("/ApprovalListSet()", {
                        filters: aFilters,
                        success: (that._fGetPendingListSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                    that.getView().getModel("WelfareHeaderLocalMDL").setData(oData);

                    //Removing intial zeros from PF in Header 
                    var HeaderPF1 = that.getView().getModel("WelfareHeaderLocalMDL").getProperty("/ApproverPfNo");
                    var HeaderPF = HeaderPF1.substring(3, 8);
                    that.getView().getModel("WelfareHeaderLocalMDL").setProperty("/ApproverPfNo", HeaderPF);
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
                                                        var oBackEndModel = that.getOwnerComponent().getModel();
                                                        oBackEndModel.setUseBatch(false);
                                                        sap.ui.core.BusyIndicator.show();

                                                        oBackEndModel.read("/OTPSet(Pernr='" + sPernr_appr + "',OTP_val='')", {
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
                            oBackEndModel.read("/OTPSet(Pernr='" + sPernr_appr + "',OTP_val='" + self._sOTP + "')", {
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
            //Pending List
            _fGetPendingListSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oApprlistModel").setData(oData.results);
                that.getView().getModel("oApprlistModel").updateBindings();

                that.getView().getModel("WelfareHeaderLocalMDL").setProperty("/PendingListCount", oData.results.length);
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                // that.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/SubmitEnable", true);
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            //action of pending item
            onPress: function (oEvent) {
                var Obj = oEvent.getSource().getBindingContext("oApprlistModel").getObject(),
                    RequestId = Obj.RequestId,
                    PfNo = Obj.RequestorPfNo,
                    AllowType = Obj.AllowType,
                    ApprPFNo = that.getView().getModel("WelfareHeaderLocalMDL").getProperty("/ApproverPfNo"),
                    oRouter = sap.ui.core.UIComponent.getRouterFor(this);

                if (AllowType.trim() == "College Fees") {
                    oRouter.navTo("collegeFees", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                } else if (AllowType.trim() == "LFC") {
                    oRouter.navTo("lfc", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                } else if (AllowType.trim() == "Reward for wards academic excellence") {
                    oRouter.navTo("academic", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                } else if (AllowType.trim() == "Farewell") {
                    oRouter.navTo("farewell", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                } else if (AllowType.trim() == "CRECHE") {
                    oRouter.navTo("creche", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                } else if (AllowType.trim() == "Annual Medical Welfare Check-up") {
                    oRouter.navTo("annualmedicalcheckup", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                } else if (AllowType.trim() == "Distress Relief On death of an Employee/Retiree") {
                    oRouter.navTo("Distress", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                } else if (AllowType.trim() == "Reimbursement of Hospitalization expenses for Covid-19") {
                    oRouter.navTo("reimcovid19", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                } else if (AllowType.trim() == "Eye Checkup") {
                    oRouter.navTo("eyecheckup", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                } else if (AllowType.trim() == "Advance against Reimbursement of Hospital Expenses") {
                    oRouter.navTo("MedicalExpenses", {
                        RequestId: RequestId,
                        PfNo: PfNo,
                        ApprPFNo: ApprPFNo
                    });
                } else if (AllowType == "Distress Relief") {
                    oRouter.navTo("distressrelief", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                } else if (AllowType.trim() == "Aid to Employees with Disabilities") {
                    oRouter.navTo("disabilities", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                } else if (AllowType.trim() == "Other Yearly") {
                    oRouter.navTo("OtherYearly", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                }

            },

            //Live Search on Table
            onLiveSearchTable: function (oEvent) {
                var bFilter = [];
                var orFilter = [];

                if (oEvent) {
                    var sValue = oEvent.getParameters().newValue.trim();
                } else {
                    var sValue = this.getView().byId("idlivesearch").getValue();
                }

                orFilter.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("RequestorPfNo", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("Name", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("ClaimDate", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("AllowType", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("ClaimType", sap.ui.model.FilterOperator.Contains, sValue));

                bFilter.push(new sap.ui.model.Filter(orFilter, false));

                if (sValue) {

                    this.getView().byId("idApprTable").getBinding("items").filter(bFilter);

                } else {

                    this.getView().byId("idApprTable").getBinding("items").filter([]);
                    this.getView().getModel("oApprlistModel").setData([]);
                    this.getView().getModel("oApprlistModel").refresh();

                    var oBackEndModel = this.getOwnerComponent().getModel();
                    sap.ui.core.BusyIndicator.show();

                    var cfilters = [];
                    cfilters.push(new sap.ui.model.Filter("ApproverPfNo", sap.ui.model.FilterOperator.EQ, sPernr_appr));

                    //Pending List
                    oBackEndModel.read("/ApprovalListSet()", {
                        filters: cfilters,
                        success: (that._fGetPendingListSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                }

            },

            //testing
            onPressSubmit: function () {
                var sReqID = "FEE2022070517113014545",
                    sPfNo = "25801",
                    sClaimType = "COLLEGEFEES",
                    oRouter1 = sap.ui.core.UIComponent.getRouterFor(this);

                if (sClaimType == "COLLEGEFEES") {
                    oRouter1.navTo("collegeFees", {
                        RequestId: sReqID,
                        PfNo: sPfNo
                    });
                }

            }

        });
    });