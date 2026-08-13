
sap.ui.define([
    "zbreqtr/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "zbreqtr/model/formatter",
    "sap/m/UploadCollectionParameter",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/ButtonType",
    "sap/ui/layout/form/SimpleForm"
],
    function (BaseController, JSONModel, MessageToast, MessageBox, formatter, UploadCollectionParameter, Dialog, Label, Text, TextArea, Button, MobileLibrary, ButtonType, SimpleForm) {
        "use strict";

        var that, sPernr, oDialog1;

        return BaseController.extend("zbreqtr.controller.Requesttransfer", {
            formatter: formatter,

            onInit: function () {
                // iOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
                if (isIOS) {
                    var oToolbar = this.byId("otbFooter");
                    if (oToolbar) {
                        oToolbar.removeAllContent();

                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button(this.createId("idSubmit"), {
                                    text: "Submit",
                                    type: "Accept",
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button(this.createId("idCancel"), {
                                    text: "Cancel",
                                    type: "Reject",
                                    visible: true,
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button(this.createId("idReqCancel"), {
                                    text: "Cancel the Request",
                                    type: "Reject",
                                    visible: false,
                                    press: this.onReqCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }

                this.getOwnerComponent().getRouter().getRoute("Requesttransfer").attachPatternMatched(this._onObjectMatched, this);

            },


            _onObjectMatched: function () {
                that = this;
                var oModel = new JSONModel([]);
                this.getView().setModel(oModel, "oReqModel");
                var localModel = new JSONModel([]);
                this.getView().setModel(localModel, "localModel");
                var HCancelModel = new JSONModel([]);
                this.getView().setModel(HCancelModel, "HCancelModel");

                this._fnAPICall("");
                // this._validateUser(); //password fn
            },

            _fnAPICall: function (sParam) {
                var sKey;

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "15440"; //Officer
                // sPernr = "12070"; //Awardstaff
                // sPernr = "25801"; //Awardstaff
                // sPernr = "32747"; //Awardstaff
                // sPernr = "25801"; //Awardstaff
                // sPernr = "14295"; //Awardstaff

                if (sParam !== "") {
                    sPernr = sParam;
                }

                sKey = this.getOwnerComponent().getModel().createKey("/HEADERSet", {
                    "RequestId": "",
                    "Pernr": sPernr,
                    "NewBranch": "",
                    "AdmReq": ""
                });
                this.getView().setBusy(true);
                this.getOwnerComponent().getModel().read(sKey, {
                    urlParameters: {
                        "$expand": "ClaimHistorySet"
                    },

                    success: function (oData) {
                        var url = window.location.href.split("#")[0];
                        if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) ||
                            ((oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in"))) ||
                            ((oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.in")))) {
                            that.OTP();
                        } else {
                            this.getView().setBusy(false);
                            if (oData.Error.length > 0) {
                                MessageBox.error(oData.Error);
                            }

                            oData.ClaimHistorySet.results = oData.ClaimHistorySet.results.filter(function (row) {
                                if (row.RequestId.includes("RT") === true) {
                                    return row;
                                }
                            });

                            this.getView().getModel("oReqModel").setProperty("/", oData);
                            this.getView().getModel("oReqModel").refresh(true);
                            this.onSelectApptype();
                        }
                    }.bind(this),
                    error: function (error) {
                        this.getView().setBusy(false);
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value;
                            }
                        }
                        MessageBox.error(oMes);
                    }.bind(this)
                });
            },

            // Navigate to Home Page
            onNavToHomePage: function () {
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                oCrossAppNavigator.isIntentSupported(["Shell-home"])
                    .done(function () { })
                    .fail(function () { });
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        shellHash: "#Shell-home"
                    }
                }));

                var url = window.location.href.split("#")[0] + hash;
                sap.m.URLHelper.redirect(url);
            },

            OTP: function () {
                var self = this;
                var oDialog = new Dialog({
                    title: "",
                    type: "Message",
                    content: [
                        new Text({
                            text: "Validate Captcha and OTP",
                            labelFor: "sOTP"
                        })
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Yes,
                        text: "OK",
                        press: function () {
                            oDialog.destroy();
                            that._fOTPSuccess();
                        }
                    }),
                    endButton: new Button({
                        text: "Back",
                        press: function () {
                            that.onNavToHomePage();
                            oDialog.destroy();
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

                oDialog1 = new Dialog({
                    title: "Validate your Captcha and OTP",
                    contentWidth: "70%",
                    contentHeight: "70%",
                    content: [
                        new SimpleForm({
                            title: "Validate your Captcha",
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
                                    id: "generatecaptcha"
                                }),
                                new Button({
                                    text: "Refresh",
                                    width: "80%",
                                    id: "idRefresh",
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
                                new TextArea("captchacheck", {
                                    editable: true,
                                    placeholder: "Enter Captcha",
                                    liveChange: function () {
                                        $("#captchacheck").on("paste", function (e) {
                                            e.preventDefault();
                                        });
                                    }
                                }),
                                new Button({
                                    text: "Check",
                                    width: "80%",
                                    id: "idCheck",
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
                                                            success: function () {
                                                                sap.ui.core.BusyIndicator.hide();
                                                                sap.ui.getCore().byId("idEotp").setVisible(true);
                                                                sap.ui.getCore().byId("sOTP").setVisible(true);
                                                                sap.ui.getCore().byId("idValidate").setVisible(true);
                                                            }.bind(this),
                                                            error: (that._fBackEndInvocationError2)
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
                                    text: "Enter Your OTP",
                                    labelFor: "otp",
                                    id: "idEotp",
                                    visible: false
                                }),
                                new TextArea("sOTP", {
                                    width: "100%",
                                    placeholder: "Enter OTP",
                                    maxLength: 6,
                                    showExceededText: true,
                                    visible: false
                                })
                            ]
                        })
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Validate,
                        text: "Validate",
                        id: "idValidate",
                        visible: false,
                        press: function () {
                            self._sOTP = sap.ui.getCore().byId("sOTP").getValue();
                            if (self._sOTP == "") {
                                sap.m.MessageBox.error("Please the OTP");
                                return;
                            }
                            var regex = /^([0-9]+\.?[0-9]*|\.[0-9]+)$/;
                            var sVal = self._sOTP;
                            if (regex.test(sVal)) {
                                // OK
                            } else {
                                sap.m.MessageBox.warning("Incorrect OTP", {
                                    title: "Information",
                                    actions: [MessageBox.Action.OK],
                                    emphasizedAction: sap.m.MessageBox.Action.OK,
                                    onClose: function (oAction) {
                                        if (oAction === "OK") {
                                            var url = window.location.href.split("#")[0];
                                            if ((url.includes("testbomhrms.bankofmaharashtra.in"))) {
                                                window.location.href = "https://testbomhrms.bankofmaharashtra.in/sap/public/bc/icf/logoff?sap-client=220";
                                            }
                                            if ((url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                                                window.location.href = "https://bomstaffhrms.bankofmaharashtra.in/sap/public/bc/icf/logoff?sap-client=420";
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
                                error: (that._fBackEndInvocationError2)
                            });
                            oDialog1.destroy();
                        }
                    }),

                    endButton: new Button({
                        text: "Cancel",
                        press: function () {
                            that.onNavToHomePage();
                            oDialog1.destroy();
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
                    that._fnAPICall("");
                }
                else {
                    sap.m.MessageBox.error("Incorrect OTP", {
                        title: "Error",
                        actions: [sap.m.MessageBox.Action.OK],
                        EmphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                var url = window.location.href.split("#")[0];
                                if ((url.includes("testbomhrms.bankofmaharashtra.in"))) {
                                    window.location.href = "https://testbomhrms.bankofmaharashtra.in/sap/public/bc/icf/logoff?sap-client=220";
                                }
                                if ((url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                                    window.location.href = "https://bomstaffhrms.bankofmaharashtra.in/sap/public/bc/icf/logoff?sap-client=420";
                                }
                            }
                        }
                    });
                }
            },

            CaptchaCopy: function () {
                $("#captchacheck").on("paste", function (e) {
                    e.preventDefault();
                });
            },

            _fBackEndInvocationError2: function (oData) {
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

            _fnDisplayOtherPernr: function (otherUser) {
                this._fnAPICall(otherUser);
            },

            onPressSelfUser: function () {
                this.getView().byId("idReasonD").setValue("");
                this._fnAPICall("");
            },

            // New change 04.04.2023 dropdown
            onSelectApptype: function () {
                if (this.getView().byId("idAptype").getSelectedKey() === "Modified") {
                    this.getView().byId("idAtreqid").setVisible(true);
                }
                else {
                    this.getView().byId("idAtreqid").setVisible(false);
                }
            },

            // Attachments
            onBeforeUploadStarts: function (oEvent) {
                var oModel = this.getView().getModel("oReqModel");
                var sPernrLocal = oModel.getProperty("/Pernr");
                var sCSRFToken = this.getOwnerComponent().getModel().getSecurityToken();
                var oFileName = oEvent.getParameter("fileName");
                var oCustomHeaderToken = new UploadCollectionParameter({
                    name: "X-CSRF-Token",
                    value: sCSRFToken
                });
                var oCustomHeaderString = new UploadCollectionParameter({
                    name: "slug",
                    value: sPernrLocal + "|" + this.getView().getModel("localModel").getProperty("/RequestId") + "|" + oFileName
                });
                oEvent.getParameters().addHeaderParameter(oCustomHeaderString);
                oEvent.getParameters().addHeaderParameter(oCustomHeaderToken);
            },

            _uploadAttachments: function (sReqID, sPernr) {
                var thatLocal = this,
                    oFlag = 0,
                    sID = this.getView().byId("UploadCollection");

                this.getView().setBusy(true);
                sID.attachUploadComplete(function (data) {
                    oFlag++;
                    thatLocal.getView().setBusy(false);
                    if (oFlag === 1) {
                        if (data.mParameters.files[0].status >= 400) {
                            MessageBox.success("Request: " + sReqID + " submitted and sent for approval");
                        } else {
                            MessageBox.success("Request: " + sReqID + " submitted and sent for approval");
                        }
                        thatLocal._fnAPICall(sPernr);
                        thatLocal.getView().byId("UploadCollection").removeAllItems();
                        thatLocal.getView().byId("idReasonD").setValue("");
                    }
                });
                sID.upload();
            },

            // F4 for Zone and Branch
            onValueHelpReqZB: function (oEvent, sKey) {
                var oField, oZone, oBranch, sTitle,
                    oModel = this.getView().getModel("oReqModel");
                this.F4Key = sKey;
                this.getView().getModel("localModel").setProperty("/okey", sKey);
                var oIdzb = oEvent.getSource().getId().split("-")[8];
                this.getView().getModel("localModel").setProperty("/oId", oIdzb);
                if (this.F4Key === "Z") {
                    oField = "Z";
                    oBranch = "";
                    oZone = "";
                    sTitle = "Employee Zone";
                } else if (this.F4Key === "B") {
                    oField = "B";
                    oZone = "";
                    oBranch = "";
                    sTitle = "Employee Branch";
                }
                else if (this.F4Key === "R") {
                    oField = "R";
                    oZone = "";
                    oBranch = "";
                    sTitle = "Reason";
                }
                else if (this.F4Key === "C") {
                    oField = "C";
                    oZone = "";
                    oBranch = "";
                    sTitle = "Cluster";
                }
                else {
                    oField = "";
                }

                this._oValueHelpDialogF4Help = sap.ui.xmlfragment("EmpZoneBranchFrag",
                    "zbreqtr.Fragment.EmployeeF4Help",
                    this
                );

                this.getView().addDependent(this._oValueHelpDialogF4Help);
                var oUrlParams = {
                    "Field": oField,
                    "Search": "",
                    "Zone": oZone,
                    "Flag": "",
                    "Branch": oBranch,
                    "AppType": ""
                };

                var oBackModel = this.getOwnerComponent().getModel();
                sap.ui.core.Fragment.byId("EmpZoneBranchFrag", "F4DialogID").setBusy(true);
                oBackModel.callFunction("/Valuehelp", {
                    method: "GET",
                    urlParameters: oUrlParams,
                    success: function (oData) {
                        sap.ui.core.Fragment.byId("EmpZoneBranchFrag", "F4DialogID").setBusy(false);
                        var oGModel = new JSONModel();
                        if (oData.results.length > 0) {
                            oGModel.setSizeLimit(oData.results.length);
                            oGModel.setProperty("/", oData.results);
                        }
                        this.getView().setModel(oGModel, "GlobalF4HelpModel");
                        sap.ui.core.Fragment.byId("EmpZoneBranchFrag", "F4DialogID").setTitle(sTitle);
                        sap.ui.core.Fragment.byId("EmpZoneBranchFrag", "idF4Search").setValue("");
                        this._oValueHelpDialogF4Help.open();
                    }.bind(this),
                    error: function () {
                        sap.ui.core.Fragment.byId("EmpZoneBranchFrag", "F4DialogID").setBusy(false);
                    }.bind(this)
                });
                sap.ui.core.Fragment.byId("EmpZoneBranchFrag", "F4DialogID").setTitle(sTitle);
                this._oValueHelpDialogF4Help.open();
            },

            onZoneSearch: function (oEvent) {
                var sValue = oEvent.mParameters.query;
                var oField, oSearch;
                if (this.F4Key === "Z") {
                    oField = "Z";
                    oSearch = sValue;
                } else if (this.F4Key === "B") {
                    oField = "B";
                    oSearch = sValue;
                }
                else if (this.F4Key === "R") {
                    oField = "R";
                    oSearch = sValue;
                }
                else if (this.F4Key === "C") {
                    oField = "C";
                    oSearch = sValue;
                }
                else {
                    oField = "";
                    oSearch = "";
                }
                var oUrlParams = {
                    "Field": oField,
                    "Search": oSearch,
                    "Zone": "",
                    "Flag": "",
                    "Branch": "",
                    "AppType": ""
                };
                var oBackModel = this.getOwnerComponent().getModel();
                this.getView().setBusy(true);
                oBackModel.callFunction("/Valuehelp", {
                    method: "GET",
                    urlParameters: oUrlParams,
                    success: function (oData) {
                        this.getView().setBusy(false);
                        var oGModel = new JSONModel();
                        if (oData.results.length > 0) {
                            oGModel.setSizeLimit(oData.results.length);
                            oGModel.setProperty("/", oData.results);
                        }
                        this.getView().setModel(oGModel, "GlobalF4HelpModel");
                    }.bind(this),
                    error: function () {
                        this.getView().setBusy(false);
                    }.bind(this)
                });
            },

            onPressConfirmF4: function (oEvt) {
                var sObj = oEvt.getSource().getBindingContext("GlobalF4HelpModel").getObject(),
                    oModel = this.getView().getModel("oReqModel"),
                    oLModel = this.getView().getModel("localModel");
                this.oIdInput = oLModel.getProperty("/oId");
                switch (this.F4Key) {
                    case "C":
                        oModel.setProperty("/ZoneCluster", sObj.TEXT);
                        break;
                    case "R":
                        oModel.setProperty("/Reason", sObj.TEXT);
                        break;
                    case "Z":
                        switch (this.oIdInput) {
                            case "idZone1":
                                oModel.setProperty("/Zzone1", sObj.CODE);
                                oModel.setProperty("/ZoneText1", sObj.TEXT);
                                oModel.setProperty("/ZTEXT1", sObj.ZTEXT);
                                break;
                            case "idZone2":
                                oModel.setProperty("/Zzone2", sObj.CODE);
                                oModel.setProperty("/ZoneText2", sObj.TEXT);
                                oModel.setProperty("/ZTEXT2", sObj.ZTEXT);
                                break;
                            case "idZone3":
                                oModel.setProperty("/Zzone3", sObj.CODE);
                                oModel.setProperty("/ZoneText3", sObj.TEXT);
                                oModel.setProperty("/ZTEXT3", sObj.ZTEXT);
                                break;
                        }
                        break;
                    case "B":
                        switch (this.oIdInput) {
                            case "idBranch1":
                                oModel.setProperty("/Zbranch1", sObj.CODE);
                                oModel.setProperty("/BranchText1", sObj.TEXT);
                                oModel.setProperty("/CityAgglom1", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText1", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone1", sObj.ZCODE);
                                oModel.setProperty("/ZoneText1", sObj.ZTEXT);
                                break;
                            case "idBranch2":
                                oModel.setProperty("/Zbranch2", sObj.CODE);
                                oModel.setProperty("/BranchText2", sObj.TEXT);
                                oModel.setProperty("/CityAgglom2", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText2", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone2", sObj.ZCODE);
                                oModel.setProperty("/ZoneText2", sObj.ZTEXT);
                                break;
                            case "idBranch3":
                                oModel.setProperty("/Zbranch3", sObj.CODE);
                                oModel.setProperty("/BranchText3", sObj.TEXT);
                                oModel.setProperty("/CityAgglom3", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText3", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone3", sObj.ZCODE);
                                oModel.setProperty("/ZoneText3", sObj.ZTEXT);
                                break;
                            case "idBranch4":
                                oModel.setProperty("/Zbranch4", sObj.CODE);
                                oModel.setProperty("/BranchText4", sObj.TEXT);
                                oModel.setProperty("/CityAgglom4", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText4", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone4", sObj.ZCODE);
                                oModel.setProperty("/ZoneText4", sObj.ZTEXT);
                                break;
                            case "idBranch5":
                                oModel.setProperty("/Zbranch5", sObj.CODE);
                                oModel.setProperty("/BranchText5", sObj.TEXT);
                                oModel.setProperty("/CityAgglom5", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText5", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone5", sObj.ZCODE);
                                oModel.setProperty("/ZoneText5", sObj.ZTEXT);
                                break;
                            case "idBranch6":
                                oModel.setProperty("/Zbranch6", sObj.CODE);
                                oModel.setProperty("/BranchText6", sObj.TEXT);
                                oModel.setProperty("/CityAgglom6", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText6", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone6", sObj.ZCODE);
                                oModel.setProperty("/ZoneText6", sObj.ZTEXT);
                                break;
                            case "idBranch7":
                                oModel.setProperty("/Zbranch7", sObj.CODE);
                                oModel.setProperty("/BranchText7", sObj.TEXT);
                                oModel.setProperty("/CityAgglom7", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText7", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone7", sObj.ZCODE);
                                oModel.setProperty("/ZoneText7", sObj.ZTEXT);
                                break;
                            case "idBranch8":
                                oModel.setProperty("/Zbranch8", sObj.CODE);
                                oModel.setProperty("/BranchText8", sObj.TEXT);
                                oModel.setProperty("/CityAgglom8", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText8", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone8", sObj.ZCODE);
                                oModel.setProperty("/ZoneText8", sObj.ZTEXT);
                                break;
                            case "idBranch9":
                                oModel.setProperty("/Zbranch9", sObj.CODE);
                                oModel.setProperty("/BranchText9", sObj.TEXT);
                                oModel.setProperty("/CityAgglom9", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText9", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone9", sObj.ZCODE);
                                oModel.setProperty("/ZoneText9", sObj.ZTEXT);
                                break;
                            case "idBranch10":
                                oModel.setProperty("/Zbranch10", sObj.CODE);
                                oModel.setProperty("/BranchText10", sObj.TEXT);
                                oModel.setProperty("/CityAgglom10", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText10", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone10", sObj.ZCODE);
                                oModel.setProperty("/ZoneText10", sObj.ZTEXT);
                                break;
                        }
                        break;
                }
                oModel.refresh(true);
                if (oModel.oData.Reason == "Retention due to Family way") {
                    this.getView().byId("idZone1").setEditable(false);
                    this.getView().byId("idZone2").setEditable(false);
                    this.getView().byId("idZone3").setEditable(false);
                } else {
                    this.getView().byId("idZone1").setEditable(true);
                    this.getView().byId("idZone2").setEditable(true);
                    this.getView().byId("idZone3").setEditable(true);
                }
                this.fnOnF4Cancel();
            },

            fnOnF4Cancel: function () {
                this.F4Key = "";
                this._oValueHelpDialogF4Help.destroy();
            },

            _fnValidateError: function () {
                var oMes = "", oBranchFlag = false, oZoneFlag = false,
                    oModel = this.getView().getModel("oReqModel"),
                    oIdB1 = oModel.getProperty("/Zbranch1"),
                    oIdB2 = oModel.getProperty("/Zbranch2"),
                    oIdB3 = oModel.getProperty("/Zbranch3"),
                    oIdB4 = oModel.getProperty("/Zbranch4"),
                    oIdB5 = oModel.getProperty("/Zbranch5"),
                    oIdB6 = oModel.getProperty("/Zbranch6"),
                    oIdB7 = oModel.getProperty("/Zbranch7"),
                    oIdB8 = oModel.getProperty("/Zbranch8"),
                    oIdB9 = oModel.getProperty("/Zbranch9"),
                    oIdB10 = oModel.getProperty("/Zbranch10"),
                    oPersk = oModel.getProperty("/Persk"),
                    oArrayBId = [oIdB1, oIdB2, oIdB3, oIdB4, oIdB5, oIdB6, oIdB7, oIdB8, oIdB9, oIdB10],
                    oIdZ1 = oModel.getProperty("/Zzone1"),
                    oIdZ2 = oModel.getProperty("/Zzone2"),
                    oIdZ3 = oModel.getProperty("/Zzone3"),
                    oArrayZId = [oIdZ1, oIdZ3, oIdZ2],
                    oThrowError = false,
                    throwError = false,
                    oThrowErr = false,
                    oReasonD = this.getView().byId("idReasonD").getValue(),
                    oCluster = this.getView().byId("idCluster").getValue(),
                    oReason = this.getView().byId("idReason").getValue();

                if (oPersk === "SU" || oPersk === "SP" || oPersk === "CL" || oPersk === "PT") {
                    oArrayBId.forEach(function (ele, index) {
                        if (ele.length > 0) {
                            oBranchFlag = true;
                            var lastIndex = oArrayBId.lastIndexOf(ele);
                            if (lastIndex !== index) {
                                throwError = true;
                                return throwError;
                            }
                        }
                    });
                    if (throwError === true) {
                        oMes = oMes + "can't select the same branch again\n";
                    }

                    if (!oBranchFlag) {
                        oMes = oMes + "Please select atleast one Branch to submit\n";
                    }
                } else if (oPersk === "G1" || oPersk === "G2" || oPersk === "G3") {
                    oArrayZId.forEach(function (ele, index) {
                        if (ele.length > 0) {
                            oZoneFlag = true;
                            var lastIndex = oArrayZId.lastIndexOf(ele);
                            if (lastIndex !== index) {
                                oThrowError = true;
                                return oThrowError;
                            }
                        }
                    });
                    if (oThrowError === true) {
                        oMes = oMes + "can't select the same Zone again\n";
                    }
                    if (oModel.oData.Reason == "Retention due to Family way") {
                        oZoneFlag = true;
                    } else {
                        if (!oZoneFlag) {
                            oMes = oMes + "Please select atleast one Zone to submit\n";
                        }
                    }
                } else if (oPersk === "G4" || oPersk === "G5") {
                    if (oCluster === "") {
                        oMes = oMes + "Please Select Cluster Zone\n";
                    }
                }

                if (oReason === "") {
                    oMes = oMes + "Reason can't be Empty\n";
                }

                // new Changes
                var oldZone = this.getView().getModel("oReqModel").getProperty("/Zzone");
                var oldBranch = this.getView().getModel("oReqModel").getProperty("/Zbranch");
                var oldZoneText = this.getView().getModel("oReqModel").getProperty("/ZoneText");
                var oldBranchText = this.getView().getModel("oReqModel").getProperty("/BranchText");

                if (oPersk === "G1" || oPersk === "G2" || oPersk === "G3") {
                    oArrayZId.forEach(function (ele) {
                        if (ele.length > 0) {
                            if (ele == oldZone) {
                                oThrowErr = true;
                                return oThrowErr;
                            }
                        }
                    });
                    if (oThrowErr === true) {
                        oMes = oMes + "can't select the Current Posting Zone i.e " + oldZoneText + "(" + oldZone + ")\n";
                    }
                } else if (oPersk === "SU" || oPersk === "SP" || oPersk === "CL" || oPersk === "PT") {
                    oArrayBId.forEach(function (ele) {
                        if (ele.length > 0) {
                            if (ele == oldBranch) {
                                oThrowErr = true;
                                return oThrowErr;
                            }
                        }
                    });
                    if (oThrowErr === true) {
                        oMes = oMes + "can't select the Current Posting Branch i.e " + oldBranchText + "(" + oldBranch + ")\n";
                    }
                }
                return oMes;
            },

            onAttachmentPress: function (oEvt) {
                var oFlag = false,
                    sUploadedFileName = oEvt.getParameter("files");
                setTimeout(function () {
                    var oUploadCollection = this.byId("UploadCollection");
                    var oLength = sUploadedFileName.length;
                    if (oUploadCollection.getItems().length > 1) {
                        var uniqueFileNames = [];
                        oUploadCollection.getItems().forEach(function (ele, index) {
                            if (uniqueFileNames.includes(ele.getFileName())) {
                                oFlag = true;
                                oUploadCollection.removeItem(oUploadCollection.getItems()[index]);
                            } else {
                                uniqueFileNames.push(ele.getFileName());
                            }
                        });
                    }
                    if (oFlag) {
                        MessageBox.error("Same file names are not allowed to upload");
                    }
                }.bind(this));
            },

            onFilenameLengthExceed: function () {
                MessageBox.error("Length of File Name is Too Long");
            },

            onPressSubmit: function () {
                var thatLocal = this;
                var oValid = this._fnValidateError();
                if (oValid !== "") {
                    MessageBox.error(oValid);
                    return false;
                }
                var oUpload = this.getView().byId("UploadCollection");
                var oModel = this.getView().getModel("oReqModel");
                delete oModel.oData.ZTEXT1;
                delete oModel.oData.ZTEXT2;
                delete oModel.oData.ZTEXT3;

                var oPayload = oModel.getProperty("/");
                if (oPayload.Reason == "Retention due to Family way") {
                    var oUploadCollection = this.getView().byId("UploadCollection"),
                        AttLength = oUploadCollection.getItems().length;
                    if (AttLength == 0) {
                        var msg = "Attachment is mandatory";
                        MessageBox.warning(msg, {
                            title: "Information"
                        });
                        return;
                    }
                }

                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss"
                });

                var oDatTime = oFormatDate.format(oDatTime1);
                var sprnr = formatter.removeLeadingZeros(oModel.getProperty("/Pernr"));
                var sReqId = "RTO" + oDatTime + sprnr;
                var sPernrLocal = JSON.parse(JSON.stringify(oModel.getProperty("/Pernr")));
                // Reference of ReqId in Model for Attachment
                this.getView().getModel("localModel").setProperty("/RequestId", sReqId);
                oPayload.ClaimHistorySet = [];
                oPayload.ReasonText = this.getView().byId("idReasonD").getValue();
                oPayload.RequestId = sReqId;
                oPayload.InputFlag = "H";
                oPayload.Pernr = sPernrLocal;

                thatLocal.getView().setBusy(true);
                this.getOwnerComponent().getModel().create("/HEADERSet", oPayload, {
                    success: function (oData) {
                        thatLocal.getView().setBusy(false);
                        if (oData.Error.length > 0) {
                            MessageBox.error(oData.Error);
                            return false;
                        }
                        if (oUpload.getItems().length > 0) {
                            MessageToast.show("Uploading Attachment");
                            thatLocal._uploadAttachments(sReqId, sPernrLocal);
                        } else {
                            MessageBox.success("Request: " + sReqId + " submitted and sent for approval ");
                            thatLocal.getView().byId("idReasonD").setValue("");
                            thatLocal.getView().byId("UploadCollection").removeAllItems();
                            thatLocal._fnAPICall(sPernrLocal);
                        }
                    },
                    error: function (oError) {
                        thatLocal.getView().setBusy(false);
                        var oMes = "Something went wrong while submiting the Data,Please try again";
                        if (!!oError.response) {
                            if (!!oError.response.body) {
                                oMes = JSON.parse(oError.response.body).error.message.value;
                            }
                        }
                        if (!!oError.responseText) {
                            oMes = JSON.parse(oError.responseText).error.message.value;
                        }
                        MessageBox.error(oMes);
                    }
                });
            },

            onPressCancel: function () {
                jQuery.sap.log.info("[Requesttransfer] onPressCancel triggered");
                var thatLocal = this;
                MessageBox.confirm("Do you want cancel", {
                    actions: ["OK", "CANCEL"],
                    emphasizedAction: "OK",
                    onClose: function (sAction) {
                        if (sAction === "OK") {
                            thatLocal.getView().byId("idReasonD").setValue("");
                            thatLocal.getView().byId("UploadCollection").removeAllItems();
                            thatLocal._fnAPICall("");
                        }
                    }
                });
            },

            onSearchTable: function (oEvent) {
                var aFilter = [];
                var orFilter = [];
                var sValue = oEvent.getParameters().newValue.trim();
                orFilter.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("CreateDate", sap.ui.model.FilterOperator.Contains, sValue));
                aFilter.push(new sap.ui.model.Filter(orFilter, false));
                this.getView().byId("idHistoryTable").getBinding("rows").filter(aFilter);
            },

            onPress: function (oEvent) {
                var oSelectedItem = oEvent.getSource().getBindingContext("oReqModel").getObject();
                this.getView().byId("idReqCancel").setVisible(true);
                this.getView().getModel("HCancelModel").setProperty("/", oSelectedItem);
            },

            // Added logic for button visbility_Adii (19.01.2026)
            onChangeSection: function (oEvent) {
                var oOPL = oEvent.getSource();
                var vSelected = (oEvent.getParameter && (oEvent.getParameter("section") || oEvent.getParameter("selectedSection"))) ||
                    (oOPL.getSelectedSection && oOPL.getSelectedSection());

                var sSelectedId = (typeof vSelected === "string") ? vSelected : (vSelected && vSelected.getId && vSelected.getId());
                var bIsHistory = !!(sSelectedId && sSelectedId.indexOf("ObjectPageSectionId1") !== -1);

                var oFooter = this.byId("otbFooter");
                if (oFooter) {
                    oFooter.setVisible(true);
                }
                var oBtnCancel = this.byId("idCancel");
                var oBtnSubmit = this.byId("idSubmit");
                var oBtnReqCancel = this.byId("idReqCancel");

                if (bIsHistory) {

                    oBtnReqCancel && oBtnReqCancel.setVisible(true).setEnabled(true);
                    oBtnSubmit && oBtnSubmit.setVisible(false).setEnabled(false);
                    oBtnCancel && oBtnCancel.setVisible(false).setEnabled(false);
                    var oHistTable = this.byId("idHistoryTable");
                    if (oHistTable) {
                        var oBinding = oHistTable.getBinding("rows") || oHistTable.getBinding("items");
                        if (oBinding) {
                            oBinding.filter([]);
                            oBinding.refresh(true);
                        }
                    }
                    var sPer = (typeof sPernr !== "undefined" && sPernr) ? sPernr :
                        (this.getView().getModel("oReqModel").getProperty("/Pernr") || "");
                    this._fnAPICall(sPer);

                } else {
                    oBtnReqCancel && oBtnReqCancel.setVisible(false).setEnabled(false);
                    oBtnSubmit && oBtnSubmit.setVisible(true).setEnabled(true);
                    oBtnCancel && oBtnCancel.setVisible(true).setEnabled(true);
                    // this.getView().byId("idCancel").setVisible(true);
                    // this.getView().byId("idSubmit").setVisible(true);
                    // this.getView().byId("idReqCancel").setVisible(false);
                    var oRows = this.getView().byId("idHistoryTable") && this.getView().byId("idHistoryTable").getRows ? this.getView().byId("idHistoryTable").getRows() : [];
                    if (oRows.length > 0) {
                        oRows.forEach(function (ele) {
                            if (ele.getCells && ele.getCells()[0] && ele.getCells()[0].setSelected) {
                                ele.getCells()[0].setSelected(false);
                            }
                        });
                    }
                }
            },

            onReqCancel: function () {
                var thatLocal = this, oTableObj;
                var oRows = this.getView().byId("idHistoryTable").getRows();
                if (oRows.length > 0) {
                    oRows.forEach(function (ele) {
                        ele.getCells()[0].setSelected(false);
                    });
                }
                this.getView().byId("idReqCancel").setVisible(false);
                var oModel = this.getView().getModel("HCancelModel");
                var oPayload = oModel.getProperty("/");
                oPayload.RequestStatus = "C";
                var sPernrLocal = oPayload.Pernr;
                sap.ui.core.BusyIndicator.show();
                thatLocal.getOwnerComponent().getModel().create("/ClaimHistorySet", oPayload, {
                    success: function () {
                        sap.ui.core.BusyIndicator.hide();
                        sap.m.MessageBox.success(
                            "Request Cancelled", {
                            title: "Success",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    thatLocal._fnAPICall(sPernrLocal);
                                }
                            }
                        });
                    },
                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
                        var oMes = "Something went wrong while submiting the Data,Please try again";
                        if (!!oError.response) {
                            if (!!oError.response.body) {
                                oMes = JSON.parse(oError.response.body).error.message.value;
                            }
                        }
                        if (!!oError.responseText) {
                            oMes = JSON.parse(oError.responseText).error.message.value;
                        }
                        MessageBox.error(oMes);
                    }
                });
            },

            onPressHis: function (oEvent) {
                var Obj = oEvent.getSource().getBindingContext("oReqModel").getObject();
                var RequestId = Obj.RequestId;
                var PfNo = Obj.RequestorPfNo;
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Historydetails", {
                    RequestId: RequestId
                });
            }
        });
    });
