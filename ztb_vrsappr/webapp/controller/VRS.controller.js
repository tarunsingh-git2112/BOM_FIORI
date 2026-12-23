sap.ui.define([
        "sap/ui/core/mvc/Controller",
        "sap/ui/model/json/JSONModel",
        "sap/ui/core/format/DateFormat",
        "sap/m/MessageBox",
        "sap/m/MessageToast",
        "sap/m/Dialog",
        "sap/m/Label",
        "sap/m/Text",
        "sap/m/TextArea",
        "sap/m/Button",
        "sap/m/library",
        "sap/m/UploadCollectionParameter",
        "sap/ui/comp/valuehelpdialog/ValueHelpDialog",
        "sap/m/PDFViewer"
    ],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, DateFormat, MessageBox, MessageToast, Dialog, Label, Text, TextArea, Button, MobileLibrary, UploadCollectionParameter, ValueHelpDialog, PDFViewer) {
        "use strict";

        var that, sPernr_appr, sReqId, sPernr, AttachModel, aHandleVisibility, sCurrentApprovalLevel, AttachModelCurrent,
            AttachModelRequestor, AttachModelApprover1, AttachModelApprover2, AttachModelApprover3, AttachModelApprover4, AttachModelApprover5,
            VrsModelRequestor, VrsModelAppr1, VrsModelAppr2, VrsModelAppr3, VrsModelAppr4, VrsModelAppr5, VrsModelAppr6,
            LoansModelApplication, LoansModelAppr1, LoansModelAppr2, LoansModelAppr3, LoansModelAppr4, LoansModelAppr5, LoansModelAppr6,
            LoansListMDL, TableModel, IdTableModel, ApproverCurrentModel, CheckBoxId, TotAppLevel, ActiveLevel, payload;
        return Controller.extend("ztbresignappr.controller.VRS", {

            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('vrs').attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },

            _onObjectMatched: function (oEvent) {
                that = this;

                // Requestor Form local Model
                VrsModelRequestor = new JSONModel([]);
                this.getView().setModel(VrsModelRequestor, "VrsModelRequestor");
                // Approver 1 Form local Model
                VrsModelAppr1 = new JSONModel([]);
                this.getView().setModel(VrsModelAppr1, "VrsModelAppr1");
                // Approver 2 Form local Model
                VrsModelAppr2 = new JSONModel([]);
                this.getView().setModel(VrsModelAppr2, "VrsModelAppr2");
                // Approver 3 Form local Model
                VrsModelAppr3 = new JSONModel([]);
                this.getView().setModel(VrsModelAppr3, "VrsModelAppr3");
                // Approver 4 Form local Model
                VrsModelAppr4 = new JSONModel([]);
                this.getView().setModel(VrsModelAppr4, "VrsModelAppr4");
                // Approver 5 Form local Model
                VrsModelAppr5 = new JSONModel([]);
                this.getView().setModel(VrsModelAppr5, "VrsModelAppr5");
                // Approver 6 Form local Model
                VrsModelAppr6 = new JSONModel([]);
                this.getView().setModel(VrsModelAppr6, "VrsModelAppr6");

                AttachModelCurrent = new JSONModel([]);
                this.getView().setModel(AttachModelCurrent, "AttachModelCurrent");

                // Requestor Attachment Local Model
                AttachModelRequestor = new JSONModel([]);
                this.getView().setModel(AttachModelRequestor, "AttachModelRequestor");
                // Approver 1 Attachment Local Model
                AttachModelApprover1 = new JSONModel([]);
                this.getView().setModel(AttachModelApprover1, "AttachModelApprover1");
                // Approver 2 Attachment Local Model
                AttachModelApprover2 = new JSONModel([]);
                this.getView().setModel(AttachModelApprover2, "AttachModelApprover2");
                // Approver 3 Attachment Local Model
                AttachModelApprover3 = new JSONModel([]);
                this.getView().setModel(AttachModelApprover3, "AttachModelApprover3");
                // Approver 4 Attachment Local Model
                AttachModelApprover4 = new sap.ui.model.json.JSONModel([]);
                this.getView().setModel(AttachModelApprover4, "AttachModelApprover4")
                // Approver 5 Attachment Local Model
                AttachModelApprover5 = new sap.ui.model.json.JSONModel([]);
                this.getView().setModel(AttachModelApprover5, "AttachModelApprover5");

                // Reqeustor Loans table local model
                LoansModelApplication = new JSONModel([]);
                this.getView().setModel(LoansModelApplication, "LoansModelApplication");
                // Approver 1 Loans table local model
                LoansModelAppr1 = new JSONModel([]);
                this.getView().setModel(LoansModelAppr1, "LoansModelAppr1");
                // Approver 2 Loans table local model
                LoansModelAppr2 = new JSONModel([]);
                this.getView().setModel(LoansModelAppr2, "LoansModelAppr2");
                // Approver 3 Loans table local model
                LoansModelAppr3 = new JSONModel([]);
                this.getView().setModel(LoansModelAppr3, "LoansModelAppr3");
                // Approver 4 Loans table local model
                LoansModelAppr4 = new JSONModel([]);
                this.getView().setModel(LoansModelAppr4, "LoansModelAppr4");
                // Approver 5 Loans table local model
                LoansModelAppr5 = new JSONModel([]);
                this.getView().setModel(LoansModelAppr5, "LoansModelAppr5");
                // Approver 6 Loans table local model
                LoansModelAppr6 = new JSONModel([]);
                this.getView().setModel(LoansModelAppr6, "LoansModelAppr6");

                LoansListMDL = new JSONModel([]);
                this.getView().setModel(LoansListMDL, "LoansListMDL");

                // Visibility of Sections and Action Buttons
                aHandleVisibility = [
                    ["oGlobalModel", "/Approved", false],
                    ["oGlobalModel", "/Rejected", false],
                    ["oGlobalModel", "/Approver1", false],
                    ["oGlobalModel", "/Approver2", false],
                    ["oGlobalModel", "/Approver3", false],
                    ["oGlobalModel", "/Approver4", false],
                    ["oGlobalModel", "/Approver5", false],
                    ["oGlobalModel", "/Approver6", false],
                    ["oGlobalModel", "/GSanLetter", false],
                    ["oGlobalModel", "/GRelLetter", false],
                    ["oGlobalModel", "/WithdrawDetails", false],
                    ["oGlobalModel", "/GSanDrafLetter", false],
                ];
                that.fnHandleVisibility(aHandleVisibility);


                // Get Routing values from Parameters
                sReqId = oEvent.getParameter('arguments').RequestId,
                    sPernr = oEvent.getParameter('arguments').PfNo;

                // Backend OData Model for CRUD Operations
                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                // Read Call
                oBackEndModel.read("/ResignationSet(Reqid='" + sReqId + "',Pernr='" + sPernr + "')", {
                    urlParameters: {
                        "$expand": "Loans,Attachments,Approvers"
                    },
                    success: (that._fGetHeaderSetSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            // Visibility Function
            fnHandleVisibility: function (aParamsVisibility) {
                aParamsVisibility.map(function (aItemParm) {
                    that.getView().getModel(aItemParm[0]).setProperty(aItemParm[1], aItemParm[2]);
                })
                // Make global Array empty after visibility is handled
                aHandleVisibility = [];
            },

            _onAddTabRow: function (oEvent) {
                var Model = this.getView().getModel(TableModel).getData();
                Model.push({
                    "Reqid": sReqId,
                    "Pernr": sPernr,
                    "Lgart": "",
                    "Lgtxt": "",
                    "Applv": sCurrentApprovalLevel,
                    "Bankn": "",
                    "Lonty": "",
                    "Lonbr": "",
                    "Lbtxt": "",
                    "Osamt": "",
                    "Locmt": "",
                });
                this.getView().getModel(TableModel).setData(Model);
            },

            _onDeleteTabrow: function (oEvent) {
                var selectedItem = this.getView().byId(IdTableModel).getSelectedItem().getBindingContext(TableModel).getPath().split("/")[1];
                var oModel = this.getView().getModel(TableModel);
                var oData = oModel.getData();
                oData.splice(selectedItem, 1);
                this.getView().getModel(TableModel).setData(oData);
            },

            //Loans List - Table
            onLoansListChange_Level1: function (oEvt) {
                var Path = oEvt.getSource().getBindingContext("LoansModelAppr1").getPath();
                var sLoansText = (oEvt.getSource().getValue()).toString().trim();
                that.getView().byId("idLoansTable_Level1").getModel("LoansModelAppr1").setProperty(Path + "/Lgtxt", sLoansText);
            },
            onLoansListChange_Level2: function (oEvt) {
                var Path = oEvt.getSource().getBindingContext("LoansModelAppr2").getPath();
                var sLoansText = (oEvt.getSource().getValue()).toString().trim();
                that.getView().byId("idLoansTable_Level2").getModel("LoansModelAppr2").setProperty(Path + "/Lgtxt", sLoansText);
            },
            onLoansListChange_Level3: function (oEvt) {
                var Path = oEvt.getSource().getBindingContext("LoansModelAppr3").getPath();
                var sLoansText = (oEvt.getSource().getValue()).toString().trim();
                that.getView().byId("idLoansTable_Level3").getModel("LoansModelAppr3").setProperty(Path + "/Lgtxt", sLoansText);
            },
            onLoansListChange_Level4: function (oEvt) {
                var Path = oEvt.getSource().getBindingContext("LoansModelAppr4").getPath();
                var sLoansText = (oEvt.getSource().getValue()).toString().trim();
                that.getView().byId("idLoansTable_Level4").getModel("LoansModelAppr4").setProperty(Path + "/Lgtxt", sLoansText);
            },
            onLoansListChange_Level5: function (oEvt) {
                var Path = oEvt.getSource().getBindingContext("LoansModelAppr5").getPath();
                var sLoansText = (oEvt.getSource().getValue()).toString().trim();
                that.getView().byId("idLoansTable_Level5").getModel("LoansModelAppr5").setProperty(Path + "/Lgtxt", sLoansText);
            },

            // Read Call Success Function
            _fGetHeaderSetSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                // Set response to Requestor Form local Model
                that.getView().getModel("VrsModelRequestor").setData(oData);

                sap.ui.core.BusyIndicator.hide();

                // Set response to Requestor Form local Model
                that.getView().getModel("VrsModelRequestor").setData(oData);
                // Point No. 6 - Requestor Declaration
                // First declaration is always visible.
                // Second declaration is visible only when Early Relieving = Yes.

                var bEarlyRelieving = (
                    String(oData.Erlrq || "").trim().toLowerCase() === "yes"
                );

                // Visibility of Tab and setting CurrentApprover level
                if (oData.lv_flag4 == "X") {
                    that.getView().getModel("VrsModelRequestor").setProperty("/Alvlc", 6);
                    that.getView().getModel("VrsModelRequestor").setProperty("/Alvlt", 6);
                }
                if (oData.lv_flag3 == "X") {
                    that.getView().getModel("VrsModelRequestor").setProperty("/Alvlc", 6);
                    that.getView().getModel("VrsModelRequestor").setProperty("/Alvlt", 6);
                }

                aHandleVisibility = aHandleVisibility.concat([
                    ["oGlobalModel", "/ErldtReq", (oData.Erlrq == "Yes" ? true : false)]
                ]);

                // Requestor Tab Loans Table
                var LoanRequestor = oData.Loans.results.filter(function (row) {
                    if (row.Applv == 0) {
                        return row;
                    }
                });
                that.getView().getModel("LoansModelApplication").setData(LoanRequestor);

                TotAppLevel = oData.Alvlt;
                // Requestor Tab Attachment Table
                var AttachRequestor = oData.Attachments.results.filter(function (row) {
                    if (row.Applv == 0) {
                        return row;
                    }
                });

                that.getView().getModel("AttachModelRequestor").setData(AttachRequestor);
                sCurrentApprovalLevel = oData.Alvlc;
                if (oData.Alvlc >= 1) {

                    aHandleVisibility = aHandleVisibility.concat([
                        ["oGlobalModel", "/Approver1", true],
                        ["oGlobalModel", "/GSanDrafLetter", false],
                        ["oGlobalModel", "/ErldtA1", (oData.Approvers['results'][0].Erlrq == "Yes" ? true : false)],
                        ["oGlobalModel", "/EditA1Tab", (oData.Alvlc == 1 && oData.Rqsts != 'WP' ? true : false)],
                        ["oGlobalModel", "/LoanTableAppr1", (oData.Alvlc == 1 && oData.Rqsts != 'WP' ? "MultiSelect" : "None")],
                        ["oGlobalModel", "/AttachAddBtnA1", (oData.Alvlc == 1 && oData.Rqsts != 'WP' ? false : true)],
                        ["oGlobalModel", "/CheckBox1", (oData.Alvlc == 1 ? false : true)],
                        ["oGlobalModel", "/ECBox1", (oData.Alvlc == 1 ? true : false)],
                        ["oGlobalModel", "/WithdrawDetails", (oData.Rqsts == 'WP' ? true : false)]
                    ]);
                    that.getView().getModel("VrsModelAppr1").setData(oData.Approvers['results'][0]);

                    const LoanApprover1 = oData.Loans.results.filter(function (row) {
                        if (row.Applv == 1) {
                            return row;
                        }
                    });
                    that.getView().getModel("LoansModelAppr1").setData(LoanApprover1);
                    LoansModelAppr1.updateBindings();
                    LoansModelAppr1.refresh();
                    for (let i = 0; i < LoansModelAppr1.getData().length; i++) {
                        if (LoansModelAppr1.getData()[i].Lgart == "BOND") {
                            that.getView().byId("idLoansTable_Level1").getItems()[i].getCells()[1].setEnabled(false);
                            that.getView().byId("idLoansTable_Level1").getItems()[i].getCells()[2].setEnabled(false);
                            that.getView().byId("idLoansTable_Level1").getItems()[i].getCells()[3].setEnabled(false);
                            that.getView().byId("idLoansTable_Level1").getItems()[i].getCells()[4].setEnabled(false);
                            that.getView().byId("idLoansTable_Level1").getItems()[i].getCells()[5].setEnabled(false);
                            that.getView().byId("idLoansTable_Level1").getItems()[i].getCells()[0].setEnabled(false);
                        }
                    }

                    // Approver 1 tab Attachment Table
                    const AttachModelApprover1 = oData.Attachments.results.filter(function (row) {
                        if (row.Applv == 1) {
                            return row;
                        }
                    });
                    that.getView().getModel("AttachModelApprover1").setData(AttachModelApprover1);

                }
                if (oData.Alvlc >= 2 && oData.Alvlt != 2) {

                    aHandleVisibility = aHandleVisibility.concat([
                        ["oGlobalModel", "/Approver2", true],
                        ["oGlobalModel", "/ErldtA2", (oData.Approvers['results'][0].Erlrq == "Yes" ? true : false)],
                        ["oGlobalModel", "/EditA2Tab", (oData.Alvlc == 2 ? true : false)],
                        ["oGlobalModel", "/LoanTableAppr2", (oData.Alvlc == 2 ? "MultiSelect" : "None")],
                        ["oGlobalModel", "/AttachAddBtnA2", (oData.Alvlc == 2 ? false : true)],
                        ["oGlobalModel", "/CheckBox2", (oData.Alvlc == 2 ? false : true)],
                        ["oGlobalModel", "/ECBox2", (oData.Alvlc == 2 ? true : false)]
                    ]);

                    that.getView().getModel("VrsModelAppr2").setData(oData.Approvers['results'][1]);
                    const LoanApprover2 = oData.Loans.results.filter(function (row) {
                        if (row.Applv == 2) {
                            return row;
                        }
                    });
                    that.getView().getModel("LoansModelAppr2").setData(LoanApprover2);
                    LoansModelAppr2.updateBindings();
                    LoansModelAppr2.refresh();
                    for (let i = 0; i < LoansModelAppr2.getData().length; i++) {
                        if (LoansModelAppr2.getData()[i].Lgart == "BOND") {
                            that.getView().byId("idLoansTable_Level2").getItems()[i].getCells()[1].setEnabled(false);
                            that.getView().byId("idLoansTable_Level2").getItems()[i].getCells()[2].setEnabled(false);
                            that.getView().byId("idLoansTable_Level2").getItems()[i].getCells()[3].setEnabled(false);
                            that.getView().byId("idLoansTable_Level2").getItems()[i].getCells()[4].setEnabled(false);
                            that.getView().byId("idLoansTable_Level2").getItems()[i].getCells()[5].setEnabled(false);
                            that.getView().byId("idLoansTable_Level2").getItems()[i].getCells()[0].setEnabled(false);
                        }
                    }
                    // Approver 1 tab Attachment Table
                    const AttachModelApprover2 = oData.Attachments.results.filter(function (row) {
                        if (row.Applv == 2) {
                            return row;
                        }
                    });
                    that.getView().getModel("AttachModelApprover2").setData(AttachModelApprover2);

                }

                if (oData.Alvlc >= 3 && oData.Alvlt != 3) {

                    if (oData.lv_flag3 == "X") {
                        that.getView().byId("ObjectPageSection_Level3").setVisible(false);
                        that.getView().byId("ObjectPageSection_Level4").setVisible(false);
                        that.getView().byId("ObjectPageSection_Level5").setVisible(false);
                    } else {
                        aHandleVisibility = aHandleVisibility.concat([
                            ["oGlobalModel", "/Approver3", true],
                            ["oGlobalModel", "/ErldtA3", (oData.Approvers['results'][2].Erlrq == "Yes" ? true : false)],
                            ["oGlobalModel", "/EditA3Tab", (oData.Alvlc == 3 ? true : false)],
                            ["oGlobalModel", "/LoanTableAppr3", (oData.Alvlc == 3 ? "MultiSelect" : "None")],
                            ["oGlobalModel", "/AttachAddBtnA3", (oData.Alvlc == 3 ? false : true)],
                            ["oGlobalModel", "/CheckBox3", (oData.Alvlc == 3 ? false : true)],
                            ["oGlobalModel", "/ECBox3", (oData.Alvlc == 3 ? true : false)]
                        ]);

                        that.getView().getModel("VrsModelAppr3").setData(oData.Approvers['results'][2]);
                        const LoanApprover3 = oData.Loans.results.filter(function (row) {
                            if (row.Applv == 3) {
                                return row;
                            }
                        });
                        that.getView().getModel("LoansModelAppr3").setData(LoanApprover3);
                        LoansModelAppr3.updateBindings();
                        LoansModelAppr3.refresh();
                        for (let i = 0; i < LoansModelAppr3.getData().length; i++) {
                            if (LoansModelAppr3.getData()[i].Lgart == "BOND") {
                                // that.getView().byId("idLoansTable_Level3").getItems()[i].getCells()[1].setEnabled(false);
                                that.getView().byId("idLoansTable_Level3").getItems()[i].getCells()[1].setEnabled(false);
                                that.getView().byId("idLoansTable_Level3").getItems()[i].getCells()[2].setEnabled(false);
                                that.getView().byId("idLoansTable_Level3").getItems()[i].getCells()[3].setEnabled(false);
                                that.getView().byId("idLoansTable_Level3").getItems()[i].getCells()[4].setEnabled(false);
                                that.getView().byId("idLoansTable_Level3").getItems()[i].getCells()[5].setEnabled(false);
                                that.getView().byId("idLoansTable_Level3").getItems()[i].getCells()[0].setEnabled(false);
                            }
                        }
                        // Approver 3 tab Attachment Table
                        const AttachModelApprover3 = oData.Attachments.results.filter(function (row) {
                            if (row.Applv == 3) {
                                return row;
                            }
                        });
                        that.getView().getModel("AttachModelApprover3").setData(AttachModelApprover3);
                    }
                }
                if (oData.Alvlc >= 4 && oData.Alvlt != 4) {

                    if (oData.lv_flag4 == "X") {
                        that.getView().byId("ObjectPageSection_Level4").setVisible(false);
                        that.getView().byId("ObjectPageSection_Level5").setVisible(false);
                    } else {
                        aHandleVisibility = aHandleVisibility.concat([
                            ["oGlobalModel", "/Approver4", true],
                            ["oGlobalModel", "/ErldtA4", (oData.Approvers['results'][3].Erlrq == "Yes" ? true : false)],
                            ["oGlobalModel", "/EditA4Tab", (oData.Alvlc == 4 ? true : false)],
                            ["oGlobalModel", "/LoanTableAppr4", (oData.Alvlc == 4 ? "MultiSelect" : "None")],
                            ["oGlobalModel", "/AttachAddBtnA4", (oData.Alvlc == 4 ? false : true)],
                            ["oGlobalModel", "/CheckBox4", (oData.Alvlc == 4 ? false : true)],
                            ["oGlobalModel", "/ECBox4", (oData.Alvlc == 4 ? true : false)],
                        ]);


                        that.getView().getModel("VrsModelAppr4").setData(oData.Approvers['results'][3]);
                        const LoanApprover4 = oData.Loans.results.filter(function (row) {
                            if (row.Applv == 4) {
                                return row;
                            }
                        });
                        that.getView().getModel("LoansModelAppr4").setData(LoanApprover4);
                        LoansModelAppr4.updateBindings();
                        LoansModelAppr4.refresh();
                        for (let i = 0; i < LoansModelAppr4.getData().length; i++) {
                            if (LoansModelAppr4.getData()[i].Lgart == "BOND") {
                                that.getView().byId("idLoansTable_Level4").getItems()[i].getCells()[1].setEnabled(false);
                                that.getView().byId("idLoansTable_Level4").getItems()[i].getCells()[2].setEnabled(false);
                                that.getView().byId("idLoansTable_Level4").getItems()[i].getCells()[3].setEnabled(false);
                                that.getView().byId("idLoansTable_Level4").getItems()[i].getCells()[4].setEnabled(false);
                                that.getView().byId("idLoansTable_Level4").getItems()[i].getCells()[5].setEnabled(false);
                                that.getView().byId("idLoansTable_Level4").getItems()[i].getCells()[0].setEnabled(false);
                            }
                        }
                        // Approver 1 tab Attachment Table
                        const AttachModelApprover4 = oData.Attachments.results.filter(function (row) {
                            if (row.Applv == 4) {
                                return row;
                            }
                        });
                        that.getView().getModel("AttachModelApprover4").setData(AttachModelApprover4);
                    }
                }
                if (oData.Alvlc >= 5 && oData.Alvlt != 5) {

                    if (oData.lv_flag4 == "X") {
                        that.getView().byId("ObjectPageSection_Level4").setVisible(false);
                        that.getView().byId("ObjectPageSection_Level5").setVisible(false);
                    } else {
                        aHandleVisibility = aHandleVisibility.concat([
                            ["oGlobalModel", "/Approver5", true],
                            ["oGlobalModel", "/ErldtA5", (oData.Approvers['results'][4].Erlrq == "Yes" ? true : false)],
                            ["oGlobalModel", "/LoanTableAppr5", (oData.Alvlc == 5 ? "MultiSelect" : "None")],
                            ["oGlobalModel", "/AttachAddBtnA5", (oData.Alvlc == 5 ? false : true)],
                            ["oGlobalModel", "/EditA5Tab", (oData.Alvlc == 5 ? true : false)]
                        ]);

                        that.getView().getModel("VrsModelAppr5").setData(oData.Approvers['results'][4]);
                        const LoanApprover5 = oData.Loans.results.filter(function (row) {
                            if (row.Applv == 5) {
                                return row;
                            }
                        });
                        that.getView().getModel("LoansModelAppr5").setData(LoanApprover5);
                        LoansModelAppr5.updateBindings();
                        LoansModelAppr5.refresh();
                        for (let i = 0; i < LoansModelAppr5.getData().length; i++) {
                            if (LoansModelAppr5.getData()[i].Lgart == "BOND") {
                                that.getView().byId("idLoansTable_Level5").getItems()[i].getCells()[1].setEnabled(false);
                                that.getView().byId("idLoansTable_Level5").getItems()[i].getCells()[2].setEnabled(false);
                                that.getView().byId("idLoansTable_Level5").getItems()[i].getCells()[3].setEnabled(false);
                                that.getView().byId("idLoansTable_Level5").getItems()[i].getCells()[4].setEnabled(false);
                                that.getView().byId("idLoansTable_Level5").getItems()[i].getCells()[5].setEnabled(false);
                                that.getView().byId("idLoansTable_Level5").getItems()[i].getCells()[0].setEnabled(false);
                            }
                        }
                        // Approver 1 tab Attachment Table
                        const AttachModelApprover5 = oData.Attachments.results.filter(function (row) {
                            if (row.Applv == 5) {
                                return row;
                            }
                        });
                        that.getView().getModel("AttachModelApprover5").setData(AttachModelApprover5);
                    }
                }
                // if (oData.Alvlc >= 6) {
                if (oData.Alvlc == oData.Alvlt) {

                    if (oData.Rqsts == "WP") {
                        var tempBool = false;
                    } else {
                        tempBool = true;
                    }

                    aHandleVisibility = aHandleVisibility.concat([
                        ["oGlobalModel", "/Approver6", tempBool]
                    ]);

                    that.getView().getModel("VrsModelAppr6").setData(oData.Approvers['results'][5]);

                }
                that.fnHandleVisibility(aHandleVisibility);

                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                //Loan List (Table)
                var bFilters = [];
                bFilters.push(new sap.ui.model.Filter("Identifier1", sap.ui.model.FilterOperator.EQ, 'Loans'));

                //Loan List (Table) - Read call
                oBackEndModel.read("/ValueHelpSet()", {
                    filters: bFilters,
                    success: (that._fGetLoanListSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetLoanListSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("LoansListMDL").setData(oData.results);
            },

            // Request for Early Relieving Approver2
            onEarlyRelievingAction_Level1: function () {

                aHandleVisibility = aHandleVisibility.concat([
                    ["oGlobalModel", "/ErldtA1", (this.getView().getModel("VrsModelAppr1").getProperty("/Erlrq") == "Yes" ? true : false)]
                ]);

                that.fnHandleVisibility(aHandleVisibility);
            },

            onEarlyRelievingAction_Level2: function () {

                aHandleVisibility = aHandleVisibility.concat([
                    ["oGlobalModel", "/ErldtA2", (this.getView().getModel("VrsModelAppr2").getProperty("/Erlrq") == "Yes" ? true : false)]
                ]);

                that.fnHandleVisibility(aHandleVisibility);
            },

            onEarlyRelievingAction_Level3: function () {

                aHandleVisibility = aHandleVisibility.concat([
                    ["oGlobalModel", "/ErldtA3", (this.getView().getModel("VrsModelAppr3").getProperty("/Erlrq") == "Yes" ? true : false)]
                ]);

                that.fnHandleVisibility(aHandleVisibility);
            },

            onEarlyRelievingAction_Level4: function () {

                aHandleVisibility = aHandleVisibility.concat([
                    ["oGlobalModel", "/ErldtA4", (this.getView().getModel("VrsModelAppr4").getProperty("/Erlrq") == "Yes" ? true : false)]
                ]);

                that.fnHandleVisibility(aHandleVisibility);
            },

            onEarlyRelievingAction_Level5: function () {

                aHandleVisibility = aHandleVisibility.concat([
                    ["oGlobalModel", "/ErldtA5", (this.getView().getModel("VrsModelAppr5").getProperty("/Erlrq") == "Yes" ? true : false)]
                ]);

                that.fnHandleVisibility(aHandleVisibility);
            },



            // Section/Tab change 
            onChangeSection: function (oEvent) {
                var oTitle = oEvent.mParameters.section.mProperties.title;
                // var ActiveLevel;
                switch (oTitle) {
                    case "Requestor Application" || 'REQUESTOR APPLICATION':
                        ActiveLevel = 0;
                        break;
                    case "Immediate Supervisor" || "IMMEDIATE SUPERVISOR":
                        ActiveLevel = 1;
                        TableModel = "LoansModelAppr1";
                        IdTableModel = "idLoansTable_Level1";
                        ApproverCurrentModel = "VrsModelAppr1";
                        CheckBoxId = "idCheckBoxDeclareText_Level1";
                        break;
                    case "Approver 2" || "APPROVER 2":
                        ActiveLevel = 2;
                        TableModel = "LoansModelAppr2";
                        IdTableModel = "idLoansTable_Level2";
                        ApproverCurrentModel = "VrsModelAppr2";
                        CheckBoxId = "idCheckBoxDeclareText_Level2";
                        break;
                    case "Approver 3" || "APPROVER 3":
                        ActiveLevel = 3;
                        TableModel = "LoansModelAppr3";
                        IdTableModel = "idLoansTable_Level3";
                        ApproverCurrentModel = "VrsModelAppr3";
                        CheckBoxId = "idCheckBoxDeclareText_Level3";
                        break;
                    case "Approver 4" || "APPROVER 4":
                        ActiveLevel = 4;
                        TableModel = "LoansModelAppr4";
                        IdTableModel = "idLoansTable_Level4";
                        ApproverCurrentModel = "VrsModelAppr4";
                        CheckBoxId = "idCheckBoxDeclareText_Level4";
                        break;
                    case "Approver 5" || "APPROVER 5":
                        ActiveLevel = 5;
                        TableModel = "LoansModelAppr5";
                        IdTableModel = "idLoansTable_Level5";
                        ApproverCurrentModel = "VrsModelAppr5";
                        CheckBoxId = "";
                        break;
                    case "Complaince Approver" || "COMPLAINCE APPROVER":
                        ActiveLevel = 6;
                        TableModel = "LoansModelAppr6";
                        IdTableModel = "idLoansTable_Level6";
                        ApproverCurrentModel = "VrsModelAppr6";
                        CheckBoxId = "idCheckBoxDeclareText_Level6";
                        break;
                }

                if (sCurrentApprovalLevel == ActiveLevel) {
                    aHandleVisibility = aHandleVisibility.concat([
                        ["oGlobalModel", "/Approved", true],
                        ["oGlobalModel", "/Rejected", true],
                        ["oGlobalModel", "/GSanDrafLetter", true]
                    ]);
                    if (sCurrentApprovalLevel == TotAppLevel) {
                        aHandleVisibility = aHandleVisibility.concat([
                            ["oGlobalModel", "/GSanLetter", that.getView().getModel("VrsModelRequestor").getProperty("/Rqsts") !== "WP"],
                            ["oGlobalModel", "/GRelLetter", false],
                            ["oGlobalModel", "/GSanDrafLetter", false],
                        ]);
                    } else if (sCurrentApprovalLevel == TotAppLevel - 1) {
                        aHandleVisibility = aHandleVisibility.concat([
                            ["oGlobalModel", "/GSanLetter", that.getView().getModel("VrsModelRequestor").getProperty("/Rqsts") !== "WP"],
                            ["oGlobalModel", "/GSanLetter", false],
                            ["oGlobalModel", "/GRelLetter", false]
                        ]);
                    } else {
                        aHandleVisibility = aHandleVisibility.concat([
                            ["oGlobalModel", "/GSanLetter", false],
                            ["oGlobalModel", "/GRelLetter", false]
                        ]);
                    }
                    that.fnHandleVisibility(aHandleVisibility);
                } else if (sCurrentApprovalLevel != ActiveLevel) {
                    aHandleVisibility = aHandleVisibility.concat([
                        ["oGlobalModel", "/Approved", false],
                        ["oGlobalModel", "/Rejected", false],
                        ["oGlobalModel", "/GSanLetter", false],
                        ["oGlobalModel", "/GRelLetter", false],
                        ["oGlobalModel", "/GSanDrafLetter", false]
                    ]);
                    that.fnHandleVisibility(aHandleVisibility);
                }
                if (ActiveLevel == 6) {
                    TotAppLevel = 6;
                    // sCurrentApprovalLevel = 6;
                    ApproverCurrentModel = "VrsModelAppr6";
                    aHandleVisibility = aHandleVisibility.concat([
                        ["oGlobalModel", "/Approved", true],
                        ["oGlobalModel", "/Rejected", true],
                        ["oGlobalModel", "/GSanLetter", that.getView().getModel("VrsModelRequestor").getProperty("/Rqsts") !== "WP"],
                        ["oGlobalModel", "/GRelLetter", false],
                        ["oGlobalModel", "/GSanDrafLetter", false],

                    ]);
                    that.fnHandleVisibility(aHandleVisibility);
                }

                if (ActiveLevel == 1) {
                    aHandleVisibility = aHandleVisibility.concat([
                        ["oGlobalModel", "/GSanDrafLetter", false],
                    ]);
                    that.fnHandleVisibility(aHandleVisibility);
                }

                if (sCurrentApprovalLevel == TotAppLevel == ActiveLevel == 1) {
                    aHandleVisibility = aHandleVisibility.concat([
                        ["oGlobalModel", "/GRelLetter", false],
                    ]);
                    that.fnHandleVisibility(aHandleVisibility);
                }
            },

            _onChangeAmount: function (oEvt) {
                var Path = oEvt.getSource().getBindingContext(TableModel).getPath();
                var sAmt = (oEvt.getSource().getValue()).toString().trim();
                if (oEvt.getSource().getValue() !== "") {
                    that.getView().byId(IdTableModel).getModel(TableModel).setProperty(Path + "/Osamt", (parseFloat(sAmt).toFixed(2)));
                }
            },

            // _onChangeAmount_Level2: function (oEvt) {
            //     var Path = oEvt.getSource().getBindingContext(TableModel).getPath();
            //     var sAmt = (oEvt.getSource().getValue()).toString().trim();
            //     if (oEvt.getSource().getValue() !== "") {
            //         that.getView().byId(IdTableModel).getModel(TableModel).setProperty(Path + "/Osamt", (parseFloat(sAmt).toFixed(2)));
            //     }
            // },



            // Attachment Upload
            onAttachmentPress: function (oEvent) {

                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                // oEvent.getSource().removeAllItems(); //Not allowing multiple file upload

                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
                //  MessageToast.show("Event change triggered");
                var oModel = that.getView().getModel("AttachModelCurrent");
                // var oModelData = oModel.getData();

                sap.m.MessageToast.show("File Selected");
                that = this;
                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    this.handleFileSelect(oEvent);
                } else {
                    //alert('The File APIs are not fully supported in this browser.');
                }

            },
              handleFileSelect: function (evt) {

    var files = evt.getParameter("files") || [];
    var oAttachModel = this.getView().getModel("AttachModelCurrent");

    for (var i = 0; i < files.length; i++) {

        let file = files[i];
        let fname = file.name;
        let ftype = file.type;

        // Get file extension
        let sExtension = fname.split(".").pop().toLowerCase();

        // DOC and DOCX MIME type handling
        if (sExtension === "doc") {

            ftype = "application/msword";

        } else if (sExtension === "docx") {

            ftype =
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        }

        let reader = new FileReader();

        reader.onload = function (readerEvt) {

            var binaryString = readerEvt.target.result;
            var base64 = btoa(binaryString);

            // Existing attachment payload structure
            var xfdata = {
                Reqid: sReqId,
                Pernr: sPernr,
                Applv: sCurrentApprovalLevel,
                FileName: fname.toString(),
                MimeType: ftype.toString(),
                Value: base64
            };

            var aModelData = oAttachModel.getData() || [];

            aModelData.push(xfdata);

            // Notify JSONModel that attachment data changed
            oAttachModel.setData(aModelData);
        };

        reader.onerror = function () {
            MessageBox.error("Unable to read the selected attachment.");
        };

        // Read all supported file types
        reader.readAsBinaryString(file);
    }
},
            // handleFileSelect: function (evt) {
            //     var ftype1;
            //     var filedata = [];
            //     var j = 0;
            //     var files = evt.getParameters().files;

            //     for (var i = 0; i < files.length; i++) {
            //         let file = files[i];
            //         let reader = new FileReader();
            //         // var Linum = j;
            //         let fname = file.name;
            //         let ftype = file.type;

            //         // if (ftype === "image/jpeg") {
            //         //     ftype1 = "image/jpeg";
            //         // } else if (ftype === "application/kswps") {
            //         //     ftype1 = "application/pdf";
            //         // } else {
            //         ftype1 = ftype;
            //         // }
            //         reader.onload = function (readerEvt) {
            //             var binaryString;
            //             if (!readerEvt) {
            //                 binaryString = reader.content;
            //             } else {
            //                 binaryString = readerEvt.target.result;
            //             }
            //             var base64 = btoa(binaryString);
            //             var xfdata = {
            //                 Reqid: sReqId,
            //                 Pernr: sPernr,
            //                 Applv: sCurrentApprovalLevel,
            //                 FileName: fname.toString(),
            //                 MimeType: ftype.toString(),
            //                 Value: base64
            //             };
            //             var oModelData = that.getView().getModel("AttachModelCurrent").getData();
            //             // var oModelData = oModel.getData();
            //             oModelData.push(xfdata);

            //         };
            //         if (FileReader.prototype.readAsBinaryString === undefined) {
            //             FileReader.prototype.readAsBinaryString = function (
            //                 fileData) {
            //                 var binary = "";
            //                 var pt = this;
            //                 var reader = new FileReader();
            //                 reader.onload = function (readerEvt) {
            //                     var bytes = new Uint8Array(
            //                         reader.result);
            //                     var length = bytes.byteLength;
            //                     for (var i = 0; i < length; i++) {
            //                         binary += String.fromCharCode(bytes[i]);
            //                     }
            //                     pt.content = binary;
            //                     $(pt).trigger('onload');
            //                 };
            //                 reader.readAsArrayBuffer(fileData);
            //                 // excelContent.push(filedata);

            //             };
            //         }
            //         reader.readAsBinaryString(file);
            //         j = j + 1;
            //     }
            // },

            //Branch ValueHelp Set - Table
            onValueHelpLoanBranch: function (oEvent) {
                var Path = oEvent.getSource().getBindingContext(TableModel).getPath();
                this.theTokenInput = this.getView().byId(oEvent.getParameter("id"));
                this.aKeys = ["Zbbranch"];
                this.aDescr = ["ZbranchText"];
                var oValueHelpDialog = new ValueHelpDialog({
                    basicSearchText: "",
                    title: "Branch",
                    supportMultiselect: false,
                    supportRanges: false,
                    supportRangesOnly: false,
                    key: this.aKeys[0],
                    descriptionKey: this.aDescr[0],
                    stretch: sap.ui.Device.system.phone,
                    ok: function (oControlEvent) {
                        that.theTokenInput.setValue(oControlEvent.getParameters("tokens").tokens[0].getProperty("key"));

                        that.getView().getModel(TableModel).setProperty(Path + "/Lonbr", oControlEvent.getParameters("tokens").tokens[0].getProperty("key"));
                        that.getView().getModel(TableModel).setProperty(Path + "/Lbtxt", oControlEvent.getParameters("tokens").tokens[0].getProperty("text").split(" (")[0]);

                        oValueHelpDialog.close();
                    },
                    cancel: function (oControlEvent) {
                        oValueHelpDialog.close();
                    },

                    afterClose: function () {
                        oValueHelpDialog.destroy();
                    }
                });
                var oColModel = new sap.ui.model.json.JSONModel();
                oColModel.setData({
                    cols: [{
                        label: "Branch Code",
                        template: "Zbbranch"
                    }, {
                        label: "Branch Description",
                        template: "ZbranchText"
                    }]
                });
                oValueHelpDialog.getTable().setModel(oColModel, "columns");
                // oValueHelpDialog.getTable().setModel(this.getModel());
                oValueHelpDialog.getTable().setModel(this.getOwnerComponent().getModel());
                if (oValueHelpDialog.getTable().bindRows) {
                    oValueHelpDialog.getTable().bindRows("/ZhrSrchBranchSet", null, null);
                }
                var oFilterBar = new sap.ui.comp.filterbar.FilterBar({
                    advancedMode: true,
                    filterBarExpanded: false,
                    showGoOnFB: false,
                    searchEnabled: true,
                    showFilterConfiguration: false,
                    useToolbar: true
                });
                if (oFilterBar.setBasicSearch) {
                    oFilterBar.setBasicSearch(new sap.m.SearchField({
                        showSearchButton: true,
                        placeholder: "Enter Branch",
                        liveChange: function (event) {
                            var sValue = event.getParameters().newValue;
                            if (isNaN(sValue)) {
                                var oFilter1 = new sap.ui.model.Filter("ZbranchText", "Contains", (event.getSource().getValue()));
                            } else {
                                var oFilter1 = new sap.ui.model.Filter("Zbbranch", "Contains", (event.getSource().getValue()));
                            }
                            var bindingInfo = oValueHelpDialog.getTable().getBinding("rows");
                            var oFilterArray = new sap.ui.model.Filter([oFilter1], false);
                            bindingInfo.filter([oFilterArray]);
                        }
                    }));
                }
                oValueHelpDialog.setFilterBar(oFilterBar);
                oValueHelpDialog.open();
                oValueHelpDialog.update();
            },

            onValidate: function () {
                var ValidateFlag = false;
                var label;
                var missingFields = "";

                if (ActiveLevel != TotAppLevel) { // && payload.Rqsts != 'WP') {

                    var arr = [
                        "/Incom",
                        "/Vicom",
                        "/Dmcom",
                        "/Comnt"
                        // "/Diade"
                    ];

                    if (that.getView().getModel(ApproverCurrentModel).getProperty("/Diast") != "NA") {
                        arr.push("/Diade");
                    }

                    for (let i = 0; i < arr.length; i++) {
                        var item = arr[i];
                        var value = that.getView().getModel(ApproverCurrentModel).getProperty(item);
                        if (value == null || value === "") {
                            switch (item) {
                                case "/Incom":
                                    label = 'Inspection Comments';
                                    break;
                                case "/Vicom":
                                    label = 'Vigilence Comments';
                                    break;
                                case "/Dmcom":
                                    label = 'DM Cell Comments';
                                    break;
                                case "/Comnt":
                                    label = 'Recommending Authority Comments';
                                    break;
                                case "/Diade":
                                    label = 'Disciplinary Action Details';
                                    break;
                                default:
                                    break;
                            }
                            missingFields += "- " + label + "\n";
                            ValidateFlag = true;
                        }
                    }

                    // Optional: Table validation block
                    /*
                    var table = this.getView().byId(IdTableModel).getModel(TableModel).getData();
                    if (table.length > 0) {
                        for (var i = 0; i < table.length; i++) {
                            if (table[i].Lgart !== "BOND") {
                                if ((table[i].Lgart == "") || (table[i].Osamt == "") || (table[i].Locmt == "")) {
                                    ValidateFlag = true;
                                    missingFields += "- Loans Row No " + (i + 1) + "\n";
                                }
                            }
                        }
                    }
                    */
                }

                var checkboxError = false;
                if (CheckBoxId !== "") {
                    var oCheckBox = this.getView().byId(CheckBoxId).getSelected();
                    if (!oCheckBox) {
                        checkboxError = true;
                        this.getView().byId(CheckBoxId).setValueState("Error");
                    }
                }

                // Added on 03.10.2025 (Adii)
                if (ValidateFlag || checkboxError) {
                    var fullMsg = "";
                    if (ValidateFlag && checkboxError) {
                        fullMsg = "Please enter all mandatory fields and select the declaration checkbox to submit the request.";
                    } else if (ValidateFlag) {
                        fullMsg = "Please enter all mandatory fields to submit the request.";
                    } else if (checkboxError) {
                        fullMsg = "Please select the declaration checkbox to submit the request.";
                    }

                    sap.m.MessageBox.error(fullMsg, {
                        title: "Error",
                        details: ValidateFlag ? missingFields : undefined
                    });
                    return false;
                }

                return true;
            },

            //Payload fn...
            fnPayloadCon: function (value) {

                payload = VrsModelRequestor.getData();
                // Current Approver Data
                let aApproversData = [];
                if (ActiveLevel == 6) {
                    aApproversData = payload.Approvers.results;
                    payload.Approvers.results = aApproversData;
                } else {
                    aApproversData = payload.Approvers.results.filter(function (row) {
                        if (row.Applv != sCurrentApprovalLevel) {
                            return row;
                        }
                    });
                    let sApproverCurrentData = that.getView().getModel(ApproverCurrentModel).getData()
                    aApproversData.push(sApproverCurrentData);
                    payload.Approvers.results = aApproversData;
                }
                // Loans Table
                let aLoansFinal = [];
                aLoansFinal = payload.Loans.results.filter(function (row) {
                    if (row.Applv != sCurrentApprovalLevel) {
                        return row;
                    }
                });

                // Get Current level approval Loan table data.
                aLoansFinal = aLoansFinal.concat(that.getView().getModel(TableModel).getData());
                payload.Loans.results = aLoansFinal;

                let aAttachFinal = payload.Attachments.results.filter(function (row) {
                    if (row.Applv !== sCurrentApprovalLevel) {
                        return row;
                    }
                });

                // Get Current level approval Loan table data.
                //aAttachFinal = aAttachFinal.concat(AttachModelCurrent.getData());
                var aCurrent = AttachModelCurrent.getData();
                var oUC = that.getView().findAggregatedObjects(true, function (o) {
                    return o.isA("sap.m.UploadCollection") &&
                        o.getBindingInfo("items") &&
                        o.getBindingInfo("items").model === "AttachModelApprover" + sCurrentApprovalLevel;
                })[0];
                if (oUC) {
                    var aShownNames = oUC.getItems().map(function (i) {
                        return i.getFileName();
                    });
                    aCurrent = aCurrent.filter(function (f) {
                        return aShownNames.indexOf(f.FileName) !== -1;
                    });
                }
                aAttachFinal = aAttachFinal.concat(aCurrent);
                payload.Attachments.results = aAttachFinal;

                // Status
                payload.Apsts = value;

            },
            // Declaration PDF Download
        // Download Declaration Word Document
onLinkPress: function () {

    var oController = this;

    var oModel = this.getOwnerComponent().getModel();

    var oRequestorModel = this.getView()
        .getModel("VrsModelRequestor");

    var oData = oRequestorModel.getData();

    var aAttachments = [];

    if (oData.Attachments && oData.Attachments.results) {
        aAttachments = oData.Attachments.results;
    }

    // Find Declaration document from backend response
    var oDeclaration = aAttachments.find(function (oAttachment) {

        var sFileName = (oAttachment.FileName || "").toUpperCase();

        return sFileName.indexOf("RESIGNATION_FORMAT") !== -1;

    });

    if (!oDeclaration) {

        MessageBox.error(
            "Declaration document is not available in the backend response.",
            {
                title: "Document Not Found"
            }
        );

        return;
    }

    // Validate backend keys
    if (!oDeclaration.Reqid ||
        !oDeclaration.Pernr ||
        !oDeclaration.FileName ||
        oDeclaration.Applv === undefined ||
        oDeclaration.Applv === null) {

        MessageBox.error(
            "Declaration document key details are incomplete."
        );

        return;
    }

    // Create OData URL dynamically
    var sPath = oModel.createKey("/AttachmentSet", {

        Reqid: oDeclaration.Reqid,
        Pernr: oDeclaration.Pernr,
        FileName: oDeclaration.FileName,
        Applv: Number(oDeclaration.Applv)

    });

    var sServiceUrl = oModel.sServiceUrl.replace(/\/$/, "");

    var sDownloadUrl = sServiceUrl + sPath + "/$value";

    // Download Word document
    window.open(sDownloadUrl, "_blank");

},
            onPress: function (oEvent) {

                var value;
                var that = this;

                // Keep existing mandatory validations
                if (this.onValidate()) {

                    // APPROVE BUTTON
                    if (oEvent.getSource().getText() == "Approve") {

                        // Attachment validation only for Immediate Supervisor
                        if (ActiveLevel == 1) {

                            var oAttachModel = this.getView()
                                .getModel("AttachModelApprover1");

                            var aExistingAttachments = oAttachModel ?
                                oAttachModel.getData() : [];

                            var oCurrentAttachModel = this.getView()
                                .getModel("AttachModelCurrent");

                            var aNewAttachments = oCurrentAttachModel ?
                                oCurrentAttachModel.getData() : [];

                            var bHasAttachment =
                                (Array.isArray(aExistingAttachments) &&
                                    aExistingAttachments.length > 0) ||
                                (Array.isArray(aNewAttachments) &&
                                    aNewAttachments.length > 0);

                            if (!bHasAttachment) {

                                MessageBox.error(
                                    "Please attach the attachment before approving the request.", {
                                        title: "Attachment Required"
                                    }
                                );

                                return;
                            }
                        }

                        // Confirmation popup
                        MessageBox.confirm(
                            "Have you downloaded the Declaration file and uploaded the required attachment?", {
                                title: "Declaration Confirmation",

                                actions: [
                                    MessageBox.Action.YES,
                                    MessageBox.Action.NO
                                ],

                                emphasizedAction: MessageBox.Action.YES,

                                onClose: function (oAction) {

                                    if (oAction === MessageBox.Action.YES) {

                                        // Existing approval functionality
                                        value = "A";

                                        that.fnPayloadCon(value);

                                        that.onUpdate();
                                    }
                                }
                            }
                        );

                    }

                    // REJECT BUTTON - UNCHANGED
                    else if (oEvent.getSource().getText() == "Reject") {

                        value = "R";

                        this.fnPayloadCon(value);

                        this.onUpdate();

                    }

                    // GENERATE SANCTION LETTER - UNCHANGED
                    else if (oEvent.getSource().getText() == "Generate Sanction Letter") {

                        value = "S";

                        this.fnPayloadCon(value);

                        this.onGenerate();

                    }

                    // GENERATE RELIEVING LETTER - UNCHANGED
                    else if (oEvent.getSource().getText() == "Generate Relieving Letter") {

                        value = "L";

                        this.fnPayloadCon(value);

                        this.onGenerate();

                    }

                    // GENERATE DRAFT SANCTION LETTER - UNCHANGED
                    else if (
                        oEvent.getSource().getText() ==
                        "Generate Draft Sanction Letter"
                    ) {

                        value = "S";

                        this.fnPayloadCon(value);

                        this.onGenerate();
                    }
                }
            },
            //Event fn for button press...
            // onPress: function (oEvent) {
            //     var value;
            //     if (this.onValidate()) {
            //         // that.getView().byId("idBtnApprove").setEnabled(false);
            //         if (oEvent.getSource().getText() == "Approve") {
            //             value = "A";
            //             this.fnPayloadCon(value);
            //             this.onUpdate();
            //         } else if (oEvent.getSource().getText() == "Reject") {
            //             value = "R";
            //             this.fnPayloadCon(value);
            //             this.onUpdate();
            //         } else if (oEvent.getSource().getText() == "Generate Sanction Letter") {
            //             value = "S"; //Sanction Letter
            //             this.fnPayloadCon(value);
            //             this.onGenerate();
            //         } else if (oEvent.getSource().getText() == "Generate Relieving Letter") {
            //             value = "L"; //Relieving Letter
            //             this.fnPayloadCon(value);
            //             this.onGenerate();
            //         } else if (oEvent.getSource().getText() == "Generate Draft Sanction Letter") {
            //             value = "S"; //Relieving Letter
            //             this.fnPayloadCon(value);
            //             this.onGenerate();
            //         }
            //     }
            // },

            //Fn for get call to generate letters...
            onGenerate: function () {
                var oBackEndModel = this.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create("/ResignationSet", payload, {
                    success: (that._fGetGenerateSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetGenerateSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                // window.open(oData.URI,'_parent');
                window.open(oData.URI);
            },

            //Fn for create call to approve and reject ...
            onUpdate: function () {

                var oBackEndModel = this.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create("/ResignationSet", payload, {
                    success: (that._fGetApproveSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },


            _fGetApproveSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                if (response.statusCode == "201") {
                    // that.getView().byId("idBtnApprove").setEnabled(true);
                    if (oData.Apsts == 'A') {
                        sap.m.MessageBox.success("Request has been Approved", {
                            title: "Success",
                            actions: [sap.m.MessageBox.Action.OK],
                            emphasizedAction: sap.m.MessageBox.Action.OK,
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    that.getOwnerComponent().getRouter().navTo("RouteView1");
                                }
                            }
                        });
                    } else {
                        sap.m.MessageBox.success("Request has been Rejected", {
                            title: "Success",
                            actions: [sap.m.MessageBox.Action.OK],
                            emphasizedAction: sap.m.MessageBox.Action.OK,
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    that.getOwnerComponent().getRouter().navTo("RouteView1");
                                }
                            }
                        });
                    }
                } else {
                    var sMsg = "Error occured at backend: unable to update";
                    sap.m.MessageBox.error(sMsg, {
                        title: "Error"
                    });
                }
            },

            onattachItemOpen: function (oEvent) {

                var oSource = oEvent.getSource();

                var oContext =
                    oSource.getBindingContext("AttachModelRequestor") ||
                    oSource.getBindingContext("AttachModelApprover1") ||
                    oSource.getBindingContext("AttachModelApprover2") ||
                    oSource.getBindingContext("AttachModelApprover3") ||
                    oSource.getBindingContext("AttachModelApprover4") ||
                    oSource.getBindingContext("AttachModelApprover5");

                if (!oContext) {
                    sap.m.MessageBox.error("Binding context not found");
                    return;
                }

                var attachmentItem = oContext.getObject();
                var Media = attachmentItem.__metadata.media_src;
                var attachmentURI = Media.substring(Media.indexOf("/sap/"), Media.length);

                window.open(attachmentURI);
            },
            // onattachItemOpen: function (oEvent) {
            //     let attachmentItem = oEvent.getSource().getBindingContext("AttachModelApprover1").getObject();
            //     let Media = attachmentItem.__metadata.media_src;
            //     let attachmentURI = Media.substring(Media.indexOf("/sap/"), Media.length);
            //     window.open(attachmentURI);
            // },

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

            //Disciplinary Action Status Level1
            onDisciplinaryAction: function () {
                var selDisciplinaryAction = this.getView().byId("idDisciplinaryAction").getSelectedKey();
                if (selDisciplinaryAction == "NA") {
                    this.getView().byId("idDisciplinaryText").setVisible(false);
                } else { //Contemplated, Initiated, Pending
                    this.getView().byId("idDisciplinaryText").setVisible(true);
                }
            },

            //Disciplinary Action Status Level2
            onDisciplinaryAction2: function () {
                var selDisciplinaryAction = this.getView().byId("idDisciplinary2Action").getSelectedKey();
                if (selDisciplinaryAction == "NA") {
                    this.getView().byId("idDisciplinaryText_Level2").setVisible(false);
                } else { //Contemplated, Initiated, Pending
                    this.getView().byId("idDisciplinaryText_Level2").setVisible(true);
                }
            },

            //Disciplinary Action Status Level3
            onDisciplinaryAction3: function () {
                var selDisciplinaryAction = this.getView().byId("idDisciplinary3Action").getSelectedKey();
                if (selDisciplinaryAction == "NA") {
                    this.getView().byId("idDisciplinaryText_Level3").setVisible(false);
                } else { //Contemplated, Initiated, Pending
                    this.getView().byId("idDisciplinaryText_Level3").setVisible(true);
                }
            },

            //Disciplinary Action Status Level4
            onDisciplinaryAction4: function () {
                var selDisciplinaryAction = this.getView().byId("idDisciplinary4Action").getSelectedKey();
                if (selDisciplinaryAction == "NA") {
                    this.getView().byId("idDisciplinaryText_Level4").setVisible(false);
                } else { //Contemplated, Initiated, Pending
                    this.getView().byId("idDisciplinaryText_Level4").setVisible(true);
                }
            },
            //Disciplinary Action Status Level5
            onDisciplinaryAction5: function () {
                var selDisciplinaryAction = this.getView().byId("idDisciplinary5Action").getSelectedKey();
                if (selDisciplinaryAction == "NA") {
                    this.getView().byId("idDisciplinaryText_Level5").setVisible(false);
                } else { //Contemplated, Initiated, Pending
                    this.getView().byId("idDisciplinaryText_Level5").setVisible(true);
                }
            }

        });
    });