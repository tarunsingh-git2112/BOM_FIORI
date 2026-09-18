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
    "sap/ui/core/routing/History",
    'sap/m/ButtonType',
    "sap/m/TextArea",
    'sap/ui/layout/form/SimpleForm',
    "sap/m/UploadCollectionParameter",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageBox, Dialog, Label, Text, Input, Button, MobileLibrary, History, ButtonType, TextArea, SimpleForm, UploadCollectionParameter) {
        "use strict";
        var that, oDialog1, CurtainReimLocalMDL, oGlobalModel, OtherPfNo, mnameflag, Pfno;
        return Controller.extend("zbreimbursement7in1.controller.CurtainReim", {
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
                                    text: "{i18n>Submit}",
                                    type: "Emphasized",
                                    visible: true,
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                                    class: "sapUiSizeCozy"
                                }),
                                new sap.m.Button({
                                    text: "{i18n>Cancel}",
                                    type: "Reject",
                                    visible: true,
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                                    class: "sapUiSizeCozy"
                                })
                            ]
                        });

                        oToolbar.addContentRight(oHBox);
                    }
                }

                this.getOwnerComponent().getRouter().getRoute("curtainReim").attachPatternMatched(this._onObjectMatched, this);
                that = this;
                CurtainReimLocalMDL = new JSONModel([]);
                this.getView().setModel(CurtainReimLocalMDL, "CurtainReimLocalMDL");
                CurtainReimLocalMDL.setSizeLimit("10000");

                // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("CurtainReimLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("CurtainReimLocalMDL").setProperty("/exitFullScreen", false);

                var oCurremModel = new sap.ui.model.json.JSONModel();
                oCurremModel.setData([{
                    "mname": "",
                    "mgstin": "",
                    "Billno": "",
                    "Billamount": "",
                    "sgst": "",
                    "cgst": "",
                    "igst": ""

                }]);
                this.getView().setModel(oCurremModel, "oCurremModel");

                var oHistoryModel = new sap.ui.model.json.JSONModel();
                oHistoryModel.setData([]);
                this.getView().setModel(oHistoryModel, "oHistoryModel");

                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");


                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd.MM.yyyy"
                });
                var CurrectDate = oDateTimeInstance.format(new Date());
                var DateValue = oDateTimeInstance.format(new Date()) - 90;
                var priorDate = new Date();

            },
            onCurrencychange: function (oEvent) {
                var regex = /^[0-9., ]+$/;
                var oInput = oEvent.getSource();
                var oInputValue = oEvent.getSource().getValue();
                if (regex.test(oInputValue)) {
                    var str = oInputValue.toString().split('.');
                    if (str.length > 1) {
                        if (str[1].length > 2) {
                            var res = str[1].slice(0, 2);
                            var value = Number(oInputValue).toFixed(2);
                            //	var value = str[0] + '.' + res;
                            oInputValue = value;

                        } else {
                            oInputValue = parseFloat(oInputValue).toFixed(2);
                        }
                    }
                    oInput.setValue(oInputValue);
                    this.onAddAmount();
                } else {
                    oInput.setValue("0.00");
                }
            },
            onchangeMname: function (oEvent) {
                mnameflag = false;
                var regex = /^\d*[a-zA-Z][a-zA-Z0-9\d\s]*$/;
                var oInput = oEvent.getSource();
                var oInputValue = oEvent.getSource().getValue();
                if (regex.test(oInputValue)) {
                    oInput.setValueState("None");
                    mnameflag = true;
                } else {
                    oInput.setValueState("Error");
                    mnameflag = false;
                }
            },
            _iTemValidation: function () {
                var itemMessages = "";
                var NEWLINE = "\r\n";
                var items = this.getView().getModel("oCurremModel").getData();
                for (var i in items) {
                    var currItem = items[i];
                    if (currItem.mname === "") {
                        itemMessages = itemMessages + "Item - " + (parseInt(i) + 1) + " -Please Enter Merchant Name" + NEWLINE;
                    }
                    if (!mnameflag && currItem.mname !== "") {
                        itemMessages = itemMessages + "Item - " + (parseInt(i) + 1) + " -Please Enter Valied Merchant Name" + NEWLINE;

                    }
                    if (currItem.Billno === "") {
                        itemMessages = itemMessages + "Item - " + (parseInt(i) + 1) + " - Please Enter Bill No" + NEWLINE;
                    }
                    if (currItem.Billamount === "") {
                        itemMessages = itemMessages + "Item - " + (parseInt(i) + 1) + " - Please Enter Amount" + NEWLINE;
                    }
                    if (currItem.mgstin) {
                        if (currItem.sgst === "" && currItem.igst === "") {
                            itemMessages = itemMessages + "Item - " + (parseInt(i) + 1) + " - Please Enter SGST / IGST" + NEWLINE;
                        }

                    }
                }
                return itemMessages;
            },
            onSanctionchange: function (oEvent) {
                var value = Number(oEvent).toString();
                if (value === "0") {
                    return "";
                } else {
                    return oEvent;
                }
            },
            ondatechange: function (oEvent) {
                if (oEvent.trim() === '-  -') {
                    return "";
                } else {
                    return oEvent;
                }
            },
            onChangeSgst: function (oEvent) {
                var regex = /^[0-9., ]+$/;
                var oInput = oEvent.getSource();
                var oInputValue = oEvent.getSource().getValue();
                var Path = oEvent.getSource().getBindingContext("oCurremModel").getPath();
                var spath = Path.split("/")[1];
                var igst = "0";
                if (regex.test(oInputValue)) {
                    var str = oInputValue.toString().split('.');
                    if (str.length > 1) {
                        if (str[1].length > 2) {
                            var res = str[1].slice(0, 2);
                            var value = Number(oInputValue).toFixed(2);
                            //	var value = str[0] + '.' + res;
                            oInputValue = value;

                        } else {
                            oInputValue = parseFloat(oInputValue).toFixed(2);
                        }
                    }
                    oInput.setValue(oInputValue);
                    this.getView().getModel("oCurremModel").setProperty(Path + "/cgst", oInputValue);
                    this.getView().byId("idClaimeremTable").getItems()[Number(spath)].getCells()[6].setEditable(false);
                    this.getView().getModel("oCurremModel").setProperty(Path + "/igst", igst);
                } else {
                    oInput.setValue("");
                    var value = "";
                    this.getView().getModel("oCurremModel").setProperty(Path + "/cgst", value);
                    this.getView().byId("idClaimeremTable").getItems()[Number(spath)].getCells()[6].setEditable(true);
                    this.getView().getModel("oCurremModel").setProperty(Path + "/igst", "");
                }

                this.onAddAmount();
            },
            onChangeIgst: function (oEvent) {
                var regex = /^[0-9., ]+$/;
                var oInput = oEvent.getSource();
                var oInputValue = oEvent.getSource().getValue();
                var Path = oEvent.getSource().getBindingContext("oCurremModel").getPath();
                var spath = Path.split("/")[1];
                if (regex.test(oInputValue)) {
                    var value = "0.00";
                    var str = oInputValue.toString().split('.');
                    if (str.length > 1) {
                        if (str[1].length > 2) {
                            var res = str[1].slice(0, 2);
                            var svalue = Number(oInputValue).toFixed(2);
                            //	var value = str[0] + '.' + res;
                            oInputValue = svalue;

                        } else {
                            oInputValue = parseFloat(oInputValue).toFixed(2);
                        }
                    }
                    oInput.setValue(oInputValue);
                    this.getView().getModel("oCurremModel").setProperty(Path + "/sgst", value);
                    this.getView().getModel("oCurremModel").setProperty(Path + "/cgst", value);
                    this.getView().byId("idClaimeremTable").getItems()[Number(spath)].getCells()[4].setEditable(false);
                } else {
                    oInput.setValue("");
                    var value = "";
                    this.getView().getModel("oCurremModel").setProperty(Path + "/sgst", value);
                    this.getView().getModel("oCurremModel").setProperty(Path + "/cgst", value);
                    this.getView().byId("idClaimeremTable").getItems()[Number(spath)].getCells()[4].setEditable(true);
                }
                this.onAddAmount();
            },
            OnaddItem: function () {
                var Model = this.getView().getModel("oCurremModel").getData();
                Model.push({
                    "mname": "",
                    "mgstin": "",
                    "Billno": "",
                    "Billamount": "",
                    "sgst": "",
                    "cgst": "",
                    "igst": ""

                });
                this.getView().getModel("oCurremModel").setData(Model);
            },
            OndeleteItem: function () {
                var selActData = this.getView().byId("idClaimeremTable").getSelectedItem().getBindingContext("oCurremModel").getPath().split("/")[1];
                var accModel = this.getView().getModel("oCurremModel");
                var accData = accModel.getData();
                accData.splice(selActData, 1);
                this.getView().getModel("oCurremModel").setData(accData);

                this.onAddAmount();

            },
            onAddAmount: function () {
                var selectedValues = this.getView().byId("idClaimeremTable").getItems();
                if (selectedValues.length > 0) {
                    var totalNetValue = 0;
                }
                for (var i = 0; i < selectedValues.length; i++) {
                    var selectedObject = selectedValues[i].getBindingContext("oCurremModel").getObject();
                    if (selectedValues.length === 1) {
                        totalNetValue = parseFloat(totalNetValue) + Number(selectedObject.Billamount.toString().replace(/\,/g, "")) + Number(selectedObject.sgst.toString().replace(/\,/g, "")) + Number(selectedObject.cgst.toString().replace(/\,/g, "")) + Number(selectedObject.igst.toString().replace(/\,/g, ""));
                    } else {
                        totalNetValue = parseFloat(totalNetValue) + Number(selectedObject.Billamount.toString().replace(/\,/g, "")) + Number(selectedObject.sgst.toString().replace(/\,/g, "")) + Number(selectedObject.cgst.toString().replace(/\,/g, "")) + Number(selectedObject.igst.toString().replace(/\,/g, ""));

                    }

                }
                var svalue = parseFloat(totalNetValue).toFixed(2);
                this.getView().byId("idtotinput").setValue(svalue);
            },
            getAttachmentTitleText: function () {
                var aItems = this.getView().byId("UploadCollection").getItems();
                return "Uploaded (" + aItems.length + ")";
            },
            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                // oGlobalModel = this.getView().getModel("oGlobalModel");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("CurtainReimLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("CurtainReimLocalMDL").setProperty("/exitFullScreen", true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("CurtainReimLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("CurtainReimLocalMDL").setProperty("/exitFullScreen", false);

            },

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },
            _onObjectMatched: function () {
                this._loadData();

                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    Pfno = fnGetuser.substring(2, 7);
                }
                else {
                    //var Pfno = "25265";

                    //   var Pfno = "23933";
                    // var Pfno = "25801";
                }
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss"
                });
                var reqKey = oDateTimeInstance.format(new Date());

                this.RequestId = "CUR" + reqKey + Pfno;
                this.getView().byId("idCurrentbillDate").setDateValue(new Date());
                // this.RequestId = this.RequestId + Pfno;
                this.onHistorydata(Pfno);

                var SalAdvCreateLocalMDL = new sap.ui.model.json.JSONModel([]);
                this.getView().setModel(SalAdvCreateLocalMDL, "SalAdvCreateLocalMDL");
                SalAdvCreateLocalMDL.setSizeLimit("10000");
                var date = new Date(); //new Date('2022', '1', '27')
                // this.getView().getModel("SalAdvCreateLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth(), '01'));
                this.getView().getModel("SalAdvCreateLocalMDL").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth(), date.getDate()));
            },
            onHistorydata: function (Pfno) {
                var filters = [];
                filters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, Pfno));
                this.getView().getModel("CurtainModel").read("/CurtainHeadSet", {
                    filters: filters,
                    success: function (oData, response) {
                        this.getView().getModel("oHistoryModel").setData(oData.results);
                    }.bind(this),
                    error: function (error, response) {

                    }.bind(this)

                });
            },
            onAfterRendering: function () {

            },
            _loadData: function () {
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    Pfno = fnGetuser.substring(2, 7);
                }
                else {
                    // var Pfno = "24301";
                    // var Pfno = "25801";
                    // Pfno = "33343";
                }
                var ClaimDate = "";
                var reqid = "";
                OtherPfNo = "";
                this.HeaderArray = [];
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss"
                });
                var reqKey = oDateTimeInstance.format(new Date());

                this.RequestId = "CUR" + reqKey + Pfno;
                this.getView().getModel("CurtainModel").read("/CurtainHeadSet(RequestId='" + reqid + "',PfNo='" + Pfno + "',OtherPfNo='" + OtherPfNo + "',ClaimDate='" + ClaimDate + "')", {
                    success: function (oData, response) {
                        var url = window.location.href.split('#')[0];
                        if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                            that.OTP();
                        }
                        else {
                            this.HeaderArray.push(oData);
                            this.handleChange(undefined, oData.PfNo);
                            this.getView().byId("idEmpApptext").setText("Name :" + oData.Name);
                            this.getView().byId("idEmpApptextsnapped").setText(oData.Name);
                            this.getView().byId("idempAppId").setText(Number(oData.PfNo).toString());
                            this.getView().byId("idBankBranchCode").setText(oData.ZbranchText + " (" + oData.Branch + ")");
                            this.getView().byId("idDesignation").setText(oData.CadreText + " (" + oData.Cadre + ")");
                            this.getView().byId("idZone").setText(oData.ZzoneText + " (" + oData.Zzone + ")");
                            this.getView().byId("idAccount").setText(oData.AccountNo);
                        }
                    }.bind(this),
                    error: function (error, response) {
                        var data = JSON.parse(error.responseText);
                        var Mssg = data.error.message.value;
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            Mssg, {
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
                                                        var oBackEndModel = that.getOwnerComponent().getModel("CurtainModel");
                                                        oBackEndModel.setUseBatch(false);
                                                        sap.ui.core.BusyIndicator.show();

                                                        oBackEndModel.read("/OTPSet(Pernr='" + Pfno + "',OTP_val='')", {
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
                            var oBackEndModel = that.getOwnerComponent().getModel("CurtainModel");
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();
                            oBackEndModel.read("/OTPSet(Pernr='" + Pfno + "',OTP_val='" + self._sOTP + "')", {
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
                    that._loadData();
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
            _onGetDetails: function (oUser) {
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var Pfno = fnGetuser.substring(2, 7);
                }
                else {
                    var Pfno = "25801";
                    var Pfno = "23933";
                }
                var ClaimDate = "";
                var reqid = "";
                this.HeaderArray = [];
                this.getView().getModel("CurtainModel").read("/CurtainHeadSet(RequestId='" + reqid + "',PfNo='" + Pfno + "',OtherPfNo='" + OtherPfNo + "',ClaimDate='" + ClaimDate + "')", {
                    success: function (oData, response) {
                        this.HeaderArray.push(oData);
                        this.getView().byId("idEmpApptext").setText("Name :" + oData.Name);
                        this.getView().byId("idEmpApptextsnapped").setText(oData.Name);
                        this.getView().byId("idempAppId").setText(Number(oData.PfNo).toString());
                        this.getView().byId("idBankBranchCode").setText(oData.ZbranchText + " (" + oData.Branch + ")");
                        this.getView().byId("idDesignation").setText(oData.CadreText + " (" + oData.Cadre + ")");
                        this.getView().byId("idZone").setText(oData.ZzoneText + " (" + oData.Zzone + ")");
                        this.getView().byId("idAccount").setText(oData.AccountNo);
                        this.handleChange(undefined, Pfno);
                    }.bind(this),
                    error: function (error, response) {
                        var data = JSON.parse(error.responseText);
                        var Mssg = data.error.message.value;
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            Mssg, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );

                    }.bind(this)

                });
            },
            onNavigate: function (oEvent) {
                var SelText = oEvent.getParameters().section.getTitle();
                var datevalue = this.getView().byId("idCurrentbillDate").getValue();
                var pfno = this.getView().byId("idempAppId").getText();
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var pfnum = fnGetuser.substring(2, 7);
                }
                else {
                    var pfnum = "25801";
                }
                if (SelText === "Curtain Reimbursement") {
                    this.getView().byId("idBtnSubmit").setVisible(true);
                    this.getView().byId("idBtnCancel").setVisible(true);
                    this.handleChange(undefined, pfnum);
                    if (datevalue) {
                        this.getView().byId("idAttachpanel").setVisible(true);
                        this.getView().byId("idreimbershpanel").setVisible(true);
                        this.getView().byId("idclimeHispanel").setVisible(false);
                        this.getView().byId("idClimeTable").setVisible(false);
                        this.getView().byId("idFormCur").setVisible(true);
                        this.getView().byId("idcheckflex").setVisible(true);
                    } else {
                        this.getView().byId("idreimbershpanel").setVisible(false);
                        this.getView().byId("idclimeHispanel").setVisible(false);
                        this.getView().byId("idClimeTable").setVisible(false);
                        this.getView().byId("idFormCur").setVisible(true);
                    }
                } else {
                    this.getView().byId("idAttachpanel").setVisible(false);
                    this.getView().byId("idcheckflex").setVisible(false);
                    this.getView().byId("idreimbershpanel").setVisible(false);
                    this.getView().byId("idclimeHispanel").setVisible(true);
                    this.getView().byId("idClimeTable").setVisible(true);
                    this.getView().byId("idFormCur").setVisible(false);
                    this.getView().byId("idBtnSubmit").setVisible(false);
                    this.getView().byId("idBtnCancel").setVisible(false);
                    this.onHistorydata(pfno);
                }




            },
            onChange: function (oEvent) {

                var oUploadCollection = oEvent.getSource();
                var oView = this.getView();
                var oModel = oView.getModel("CurtainModel");
                var oModelData = oModel.getData();
                var array = [];
                array.push(oEvent.getParameters().files[0]);
                oModel.refreshSecurityToken();
                // Header Token
                var oCustomerHeaderToken = new UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: oModel.getSecurityToken()
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                var pernr = this.getView().byId("idempAppId").getText();
                var token = oCustomerHeaderToken.getProperty("value");
                var reqKey = this.RequestId;
                array[0].pernr = pernr;
                array[0].ReqId = reqKey;
                array[0].CreateDate = array[0].lastModifiedDate;
                array[0].FileName = array[0].name;
                array[0].Size = array[0].size;
                array[0].MimeType = array[0].type;
                array[0].CreateTime = reqKey;
                array[0].AppName = array[0].name;
                array[0].Value = pernr;
                var data = JSON.parse(JSON.stringify(array));
                var jmodel = this.getView().getModel("AttachModel").getData();
                jmodel.push(array[0]);

            },
            onPressSubmit: function () {
                var itemresult = this._iTemValidation();
                var checkdecl = this.getView().byId("idcheckbox").getSelected();
                if (itemresult === "") {
                    var Totamount = this.getView().byId("idtotinput").getValue();
                    if (Totamount === "" || Totamount === "0" || Totamount === "0.00") {
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            "Total amount should not be Zero", {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                        return;
                    }
                    if (!checkdecl) {
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            "Please Select Check Box", {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                        return;
                    }
                    var attacharry = [];
                    var data = this.getView().getModel("AttachModel").getData();
                    var Uploaddata = this.getView().byId("UploadCollection").getItems();
                    var oServiceModel = this.getView().getModel("CurtainModel");
                    if (Uploaddata.length > 0) {
                        this.onSubmitdetais();
                        for (var i = 0; i < data.length; i++) {
                            var obj = data[i];
                            obj.childarray = [];
                            for (var j = 0; j < Uploaddata.length; j++) {
                                var obj1 = Uploaddata[j];
                                if (obj.FileName === obj1.getFileName()) {
                                    obj.childarray.push(obj1);
                                    attacharry.push(obj);
                                }
                            }
                        }
                        for (var i in attacharry) {
                            this.slug = attacharry[i].pernr + "|" + attacharry[i].ReqId + "|" + attacharry[i].FileName + "|" + "CURTAIN";
                            var e = {
                                "x-csrf-token": oServiceModel.getSecurityToken(),
                                slug: this.slug
                            }

                            jQuery.ajax({

                                type: "POST",

                                url: oServiceModel.sServiceUrl + "/AttachmentSet",

                                headers: e,

                                cache: false,

                                contentType: false,

                                processData: false,

                                data: attacharry[i],

                                async: true,

                                success: function (oData, response) {

                                },
                                error: function (error, response) {

                                }

                            })
                        }
                    } else {
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            "Please Upload Attachment", {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                    }
                } else {
                    var oDialog = new sap.m.Dialog({
                        title: 'Error',
                        type: 'Message',
                        state: 'Error',
                        draggable: true,
                        resizable: true,
                        content: new sap.m.Text({
                            text: itemresult
                        }),
                        beginButton: new sap.m.Button({
                            type: sap.m.ButtonType.Emphasized,
                            text: 'OK',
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
            },

            onSubmitdetais: function () {
                var TableData = this.getView().getModel("oCurremModel").getData();
                var Time = this.getView().byId("idCurrentbillDate").getValue();
                var Elgibleamt = this.getView().byId("ideligble").getValue();
                var Totamount = this.getView().byId("idtotinput").getValue();
                // if(Totamount > parseInt(Elgibleamt)){
                //     var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                //     sap.m.MessageBox.error(
                //         "Total Amount should not be greater than Eligible Amount", {
                //         styleClass: bCompact ? "sapUiSizeCompact" : ""
                //     }
                //     );
                //     return;
                // }
                if (TableData.length > 0) {
                    this.getView().byId("idBtnSubmit").setEnabled(false);
                    var pfno = this.getView().byId("idempAppId").getText();
                    this.HeaderArray[0].RequestId = this.RequestId;
                    this.HeaderArray[0].PfNo = pfno;
                    // this.HeaderArray[0].OtherPfNo = pfno; 
                    this.HeaderArray[0].ClaimDate = Time;
                    var Results = []
                    for (var i in TableData) {
                        Results.push({
                            "RequestId": this.RequestId,
                            "ClaimType": "",
                            "PfNo": pfno,
                            "Name": this.HeaderArray[0].Name,
                            "BillNo": TableData[i].Billno,
                            "BillAmount": TableData[i].Billamount,
                            "MerchantName": TableData[i].mname,
                            "MerchantGstin": TableData[i].mgstin,
                            "Sgst": TableData[i].sgst,
                            "Cgst": TableData[i].cgst,
                            "Igst": TableData[i].igst,
                            "TotalAmount": Totamount
                        });

                    }

                    this.HeaderArray[0].CurtainItemSet = {
                        "results": Results

                    };
                    var oEntry = {
                        "d": this.HeaderArray[0]
                    };
                    var oModel = this.getView().getModel("CurtainModel");
                    oModel.setUseBatch(false);
                    debugger;
                    var busy = new sap.m.BusyDialog();
                    busy.open();
                    oModel.create("/CurtainHeadSet", oEntry, {
                        success: function (oData, response) {
                            oModel.setUseBatch(true);
                            busy.close();
                            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                            sap.m.MessageBox.success(
                                this.RequestId + " Successfully Submitted", {
                                styleClass: bCompact ? "sapUiSizeCompact" : ""
                            }
                            );
                            this.getView().byId("idCurrentbillDate").setDateValue(new Date());
                            this.getView().byId("idtotinput").setValue("");
                            this.getView().byId("idAttachpanel").setVisible(false);
                            this.getView().byId("idcheckflex").setVisible(false);
                            // this.getView().byId("idclimeHispanel").setVisible(false);
                            this.getView().byId("idClaimeremTable").setVisible(false);
                            this.getView().byId("idtotflexbox").setVisible(false);
                            this.getView().byId("idreimbershpanel").setVisible(false);
                            this.getView().getModel("oCurremModel").setData([]);
                            this.getView().getModel("AttachModel").setData([]);
                            this.getView().byId("UploadCollection").removeAllItems();
                            this.slug = "";
                            this.onTableaddData();
                            this.onHistorydata(this.HeaderArray[0].PfNo);
                            this.getView().byId("idBtnSubmit").setEnabled(true);
                        }.bind(this),
                        error: function (error) {
                            busy.close();
                            that.getView().byId("idBtnSubmit").setEnabled(true);
                            var data = JSON.parse(error.responseText);
                            var Mssg = data.error.message.value;
                            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                            sap.m.MessageBox.error(
                                Mssg, {
                                styleClass: bCompact ? "sapUiSizeCompact" : ""
                            }
                            );

                        }.bind(this)
                    });
                } else {
                    that.getView().byId("idBtnSubmit").setEnabled(true);
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Enter the Required Data", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                }
            },
            onPressCancel: function () {
                this.getView().byId("idtotinput").setValue("");
                this.getView().byId("idCurrentbillDate").setDateValue(new Date());
                // this.getView().byId("idAttachpanel").setVisible(false);
                // this.getView().byId("idclimeHispanel").setVisible(false);
                // this.getView().byId("idClaimeremTable").setVisible(false);
                // this.getView().byId("idtotflexbox").setVisible(false);
                this.getView().getModel("oCurremModel").setData([]);
                this.getView().getModel("AttachModel").setData([]);
                this.onTableaddData();
            },
            onUploadComplete: function (oEvent) {
                debugger;
                var oView = this.getView();
                var oBinding = oView.byId("UploadCollection").getBinding("items");
                var aItems = oView.getModel("oCurremModel").getData().attachments;
                var oItem = {};
                var sUploadedFile = oEvent.getParameter("files")[0].fileName;
                if (!sUploadedFile) {
                    var aUploadedFile = (oEvent.getParameters().getSource().getProperty("value")).split(/\" "/);
                    sUploadedFile = aUploadedFile[0];
                }
                oItem = {
                    "AttachID": jQuery.now().toString(),
                    "FileName": sUploadedFile
                };
                aItems.unshift(oItem);
                oBinding.getModel("oCurremModel").refresh();
            },
            onFileDeleted: function (oEvent) {
                debugger;
            },
            onBeforeUploadStarts: function (oEvent) {
                debugger;
                var oCustomerHeaderSlug = new UploadCollectionParameter({
                    name: "slug",
                    value: oEvent.getParameter("fileName")
                });
                oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
            },
            handleChange: function (oEvent, PfNo) {
                if (oEvent) {
                    var selDate = oEvent.getSource().getValue();
                    var pfnum = this.getView().byId("idempAppId").getText();
                } else {
                    var selDate = this.getView().byId("idCurrentbillDate").getValue();
                    var pfnum = Number(PfNo).toString();
                }

                var RequestId = "";
                this.getView().getModel("CurtainModel").read("/CurtainHeadSet(RequestId='" + RequestId + "',PfNo='" + pfnum + "',OtherPfNo='" + OtherPfNo + "',ClaimDate='" + selDate + "')", {

                    success: function (oData, response) {
                        //this.getView().getModel("ListModel").setData(oData.results);
                        if (oData.CurtainLastClaimBilldate === "0000-00-00") {
                            this.getView().byId("idLastbillDate").setValue("");
                        } else {
                            this.getView().byId("idLastbillDate").setValue(oData.CurtainLastClaimBilldate);
                            this.HeaderArray[0].CurtainLastClaimBilldate = oData.CurtainLastClaimBilldate;
                        }
                        this.getView().byId("ideligble").setValue(oData.Eligibility);
                        this.getView().byId("idtotflexbox").setVisible(true);
                        this.getView().byId("idAttachpanel").setVisible(true);
                        this.getView().byId("idClaimeremTable").setVisible(true);
                        this.getView().byId("idtotflexbox").setVisible(true);
                        this.getView().byId("idreimbershpanel").setVisible(true);
                        this.getView().byId("idBtnSubmit").setVisible(true);
                        this.getView().byId("idBtnCancel").setVisible(true);
                        this.getView().byId("idcheckflex").setVisible(true);

                    }.bind(this),
                    error: function (error, response) {
                        this.getView().byId("idtotflexbox").setVisible(false);
                        this.getView().byId("idAttachpanel").setVisible(false);
                        this.getView().byId("idClaimeremTable").setVisible(false);
                        this.getView().byId("idtotflexbox").setVisible(false);
                        this.getView().byId("idreimbershpanel").setVisible(false);
                        this.getView().byId("idBtnSubmit").setVisible(false);
                        this.getView().byId("idBtnCancel").setVisible(false);
                        this.getView().byId("idcheckflex").setVisible(false);
                        this.getView().byId("ideligble").setValue("")
                        var data = JSON.parse(error.responseText);
                        var Mssg = data.error.message.value;
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            Mssg, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                    }.bind(this)

                });
            },
            Onselectsegment: function (oEvent) {
                var key = oEvent.getSource().getSelectedKey();
                var datevalue = this.getView().byId("idCurrentbillDate").getValue();
                if (key === "Reimbursment") {
                    this.getView().byId("idclimeHispanel").setVisible(false);
                    this.getView().byId("iddateflexbox").setVisible(true);
                    this.getView().byId("idAttachpanel").setVisible(false);
                    this.getView().byId("idreimbershpanel").setVisible(true);
                    this.getView().byId("idcheckflex").setVisible(false);
                    if (datevalue) {
                        this.getView().byId("idAttachpanel").setVisible(true);
                        this.getView().byId("idcheckflex").setVisible(true);
                    }
                } else {
                    this.getView().byId("idclimeHispanel").setVisible(true);
                    this.getView().byId("iddateflexbox").setVisible(false);
                    this.getView().byId("idAttachpanel").setVisible(false);
                    this.getView().byId("idreimbershpanel").setVisible(false);
                    this.getView().byId("idcheckflex").setVisible(false);
                }

            },
            onTableaddData: function () {
                var Pfno = this.getView().byId("idempAppId").getText();
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss"
                });
                var reqKey = oDateTimeInstance.format(new Date());

                this.RequestId = "CUR" + reqKey + Pfno;

                var oCurremModel = new sap.ui.model.json.JSONModel();
                oCurremModel.setData([{
                    "mname": "",
                    "mgstin": "",
                    "Billno": "",
                    "Billamount": "",
                    "sgst": "",
                    "cgst": "",
                    "igst": ""

                }]);
                this.getView().setModel(oCurremModel, "oCurremModel");
                this.getView().byId("idBtnSubmit").setVisible(false);
                this.getView().byId("idBtnCancel").setVisible(false);
            },
            onStatuschange: function (oEvent) {
                if (oEvent === "A") {
                    return "Approved"
                }
                if (oEvent === "R") {
                    return "Rejected"
                }
                if (oEvent === "P") {
                    return "Pending"
                }
            },
            oncbschange: function (oValue) {
                if (oValue === "N") {
                    return "Rejected";
                } else if (oValue === "S") {
                    return "Success";
                } else if (oValue === "") {
                    return oValue;
                } else {
                    return oValue;
                }
            },
            onPressSwitchUser: function () {
                // var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                //   var sPernr = fnGetuser.substring(2, 7);
                var User = "99999999";

                var self = this;
                var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: oResourceBundle.getText("SwitchUser"),
                    type: 'Message',
                    content: [
                        new Label({
                            text: oResourceBundle.getText("EmployeeNumber"),
                            labelFor: 'SwitchDialogTextarea',
                            required: true
                        }),
                        new Input('SwitchDialogTextarea', {
                            width: '100%',
                            maxLength: 6,
                            showExceededText: true
                        })
                    ],
                    beginButton: new Button({
                        //type: MobileLibrary.ButtonType.Accept,
                        text: oResourceBundle.getText("Ok"),
                        press: function () {
                            self._sAprComments = sap.ui.getCore().byId('SwitchDialogTextarea').getValue();
                            var oUser = self._sAprComments;
                            if (self._sAprComments.trim() === "") {
                                sap.ui.getCore().byId('SwitchDialogTextarea').setValueState("Error");
                            } else {
                                sap.ui.getCore().byId('SwitchDialogTextarea').setValueState("None");
                                oDialog.close();
                                OtherPfNo = oUser;
                                self._onGetDetails(oUser);
                                self.onHistorydata(oUser);
                                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                                    pattern: "yyyyMMddHHmmss"
                                });
                                var reqKey = oDateTimeInstance.format(new Date());

                                self.RequestId = "CUR" + reqKey + oUser;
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
            onPressSelfUser: function () {
                this._loadData();
            },

        });
    });