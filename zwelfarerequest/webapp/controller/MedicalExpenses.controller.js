sap.ui.define([
    //"sap/ui/core/mvc/Controller"
    "zwelfarerequest/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/DateFormat",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "zwelfarerequest/model/formatter",
    'sap/m/Dialog',
    'sap/m/Button',
    'sap/m/ButtonType',
    'sap/m/Text'
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, DateFormat, MessageBox, MessageToast, UploadCollectionParameter, Filter, FilterOperator, formatter, Dialog, Button, ButtonType, Text) {
        "use strict";
        var that, MedicalExpensesLocalMDL, oDepModel, MedicalExpensesLocalMDL, ClaimType, MedHisModel, excelContent = [], switchUserFlag, sOthersPerrn, sPernr, sReqId, sflag, Major, Claimant, sClaimant, attachment1, max75Amt, sSelReqID = "", sSelPernr = "", LimitPercent;
        return BaseController.extend("zwelfarerequest.controller.MedicalExpenses", {
            onInit: function () {
                // IOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idFooterToolbar");
                    if (oToolbar) {
                        oToolbar.removeAllContent();
                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button({
                                    text: "Submit",
                                    type: "Accept",
                                    id: "idSubmit",
                                    visible: true,
                                    press: this.onSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Reject",
                                    id: "idCancel",
                                    visible: true,
                                    press: this.onPressClear.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute("MedicalExpenses").attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },

            _onObjectMatched: function () {
                that = this;
                this.custattacharray = [];
                this.oResourceBundle = this.getOwnerComponent()
                    .getModel("i18n")
                    .getResourceBundle();

                ["idmajor", "idself", "idRel", "idClaimType"].forEach(function (item, index) {
                    that.getView().byId(item).attachBrowserEvent("keydown", function (e) {
                        if (e.keyCode !== 13) {
                            e.preventDefault();
                        }
                    });
                });

                //Setting�Date�Range
                var date = new Date();//new�Date('2022',�'1',�'27')

                this.getView().byId("idclaimdate").setMinDate(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));
                this.getView().byId("idclaimdate").setMaxDate(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));

                this.getView().byId("iddateofbills").setMinDate();
                this.getView().byId("iddateofbills").setMaxDate(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));


                //Header Model
                MedicalExpensesLocalMDL = new JSONModel([]);
                this.getView().setModel(MedicalExpensesLocalMDL, "MedicalExpensesLocalMDL");
                MedicalExpensesLocalMDL.setSizeLimit("10000");

                // Eligible Amt
                var EligibleamountLocalMDL = new JSONModel([]);
                this.getView().setModel(EligibleamountLocalMDL, "EligibleamountLocalMDL");
                EligibleamountLocalMDL.setSizeLimit("10000");

                //Claim History
                var sEmptyUC = [];
                MedHisModel = new JSONModel([]);
                MedHisModel.setData(sEmptyUC);
                this.getView().setModel(MedHisModel, "MedHisModel");

                // Drop Drow Model
                oDepModel = new JSONModel();
                this.getView().setModel(oDepModel, "oDepModel");


                var AttachmentModel = new JSONModel([]);
                this.getView().setModel(AttachmentModel, "AttachmentModel");

                var AttachModel = new sap.ui.model.json.JSONModel({
                    DocumentTypes: [
                        {
                            DocumentType: "Medical Estimation",
                            EnableDelete: false,
                        },
                        {
                            DocumentType: "Medical Certificate",
                            EnableDelete: false,
                        },
                        {
                            DocumentType: "Application Form",
                            EnableDelete: false,
                        },
                        {
                            DocumentType: "Undertaking",
                            EnableDelete: false,
                        },

                    ],
                });
                this.getView().setModel(AttachModel, "AttachModel");

                // var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                // sPernr = fnGetuser.substring(2, 7);

                sPernr = "33343";
                // sPernr = "36184";
                // sPernr = "23773";
                // sPernr = "34095";
                // sPernr = "25801";
                sReqId = "";
                sflag = "R";

                //switchuser 

                this.branch = "N";
                this.zone = "N";
                switchUserFlag = false;
                if (this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn") === undefined) {
                    sOthersPerrn = "";
                } else {
                    switchUserFlag = true;
                    sOthersPerrn = this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn");
                }

                var oBackEndModel = this.getOwnerComponent().getModel("MEoData");
                sap.ui.core.BusyIndicator.show();

                // var sPfNo = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/Pernr");
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);
                sReqId = "ME" + oDatTime + sPernr;

                oBackEndModel.read("/HeaderSet(RequestId='',Pernr='" + sPernr + "',Zflag='" + sflag + "',OtherPernr='" + sOthersPerrn + "',MajorTreatment='',SelfDependent='')", {
                    urlParameters: {
                        "$expand": "Navi_HeaderAttach"
                    },
                    success: (that._fGetMEDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                var aFilters = [];

                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                oBackEndModel.read("/DependentSet()", {
                    filters: aFilters,
                    success: (that._fGetDepSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetMEDataSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();
                that.HData = [];
                that.HData.push(oData);

                that.getView().getModel("MedicalExpensesLocalMDL").setData(oData);

                // if (switchUserFlag) {
                //     if (oData.Eligibility != "YES") {
                //         MessageBox.error("Request can be raised for substaff only");
                //         return;
                //     }
                // }

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("MedicalExpensesLocalMDL").getProperty("/Pernr");
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("MedicalExpensesLocalMDL").setProperty("/Pernr", HeaderPF);
            },

            _fGetDepSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oDepModel").setData(oData.results);

            },

            _fBackEndInvocationError: function (oData, response) {

                sap.ui.core.BusyIndicator.hide();
                var sMsg = oData.responseText;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            _fBackEndInvocationError1: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg = oData.responseText;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
                that.getView().getModel("MedicalExpensesLocalMDL").setProperty("/SubmitEnable", true);
            },

            _fGetMEHistoryDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("MedHisModel").setData(oData.results);
                // that.getView().getModel("MedicalExpensesLocalMDL").setProperty("/SubmitVisible", false);
            },


            //Other Pernr Logic (internal function)
            _fnDisplayOtherPernr: function (otherUser) {
                if (otherUser.trim() !== "") {
                    sOthersPerrn = otherUser;
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this.resetPageData();
                    this.onPressClear();
                    // that._fGetMEDataSuccess();
                    // that._fGetDepSuccess();

                } else {
                    MessageToast.show("Enter Employee Number");
                }

            },

            //self user
            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    sOthersPerrn = "";
                    // this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", undefined);
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.resetPageData();
                    this.onPressClear();
                    // that._fGetMEDataSuccess();
                    // that._fGetDepSuccess();

                } else {
                    MessageToast.show("Already in self mode");
                }
            },

            resetPageData: function () {
                // sReqId = "";

                var oBackEndModel = this.getOwnerComponent().getModel("MEoData");
                sap.ui.core.BusyIndicator.show();

                if (sOthersPerrn !== "") {
                    //OtherPerrn case

                    oBackEndModel.read("/HeaderSet(RequestId='',Pernr='" + sPernr + "',Zflag='" + sflag + "',OtherPernr='" + sOthersPerrn + "',MajorTreatment='',SelfDependent='')", {
                        urlParameters: {
                            "$expand": "Navi_HeaderAttach"
                        },
                        success: (that._fGetMEDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });


                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOthersPerrn));

                    oBackEndModel.read("/DependentSet()", {
                        filters: aFilters,
                        success: (that._fGetDepSuccess),
                        error: (that._fBackEndInvocationError)
                    });



                } else {
                    //Pernr case

                    oBackEndModel.read("/HeaderSet(RequestId='',Pernr='" + sPernr + "',Zflag='" + sflag + "',OtherPernr='" + sOthersPerrn + "',MajorTreatment='',SelfDependent='')", {
                        urlParameters: {
                            "$expand": "Navi_HeaderAttach"
                        },
                        success: (this._fGetMEDataSuccess),
                        error: (this._fBackEndInvocationError)
                    });

                    var aFilters = [];

                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                    oBackEndModel.read("/DependentSet()", {
                        filters: aFilters,
                        success: (that._fGetDepSuccess),
                        error: (that._fBackEndInvocationError)
                    });



                }
            },

            onNavigate: function (oEvent) {

                // //hide Cancel History Button
                // this.getView().byId("idHistoryBtnCancel").setVisible(false);
                // that.getView().byId("idClaimHistoryTable").removeSelections();

                var SelText = oEvent.getParameters().section.getTitle();
                if (SelText == "Create Request" || SelText == "CREATE REQUEST") {
                    this.getView().byId("idSubmit").setVisible(true);
                    this.getView().byId("idCancel").setVisible(true);
                    this.getView().byId("idFooterToolbar").setVisible(true);
                }

                if (SelText === "Claim History" || SelText === "CLAIM HISTORY") {
                    this.getView().byId("idSubmit").setVisible(false);
                    this.getView().byId("idCancel").setVisible(false);
                    this.getView().byId("idFooterToolbar").setVisible(false);


                    var oBackEndModel = this.getOwnerComponent().getModel("MEoData");
                    sap.ui.core.BusyIndicator.show();

                    if (sOthersPerrn !== "") {
                        var aFilters = [];
                        aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOthersPerrn));

                        //Claim History Table - Read call
                        oBackEndModel.read("/HistorySet()", {
                            filters: aFilters,
                            success: (that._fGetMEHistoryDataSuccess),
                            error: (that._fBackEndInvocationError)
                        });
                    } else {

                        var aFilters = [];
                        aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                        //Claim History Table - Read call

                        oBackEndModel.read("/HistorySet()", {
                            filters: aFilters,
                            success: (that._fGetMEHistoryDataSuccess),
                            error: (that._fBackEndInvocationError)
                        });


                    }
                }
            },


            onOtherPernrLiveChange: function (oEvent) {
                // oEvent.getSource().destroy();
                sOthersPerrn = oEvent.getParameters().value;
                this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", sOthersPerrn);

            },

            handleValueHelpSelected: function (oEvent) {
                var oSelectedItem = oEvent.getParameter("selectedItem");
                this.EmpInput.setValue(oSelectedItem.getBindingContext().getObject().PERNR);
            },

            onChangekey: function (oEvent) {
                if (oEvent.getSource().getSelectedKey()) {
                    oEvent.getSource().setValueState("None");
                }
                Major = oEvent.getSource().getSelectedKey();

                if (Major == "Other") {
                    that.getView().byId("idTreat").setVisible(true);
                    this.getView().byId("idself").setValue("");
                    this.getView().byId("idRel").setValue("");
                    this.getView().byId("idEligibleAmt").setValue("");

                }
                else {
                    this.getView().byId("idTreat").setVisible(false);
                    this.getView().byId("idself").setValue("");
                    this.getView().byId("idRel").setValue("");
                    this.getView().byId("idEligibleAmt").setValue("");
                }
                ClaimType = oEvent.getSource().getSelectedKey();
                if (ClaimType == "Reimbursement") {
                    this.getView().byId("idcheckbox").setVisible(true);
                    this.getView().byId("idtotalexp").setValue("");
                    this.getView().byId("idclaimamt").setValue("");

                }
                else {
                    this.getView().byId("idcheckbox").setVisible(false);
                    this.getView().byId("idtotalexp").setValue("");
                    this.getView().byId("idclaimamt").setValue("");
                }
            },

            onChangeDependant: function (oEvent) {
                var oSelectedItem = this.getView().byId("idself").getSelectedItem();
                oSelectedItem.getKey();
                var text = oSelectedItem.getText();
                oSelectedItem.getAdditionalText();
                var relationship = oSelectedItem.getAdditionalText();
                this.getView().getModel("MedicalExpensesLocalMDL").setProperty("/Relationship", relationship);

                if (text === "Self") {
                    this.getView().byId("idRel").setVisible(false);
                } else {
                    this.getView().byId("idRel").setVisible(true);
                }

                this.getView().byId("idtotalexp").setValue("");
                this.getView().byId("idclaimamt").setValue("");
                this.getView().byId("idClaimType").setValue("");


                Claimant = oEvent.getSource().getSelectedKey();
                sClaimant = encodeURIComponent(Claimant.trim());
                // Major = that.getView().getModel("MedicalExpensesLocalMDL").getProperty("/MajorTreatment");
                var oBackEndModel = this.getOwnerComponent().getModel("MEoData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(RequestId='',Pernr='" + sPernr + "',Zflag='" + sflag + "',OtherPernr='" + sOthersPerrn + "',MajorTreatment='" + Major + "',SelfDependent='" + sClaimant + "')", {
                    urlParameters: {
                        "$expand": "Navi_HeaderAttach"
                    },
                    success: (that._fGetMajorDataSuccess),
                    error: (that._fBackEndInvocationError)

                });

            },

            _fGetMajorDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("EligibleamountLocalMDL").setData(oData);
                LimitPercent = oData.LimitPercent;
            },


            onSubmit: function () {
                if (this.validateData()) {
                    if (this.validateAttachments()) {
                        this.Type = "S";
                        this.onCreateRequest();
                    }
                }
            },

            validateData: function () {
                var flag = false;

                ["idmajor", "idclaimdate", "iddateofbills", "idtotalexp", "idself", "idClaimType", "idclaimamt"].every(function (item) {
                    if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == "") {
                        that.getView().byId(item).setValueState("Error");
                        var sMessage = that.oResourceBundle.getText("Enter all the Mandatory Fields");
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        });
                        flag = true;
                        return false;
                    } else {
                        return true;
                    }
                })

                if (ClaimType == "Reimbursement") {
                    if ((this.getView().byId("idcheckbox").getSelected()) == false) {
                        flag = true;
                        sap.m.MessageBox.error("Please select checkbox to submit the request");
                        return false;
                    } else {
                        return true;
                    }
                }
                if (!flag) {
                    return true;
                }
            },


            onChangedate: function (oEvent) {
                if (oEvent.getSource().getValue()) {
                    oEvent.getSource().setValueState("None");
                }
            },

            onchangenumber: function (oEvent) {
                var value = oEvent.getSource().getValue();
                if (value) {
                    if (isNaN(value) || value == "0" || value == "0.0" || value == "0.00") {
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                        oEvent.getSource().setValueState("Error");
                        var sMessage = this.oResourceBundle.getText("Please Enter a valid Number");
                        sap.m.MessageBox.error(
                            sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        });
                    } else {
                        oEvent.getSource().setValueState("None");
                        var Insurance = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/TotalInsAmt");
                        var Expenditure = oEvent.getSource().getValue();
                        var relation = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/SelfDependent");
                        // LimitPercent = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/LimitPercent");
                        if (this.getView().byId("idClaimType").getSelectedKey() == "Reimbursement") {
                            var ClaimAmount = Number(Expenditure);
                            if (relation == "Self") {
                                max75Amt = (Number(ClaimAmount) * (Number(LimitPercent))) / 100;
                            }
                            else {
                                max75Amt = (Number(ClaimAmount) * (Number(LimitPercent))) / 100;
                            }
                        }
                        else {
                            // this.getView().byId("idtotalexp").setValue("");
                            if (relation == "Self") {
                                var ClaimAmount = Number(Expenditure) - Number(Insurance);
                                max75Amt = (Number(ClaimAmount) * (Number(LimitPercent))) / 100;
                            }
                            else {
                                var ClaimAmount = Number(Expenditure) - Number(Insurance);
                                max75Amt = (Number(ClaimAmount) * (Number(LimitPercent))) / 100;
                            }
                        }

                        that.getView().getModel("MedicalExpensesLocalMDL").setProperty("/ClaimAmt", parseFloat(max75Amt).toFixed(2));
                        oEvent.getSource().setValue(parseFloat(Expenditure).toFixed(2));
                    }
                }
                else {
                    var sMessage = this.oResourceBundle.getText("Total expenditure cannot be empty");
                    sap.m.MessageBox.error(
                        sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    });
                }
            },

            onCalculator: function (oEvent) {
                that.getView().getModel("MedicalExpensesLocalMDL").setProperty("/ClaimAmt", parseFloat(oEvent.getSource().getValue()).toFixed(2));
            },


            onPressClear: function () {

                this.getView().byId("idmajor").setSelectedKey();
                this.getView().byId("idclaimdate").setValue("");
                this.getView().byId("iddateofbills").setValue("");
                this.getView().byId("idtotalexp").setValue("");
                this.getView().byId("idclaimamt").setValue("");
                this.getView().byId("idself").setSelectedKey();
                this.getView().byId("idRel").setSelectedKey();
                this.getView().byId("idRemarks").setValue("");
                this.getView().byId("idTreat").setValue("");
                this.getView().byId("idClaimType").setValue("");
                this.getView().byId("idEligibleAmt").setValue("");

                this.getView().getModel("AttachmentModel").setData([]);
                var attachData = this.getView().getModel("AttachModel").getData();
                for (var i in attachData.DocumentTypes) {
                    attachData.DocumentTypes[i].FileName = "";
                    attachData.DocumentTypes[i].EnableDelete = false;
                    attachData.DocumentTypes[i].EnableAttach = true;
                }
                this.getView().getModel("AttachModel").setData(attachData);
            },



            onCreateRequest: function () {

                that.getView().getModel("MedicalExpensesLocalMDL").setProperty("/SubmitEnable", false);
                var oMEData = {};

                //Header Data
                oMEData.RequestId = sReqId;

                if (sOthersPerrn !== "") { //otherPernr
                    oMEData.Pernr = sOthersPerrn;
                    oMEData.ReqBypernr = sPernr;
                } else { //pernr
                    oMEData.Pernr = sPernr;
                }

                // oMEData.Pernr = sPernr;
                // oMEData.OtherPernr = sOthersPerrn;
                oMEData.Ename = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/Ename");
                oMEData.Accountno = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/Accountno");
                oMEData.ZcadreText = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/ZcadreText");
                oMEData.Zzone = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/Zzone");
                oMEData.Cadre = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/Cadre");
                oMEData.Plans = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/Plans");
                oMEData.Zzone = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/Zzone");
                oMEData.ZzoneText = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/ZzoneText");
                oMEData.Branch = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/Branch");
                oMEData.ZbranchText = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/ZbranchText");
                var EligibilityAmount = this.getView().getModel("EligibleamountLocalMDL").getProperty("/Eligibleamount");
                oMEData.Eligibleamount = this.getView().getModel("EligibleamountLocalMDL").getProperty("/Eligibleamount");
                oMEData.ClaimDate = new Date();
                oMEData.BillsDate = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/BillsDate");
                var Amt = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/ClaimAmt");
                if (Number(Amt) <= Number(EligibilityAmount)) {
                    oMEData.ClaimAmt = parseFloat(Amt).toFixed(2);
                }
                if (Number(Amt) > Number(EligibilityAmount)) {
                    oMEData.ClaimAmt = parseFloat(EligibilityAmount).toFixed(2);
                }
                oMEData.SelfDependent = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/SelfDependent");
                oMEData.Relationship = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/Relationship");
                oMEData.MajorTreatment = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/MajorTreatment");
                oMEData.TotalExpenditure = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/TotalExpenditure");
                oMEData.Remarks = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/Remarks");
                oMEData.TotalInsAmt = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/TotalInsAmt");
                oMEData.OtherDisease = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/OtherDisease");
                oMEData.NoOfRequest = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/NoOfRequest");
                oMEData.ClaimType = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/ClaimType");




                //final attachment list - to be pushed with payload
                var oModel = this.getView().getModel("AttachmentModel");
                var oModelData = oModel.getData();
                var aFinalAttachArray = [];
                for (var k = 0; k < oModelData.length; k++) {

                    var aAttachObj = {
                        Pernr: sPernr,
                        ReqId: sReqId,
                        FileName: oModelData[k].Fname,
                        Value: oModelData[k].Fdata,
                        MimeType: oModelData[k].Ftype,
                    };
                    aFinalAttachArray.push(aAttachObj);
                }


                oMEData.Navi_HeaderAttach = aFinalAttachArray;


                var oBackEndModel = this.getOwnerComponent().getModel("MEoData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/HeaderSet", oMEData, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError1, this)
                });

            },

            _fcreateSuccess: function (oData, response) {

                that.getView().getModel("MedicalExpensesLocalMDL").setProperty("/SubmitEnable", true);

                if (response.statusCode == "201") {
                    // that.onStartUpload(); //upload Attachment 

                    sap.ui.core.BusyIndicator.hide();

                    sap.m.MessageBox.success("Request: " + sReqId + " submitted and sent for approval", {
                        title: "Success",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.onPressClear();
                                that.resetPageData(); //clearing the fields,post submission
                                // that.getOwnerComponent().getRouter().navTo("RouteView1");
                            }
                        }
                    });
                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });


                }
            },

            validateAttachments: function () {
                var data = this.getView().getModel("AttachModel").getData();
                var flag = false;
                for (var i in data.DocumentTypes) {
                    // if (i < (data.DocumentTypes.length - 2)) {
                    if (!data.DocumentTypes[i].FileName) {
                        flag = true;
                        var sMessage =
                            "Please attach the " +
                            data.DocumentTypes[i].DocumentType;
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        break;
                    }
                    // }

                }

                for (var i = 0; i < data.DocumentTypes.length; i++) {
                    for (var j = 0; j < data.DocumentTypes.length; j++) {
                        if (i != j) {
                            if (!data.DocumentTypes[i].FileName == "") {
                                if (data.DocumentTypes[i].FileName == data.DocumentTypes[j].FileName) {
                                    flag = true; // means there are duplicate values
                                    var sMessage = "File names shouldn't be same"
                                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                        .length;
                                    sap.m.MessageBox.error(sMessage, {
                                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                                    });
                                    break;
                                }
                            }
                        }
                    }
                }

                if (flag === false) {
                    return true;
                }
            },

            onFileDeleted: function (oEvent) {
                this.deleteItemById(oEvent.getParameter("documentId"));
            },

            onStartUpload: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                if (cFiles > 0) {
                    oUploadCollection.upload();
                }
            },

            onBeforeUploadStarts: function (oEvent) {
                var oCustomerHeaderSlug = new UploadCollectionParameter({
                    name: "slug",
                    value: oEvent.getParameter("fileName")
                });
                oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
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


            onPressAttach: function (oEvent) {
                this.doctype = oEvent
                    .getSource()
                    .getBindingContext("AttachModel")
                    .getObject().DocumentType;
                this.path = oEvent
                    .getSource()
                    .getBindingContext("AttachModel")
                    .getPath();
                var Atachflag = this.getView()
                    .getModel("AttachModel")
                    .getProperty(this.path).Attachment;

                if (Atachflag === "true") {
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                        .length;
                    sap.m.MessageBox.error("Allow only one Attachment", {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                    return;
                }

                if (!this._AttacmentDialog) {
                    this._AttacmentDialog = sap.ui.xmlfragment(
                        "Attach",
                        "zwelfarerequest.Fragment.CustomAttachments",
                        this
                    );
                    this.getView().addDependent(this._AttacmentDialog);
                }
                this._AttacmentDialog.open();

            },

            handleCloseAttachments: function () {
                var oUploadCollection = sap.ui.core.Fragment.byId(
                    "Attach",
                    "UploadCollection"
                );
                oUploadCollection.setValue("");
                this._AttacmentDialog.close();
            },

            onChangeFile: function (oEvent) {
                var oUploadCollection = oEvent.getSource();

                excelContent = [];
                that = this;
                if (
                    window.File &&
                    window.FileReader &&
                    window.FileList &&
                    window.Blob
                ) {
                    this.handleFileSelect(oEvent);
                } else {
                }

            },

            handleFileSelect: function (evt) {
                var ftype1;
                var filedata = [];
                var j = 0;
                // var files = evt.getParameters().files;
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

                    ftype1 = ftype;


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
                            Fdata: base64,
                            MimeType: ftype,

                        };
                        filedata.push(xfdata);
                        excelContent.push(filedata);
                        // aUploadedAtttachArray.push(xfdata);
                        var oModel = that.getView().getModel("AttachmentModel");
                        var oModelData = oModel.getData();
                        oModelData.push(xfdata);
                    };
                    if (FileReader.prototype.readAsBinaryString === undefined) {
                        FileReader.prototype.readAsBinaryString = function (fileData) {
                            var binary = "";
                            var pt = this;
                            var reader = new FileReader();
                            reader.onload = function (readerEvt) {
                                var bytes = new Uint8Array(reader.result);
                                var length = bytes.byteLength;
                                for (var i = 0; i < length; i++) {
                                    binary += String.fromCharCode(bytes[i]);
                                }
                                pt.content = binary;
                                $(pt).trigger("onload");
                            };
                            reader.readAsArrayBuffer(fileData);
                            excelContent.push(filedata);
                        };
                    }
                    reader.readAsBinaryString(file);
                    j = j + 1;
                }
            },

            handleSaveAttachments: function (oEvent) {
                this.custattacharray.push({
                    path: this.path,
                });
                var oUploadCollection = sap.ui.core.Fragment.byId(
                    "Attach",
                    "UploadCollection"
                );
                var Data = oUploadCollection.FUEl.files[0];

                var attachments = [];
                attachments.push(Data);

                var Pernr = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/Pernr");
                oUploadCollection.setValue("");
                this._AttacmentDialog.close();


                this.getView()
                    .getModel("AttachModel")
                    .setProperty(this.path + "/FileName", attachments[0].name);
                this.getView()
                    .getModel("AttachModel")
                    .setProperty(this.path + "/EnableDelete", true);
                this.getView()
                    .getModel("AttachModel")
                    .setProperty(this.path + "/EnableAttach", false);



            },

            onDeleteFile: function (oEvent) {
                var path = oEvent.getSource().getBindingContext("AttachModel").getPath();
                var selActData = path.split("/")[1];
                var accModel = this.getView().getModel("AttachmentModel");
                var accData = accModel.getData();
                for (var i in accData) {
                    var name = this.getView().getModel("AttachModel").getProperty(path + "/FileName");
                    if (accData[i].Fname === name) {
                        accData.splice(i, 1);
                    }
                }
                this.getView().getModel("AttachModel").setProperty(path + "/FileName", "");
                this.getView().getModel("AttachModel").setProperty(path + "/EnableDelete", false);
                this.getView().getModel("AttachModel").setProperty(path + "/EnableAttach", true);

            },


            // //History - Selection of item from History Table
            // onPressItem: function (oEvent) {
            //     var sSelItem = oEvent.getParameters("selectedItem").listItem.getBindingContext("MedHisModel").getObject();
            //     sSelReqID = sSelItem.RequestId;
            //     sSelPernr = sSelItem.Pernr;
            //     if (sSelItem.ClaimStatus == "Progress") { //Pending
            //         this.getView().byId("idHistoryBtnCancel").setVisible(true);
            //     } else {
            //         this.getView().byId("idHistoryBtnCancel").setVisible(false);
            //     }
            // },
            // //History - Cancellation of Request
            // onPressHistoryCancel: function () {

            //     var that = this;
            //     var sSelItem = this.getView().byId("idClaimHistoryTable").getSelectedItem().getBindingContext("MedHisModel").getObject();
            //     var sprnr = sSelItem.Pernr;
            //     var oModel = this.getView().getModel("MedHisModel");
            //     var oPayload = oModel.getProperty("/");
            //     var sReqId = sSelItem.RequestId;
            //     oPayload.ClaimStatus = "Progress";
            //     oPayload.RequestId = sReqId;
            //     oPayload.RejectionReason = "Cancelled by user";
            //     sap.ui.core.BusyIndicator.show();
            //     var oBackEndModel = this.getOwnerComponent().getModel("MEoData");
            //     oBackEndModel.setUseBatch(false);

            //     oBackEndModel.create("/HistorySet", oPayload[0], {
            //         success: function (oData) {
            //             sap.ui.core.BusyIndicator.hide();
            //             var oMsggg = "Request: " + sReqId + " has been Cancelled by you";
            //             sap.m.MessageBox.success(
            //                 oMsggg, {
            //                 title: "Information",
            //                 actions: [sap.m.MessageBox.Action.OK],
            //                 onClose: function (oAction) {
            //                     if (oAction === "OK") {
            //                         that.getView().byId("idClaimHistoryTable").removeSelections(true);
            //                         that.getView().byId("idHistoryBtnCancel").setVisible(false);
            //                         window.location.reload();
            //                     }
            //                 }
            //             });

            //         },
            //         error: function (oError) {
            //             sap.ui.core.BusyIndicator.hide();
            //             var oMes = "Something went wrong while submiting the Data,Please try again";
            //             if (!!oError.response) {
            //                 if (!!oError.response.body) {
            //                     oMes = JSON.parse(oError.response.body).error.message.value;
            //                 }
            //             }
            //             if (!!oError.responseText) {
            //                 oMes = JSON.parse(oError.responseText).error.message.value;
            //             }
            //             MessageBox.error(oMes);
            //         }
            //     });
            // },

        });
    });