sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "zbreimbursement7in1/model/formatter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageBox, formatter) {
        "use strict";
        var that, BDFHeaderLocalMDL, BDFLocalMDL, BDFDetailsMDL, BDEExpenseMDL, TravelExpenseMDL, UniformExpenseMDL, oServiceModel, BDFClaimHistoryModel, sPernr, sOthersPerrn, ClaimDate, excelContent, sReqId;
        return Controller.extend("zbreimbursement7in1.controller.BDFReim", {
            formatter: formatter,
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("BDFReim").attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function () {
                that = this;

                BDFHeaderLocalMDL = new JSONModel();
                this.getView().setModel(BDFHeaderLocalMDL, "BDFHeaderLocalMDL");
                // BDFHeaderLocalMDL.setSizeLimit("10000");

                BDFLocalMDL = new JSONModel();
                this.getView().setModel(BDFLocalMDL, "BDFLocalMDL");
                // BDFLocalMDL.setSizeLimit("10000");

                BDFDetailsMDL = new JSONModel();
                this.getView().setModel(BDFDetailsMDL, "BDFDetailsMDL");

                BDEExpenseMDL = new JSONModel([]);
                BDEExpenseMDL.setData([{
                    "ExpenseDate": "",
                    "ExpenseAmount": "",
                }]);
                this.getView().setModel(BDEExpenseMDL, "BDEExpenseMDL");

                TravelExpenseMDL = new JSONModel([]);
                TravelExpenseMDL.setData([{
                    "ExpenseDate": "",
                    "ExpenseAmount": "",
                }]);
                this.getView().setModel(TravelExpenseMDL, "TravelExpenseMDL");


                UniformExpenseMDL = new JSONModel();
                UniformExpenseMDL.setData([{
                    "ExpenseDate": "",
                    "ExpenseAmount": "",
                }]);
                this.getView().setModel(UniformExpenseMDL, "UniformExpenseMDL");


                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel("BDFoData");

                //Claim History
                var sEmptyUC = [];
                BDFClaimHistoryModel = new JSONModel([]);
                BDFClaimHistoryModel.setData(sEmptyUC);
                this.getView().setModel(BDFClaimHistoryModel, "BDFClaimHistoryModel");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);
                
                // sPernr = "33336"; //24234
                
                sOthersPerrn = "";
                this.getView().getModel("BDFLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("BDFLocalMDL").setProperty("/exitFullScreen", false);
                this.getView().getModel("BDFLocalMDL").setProperty("/enable", false);
                this.getView().getModel("BDFLocalMDL").setProperty("/CreateReq", false);
                this.getView().getModel("BDFLocalMDL").setProperty("/SubmitVisible", false);

                //Setting Date Range
                this._MonthVisiblity();

                // var aFilters = [];
                // aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                var oBackEndModel = this.getOwnerComponent().getModel("BDFoData");
                sap.ui.core.BusyIndicator.show();

                //Displaying Header details
                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "')", {
                    // filters: aFilters,
                    success: (that._fGetBDFHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            //handling full screen layout
            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                // oGlobalModel = this.getView().getModel("oGlobalModel");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("BDFLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("BDFLocalMDL").setProperty("/exitFullScreen", true);
                // this.getOwnerComponent().getRouter().navTo("tourReq");
            },

            //handling two column layout
            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("BDFLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("BDFLocalMDL").setProperty("/exitFullScreen", false);

            },

            //close button will appear on mobile device - for master-detail navigation
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            //Header 
            _fGetBDFHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("BDFHeaderLocalMDL").setData(oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("BDFHeaderLocalMDL").getProperty("/Pernr");
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("BDFHeaderLocalMDL").setProperty("/Pernr", HeaderPF);

                if (oData.Empgrp == "P") {
                    if (oData.EmpSubgrp == "SU" || oData.EmpSubgrp == "CL" || oData.EmpSubgrp == "SP" || oData.EmpSubgrp == "PT") {
                        that.getView().getModel("BDFLocalMDL").setProperty("/enable", true);
                    }
                    else {

                        that.getView().getModel("BDFLocalMDL").setProperty("/enable", false);
                        that.getView().getModel("BDFLocalMDL").setProperty("/CreateReq", false);
                        that.getView().getModel("BDFLocalMDL").setProperty("/SubmitVisible", false);
                    }
                }

            },

            onPressSwitchUser: function () {
                if (!this._idOpenDialogSwitchuser) {
                    this._idOpenDialogSwitchuser = sap.ui.xmlfragment(
                        "zbreimbursement7in1.Fragment.SwitchUser", this);
                    this.getView().addDependent(this._idOpenDialogSwitchuser);
                }
                this._idOpenDialogSwitchuser.open();
            },

            onPressOKSwitchUser: function () {
                sOthersPerrn = sap.ui.getCore().byId("idOthersPerrn").getValue();
                if (sOthersPerrn.trim() !== "") {
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this._idOpenDialogSwitchuser.close();
                    this.resetPageData();
                    // subType = this.getView().byId("idIllnessTypeSelect").getSelectedKey();
                    sap.ui.getCore().byId("idOthersPerrn").setValue("");
                } else {
                    sap.m.MessageToast.show("Enter Employee Number")
                }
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

                BDEExpenseMDL.setData([{
                    "ExpenseDate": null,
                    "ExpenseAmount": "",
                }]);

                TravelExpenseMDL.setData([{
                    "ExpenseDate": null,
                    "ExpenseAmount": "",
                }]);

                UniformExpenseMDL.setData([{
                    "ExpenseDate": null,
                    "ExpenseAmount": "",
                }]);

                if (sOthersPerrn !== "") {
                    var oBackEndModel = this.getOwnerComponent().getModel("BDFoData");
                    sap.ui.core.BusyIndicator.show();

                    //Displaying Header details
                    oBackEndModel.read("/HeaderSet(Pernr='" + sOthersPerrn + "')", {
                        // filters: aFilters,
                        success: (that._fGetBDFHeaderSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                    this._MonthVisiblity();
                }
                else {
                    var oBackEndModel = this.getOwnerComponent().getModel("BDFoData");
                    sap.ui.core.BusyIndicator.show();

                    //Displaying Header details
                    oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "')", {
                        // filters: aFilters,
                        success: (that._fGetBDFHeaderSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                    this._MonthVisiblity();
                }
            },

            onPressCancelSwitchUser: function () {
                sap.ui.getCore().byId("idOthersPerrn").setValue("");
                this._idOpenDialogSwitchuser.close();
            },

            onSelectMonthYear: function () {
                var sSelDate = this.getView().byId("idMonYear").getValue();
                this.getView().getModel("BDFLocalMDL").setProperty("/CreateReq", true);
                this.getView().getModel("BDFLocalMDL").setProperty("/SubmitVisible", true);

                ClaimDate = sSelDate.split('-')[1] + "-" + sSelDate.split('-')[0] + '-01' + 'T10:00:00';
                var CD = encodeURIComponent(ClaimDate.trim());
                that.getEligibilityDetails(CD);
                that._BDFExpenseDateMonthVisibility();
            },

            getEligibilityDetails: function (CD) {
                var oBackEndModel = this.getOwnerComponent().getModel("BDFoData");
                sap.ui.core.BusyIndicator.show();
                ClaimDate = "datetime'" + CD + "'";

                //Displaying Eligibility details
                oBackEndModel.read("/BDFRequestSet(Pernr='" + sPernr + "',RequestNo='',OtherPf='" + sOthersPerrn + "',ClaimDate=" + ClaimDate + ")", {
                    // oBackEndModel.read("/BDFRequestSet(Pernr='" + sPernr + "',RequestNo='',OtherPf='" + sOthersPerrn + "',ClaimDate=datetime'" + ClaimDate + "')", {
                    // filters: aFilters,
                    success: (that._fGetEligibilityDetailsSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetEligibilityDetailsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("BDFDetailsMDL").setData(oData);
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("BDFLocalMDL").setProperty("/enable", true);
                // that._dialog.close();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                if (sMsg == "You are not eligible for BDE Reimbursement.") {
                    that.getView().getModel("BDFLocalMDL").setProperty("/MonthYearVisible", false);
                }
                sap.m.MessageBox.error(sMsg);
            },

            //Selction Month Logic
            _MonthVisiblity: function () {
                var date = new Date(); //new Date('2022', '1', '27')
                this.getView().getModel("BDFLocalMDL").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth(), date.getDate()));

                //setting Date Range
                if ((date.getFullYear() == 2022) && (date.getMonth() == 0 || date.getMonth() == 1 || date.getMonth() == 2)) { //2022 - Jan,Feb,Mar
                    if (date.getMonth() == 0) { //2022-Jan
                        this.getView().getModel("BDFLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth(), '01'));
                        this.byId("idMonYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth(), '01'));
                    }
                    if (date.getMonth() == 1) { //2022-Feb
                        this.getView().getModel("BDFLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 1, '01'));
                        this.byId("idMonYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 1, '01'));
                    }
                    if (date.getMonth() == 2) { //2022-Mar
                        this.getView().getModel("BDFLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 2, '01'));
                        this.byId("idMonYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 2, '01'));
                    }
                } else {
                    if (date.getMonth() == 3) { //Apr
                        this.getView().getModel("BDFLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 3, '01'));
                        this.byId("idMonYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 3, '01'));
                    } else if (date.getMonth() == 4) { //May
                        this.getView().getModel("BDFLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 1, '01'));
                        this.byId("idMonYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 1, '01'));
                    } else if (date.getMonth() == 5) { //June
                        this.getView().getModel("BDFLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 2, '01'));
                        this.byId("idMonYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 2, '01'));
                    } else if (date.getMonth() == 6) { //July
                        this.getView().getModel("BDFLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 3, '01'));
                        this.byId("idMonYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 3, '01'));
                    } else if (date.getMonth() == 7) { //Aug
                        this.getView().getModel("BDFLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 4, '01'));
                        this.byId("idMonYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 4, '01'));
                    } else if (date.getMonth() == 8) { //Sep
                        this.getView().getModel("BDFLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 5, '01'));
                        this.byId("idMonYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 5, '01'));
                    } else if (date.getMonth() == 9) { //Oct
                        this.getView().getModel("BDFLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 6, '01'));
                        this.byId("idMonYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 6, '01'));
                    } else if (date.getMonth() == 10) { //Nov
                        this.getView().getModel("BDFLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 7, '01'));
                        this.byId("idMonYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 7, '01'));
                    } else if (date.getMonth() == 11) { //Dec
                        this.getView().getModel("BDFLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 8, '01'));
                        this.byId("idMonYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 8, '01'));
                    } else if (date.getMonth() == 0) { //Jan
                        this.getView().getModel("BDFLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 9, '01'));
                        this.byId("idMonYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 9, '01'));
                    } else if (date.getMonth() == 1) { //Feb
                        this.getView().getModel("BDFLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 10, '01'));
                        this.byId("idMonYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 10, '01'));
                    } else if (date.getMonth() == 2) { //Mar
                        this.getView().getModel("BDFLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 11, '01'));
                        this.byId("idMonYear").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 11, '01'));
                    }
                }
            },

            _BDFExpenseDateMonthVisibility: function () {
                var sTodayDate = new Date(), maxBDEExpenseDate1,
                    sSelectedMonthYear = this.getView().byId("idMonYear").getValue(),
                    sSelectedMonth = Number(sSelectedMonthYear.split('-')[0]) - 1,
                    sSelectedYear = sSelectedMonthYear.split('-')[1],
                    sminBDEExpDate = this.getView().getModel("BDFLocalMDL").getProperty("/minDateMonthYr");

                if (sTodayDate.getFullYear() == sSelectedYear && sTodayDate.getMonth() == sSelectedMonth) {
                    this.getView().getModel("BDFLocalMDL").setProperty("/maxBDEExpenseDate", new Date());
                    this.getView().getModel("BDFLocalMDL").setProperty("/minBDEExpenseDate", sminBDEExpDate);
                    this.getView().getModel("BDFLocalMDL").setProperty("/BDEExpenseInitialDate", new Date());
                } else {
                    if (sSelectedMonth == "0" || sSelectedMonth == "2" || sSelectedMonth == "4" ||
                        sSelectedMonth == "6" || sSelectedMonth == "7" || sSelectedMonth == "9" ||
                        sSelectedMonth == "11") { //Jan Mar May Jul Aug Oct Dec
                        this.getView().getModel("BDFLocalMDL").setProperty("/maxBDEExpenseDate", new Date(sSelectedYear, sSelectedMonth, '31'));
                        this.getView().getModel("BDFLocalMDL").setProperty("/minBDEExpenseDate", new Date(sminBDEExpDate));
                        maxBDEExpenseDate1 = this.getView().getModel("BDFLocalMDL").getProperty("/maxBDEExpenseDate");
                        this.getView().getModel("BDFLocalMDL").setProperty("/BDEExpenseInitialDate", maxBDEExpenseDate1);
                    } else if (sSelectedMonth == "3" || sSelectedMonth == "5" || sSelectedMonth == "8" ||
                        sSelectedMonth == "10") { //Apr Jun Sep Nov
                        this.getView().getModel("BDFLocalMDL").setProperty("/maxBDEExpenseDate", new Date(sSelectedYear, sSelectedMonth, '30'));
                        this.getView().getModel("BDFLocalMDL").setProperty("/minBDEExpenseDate", sminBDEExpDate);
                        // this.byId("idExpDate").setInitialFocusedDateValue(new Date(sSelectedYear, sSelectedMonth, '01'));
                        maxBDEExpenseDate1 = this.getView().getModel("BDFLocalMDL").getProperty("/maxBDEExpenseDate");
                        this.getView().getModel("BDFLocalMDL").setProperty("/BDEExpenseInitialDate", maxBDEExpenseDate1);
                    } else if (Number(sSelectedYear) % 4 == 0 && sSelectedMonth == "1") { //Leap Year - Feb
                        this.getView().getModel("BDFLocalMDL").setProperty("/maxBDEExpenseDate", new Date(sSelectedYear, sSelectedMonth, '29'));
                        this.getView().getModel("BDFLocalMDL").setProperty("/minBDEExpenseDate", sminBDEExpDate);
                        // this.byId("idExpDate").setInitialFocusedDateValue(new Date(sSelectedYear, sSelectedMonth, '01'));
                        maxBDEExpenseDate1 = this.getView().getModel("BDFLocalMDL").getProperty("/maxBDEExpenseDate");
                        this.getView().getModel("BDFLocalMDL").setProperty("/BDEExpenseInitialDate", maxBDEExpenseDate1);
                    } else if (Number(sSelectedYear) % 4 !== 0 && sSelectedMonth == "1") { //Non Leap Year - Feb
                        this.getView().getModel("BDFLocalMDL").setProperty("/maxBDEExpenseDate", new Date(sSelectedYear, sSelectedMonth, '28'));
                        this.getView().getModel("BDFLocalMDL").setProperty("/minBDEExpenseDate", sminBDEExpDate);
                        // this.byId("idExpDate").setInitialFocusedDateValue(new Date(sSelectedYear, sSelectedMonth, '01'));
                        maxBDEExpenseDate1 = this.getView().getModel("BDFLocalMDL").getProperty("/maxBDEExpenseDate");
                        this.getView().getModel("BDFLocalMDL").setProperty("/BDEExpenseInitialDate", maxBDEExpenseDate1);
                    }
                }
            },

            onAddBDEClaim: function (oEvent) {
                var table = this.getView().byId("idBDEClaimDetails").getModel("BDEExpenseMDL").getData();
                if (table.length > 0) {
                    for (var i = 0; i < table.length; i++) {
                        if ((table[i].ExpenseDate == "") || (table[i].ExpenseAmount == "")) {
                            var msg = "Please enter all the fields in the selected row before adding a new row";
                            MessageBox.warning(msg, {
                                title: "Information"
                            });
                        }
                    }
                }
                if (msg == undefined) {
                    var Model = this.getView().getModel("BDEExpenseMDL").getData();
                    Model.push({
                        "ExpenseDate": "",
                        "ExpenseAmount": ""
                    });
                    this.getView().getModel("BDEExpenseMDL").setData(Model);
                }
            },

            onDeleteBDEClaim: function (oEvent) {
                var selectedItem = this.getView().byId("idBDEClaimDetails").getSelectedItem().getBindingContext("BDEExpenseMDL").getPath().split("/")[1];
                var oModel = this.getView().getModel("BDEExpenseMDL");
                var oData = oModel.getData();
                oData.splice(selectedItem, 1);
                this.getView().getModel("BDEExpenseMDL").setData(oData);
                that.TotalAmount();
            },

            onAddTravelExp: function (oEvent) {
                var table = this.getView().byId("idTravelExpDetails").getModel("TravelExpenseMDL").getData();
                if (table.length > 0) {
                    for (var i = 0; i < table.length; i++) {
                        if ((table[i].ExpenseDate == "") || (table[i].ExpenseAmount == "")) {
                            var msg = "Please enter all the fields in the selected row before adding a new row";
                            MessageBox.warning(msg, {
                                title: "Information"
                            });
                        }
                    }
                }
                if (msg == undefined) {
                    var Model = this.getView().getModel("TravelExpenseMDL").getData();
                    Model.push({
                        "ExpenseDate": "",
                        "ExpenseAmount": ""
                    });
                    this.getView().getModel("TravelExpenseMDL").setData(Model);
                }
            },

            onDeleteTravelExp: function (oEvent) {
                var selectedItem = this.getView().byId("idTravelExpDetails").getSelectedItem().getBindingContext("TravelExpenseMDL").getPath().split("/")[1];
                var oModel = this.getView().getModel("TravelExpenseMDL");
                var oData = oModel.getData();
                oData.splice(selectedItem, 1);
                this.getView().getModel("TravelExpenseMDL").setData(oData);
                that.TotalAmount();
            },

            // onAddUniAllowance: function (oEvent) {
            //     var table = this.getView().byId("idUniformAllowanceDetails").getModel("UniformExpenseMDL").getData();
            //     if (table.length > 0) {
            //         for (var i = 0; i < table.length; i++) {
            //             if ((table[i].ExpenseDate == "") || (table[i].ExpenseAmount == "")) {
            //                 var msg = "Please enter all the fields in the selected row before adding a new row";
            //                 MessageBox.warning(msg, {
            //                     title: "Information"
            //                 });
            //             }
            //         }
            //     }
            //     if (msg == undefined) {
            //         var Model = this.getView().getModel("UniformExpenseMDL").getData();
            //         Model.push({
            //             "ExpenseDate": "",
            //             "ExpenseAmount": ""
            //         });
            //         this.getView().getModel("UniformExpenseMDL").setData(Model);
            //     }
            // },

            // onDeleteUniAllowance: function (oEvent) {
            //     var selectedItem = this.getView().byId("idUniformAllowanceDetails").getSelectedItem().getBindingContext("UniformExpenseMDL").getPath().split("/")[1];
            //     var oModel = this.getView().getModel("UniformExpenseMDL");
            //     var oData = oModel.getData();
            //     oData.splice(selectedItem, 1);
            //     this.getView().getModel("UniformExpenseMDL").setData(oData);
            // },

            onChangeAmt: function (oEvent) {
                var oVal = oEvent.getSource().getValue();
                var sMsg = "";
                //only numeric value allowed
                if (isNaN(oVal)) {
                    oEvent.getSource().setValue('');
                    sMsg = "Only Numeric values allowed";
                    MessageBox.error(sMsg, {
                        title: "Error"
                    });
                }
                else {
                    oEvent.getSource().setValue(parseFloat(oVal).toFixed(2));
                    that.TotalAmount();
                }
            },

            TotalAmount: function () {
                var bdeAmt = 0,
                    travelAmt = 0,
                    UniformAmt = 0;
                var BDEData = that.getView().getModel("BDEExpenseMDL").getData();
                for (var i = 0; i < BDEData.length; i++) {
                    if (BDEData[i].ExpenseAmount !== "") {
                        bdeAmt = bdeAmt + Number(BDEData[i].ExpenseAmount);
                    }
                }
                that.getView().byId("idbdeAmt").setText(parseFloat(bdeAmt).toFixed(2));
                var TravelData = that.getView().getModel("TravelExpenseMDL").getData();
                for (var i = 0; i < TravelData.length; i++) {
                    if (TravelData[i].ExpenseAmount !== "") {
                        travelAmt = travelAmt + Number(TravelData[i].ExpenseAmount);
                    }
                }
                that.getView().byId("idtravelAmt").setText(parseFloat(travelAmt).toFixed(2));
                var UniformData = that.getView().getModel("UniformExpenseMDL").getData();
                for (var i = 0; i < UniformData.length; i++) {
                    if (UniformData[i].ExpenseAmount !== "") {
                        UniformAmt = UniformAmt + Number(UniformData[i].ExpenseAmount);
                    }
                }
                that.getView().byId("iduniformAmt").setText(parseFloat(UniformAmt).toFixed(2));
                var total = bdeAmt + travelAmt + UniformAmt;
                that.getView().getModel("BDFLocalMDL").setProperty("/TotalAmount", parseFloat(total).toFixed(2));
            },

            onChange: function (oEvent) {
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                oEvent.getSource().removeAllItems(); //Not allowing multiple file upload

                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
                //  MessageToast.show("Event change triggered");
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();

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

            onFileDeleted: function (oEvent) {
                // MessageToast.show("Event fileDeleted triggered");
            },

            onFilenameLengthExceed: function () {
                // MessageToast.show("Maximum characters of length 50 is allowed for file name");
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
                            FileName: fname.toString(),
                            MimeType: ftype1.toString(),
                            Value: base64
                        };
                        filedata.push(xfdata);
                        excelContent.push(filedata);
                        // aUploadedAtttachArray.push(xfdata);
                        var oModel = that.getView().getModel("ProjectData");
                        var oModelData = oModel.getData();
                        oModelData.Attachments = []; // not allowing multiple file upload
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

            onattachItemOpen: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("ProjectData").getObject();
                window.open(obj.URI);
            },

            onDeleteFileItem: function (oEvent) {
                var oModel = this.getView().getModel("ProjectData");
                if (oModel.oData.Attachment.results.length > 0) {
                    for (var i = 0; i < oModel.oData.Attachment.results.length; i++) {
                        if (oModel.oData.Attachment.results[i].FileName == oEvent.getSource().getFileName()) {
                            oModel.oData.Attachment.results.splice(i, 1);
                        }
                    }
                }
                oModel.refresh();
                oModel.updateBindings();
            },

            onSelectChange: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.setShowSeparators(oEvent.getParameters().selectedItem.getProperty("key"));
            },

            onchangeSection: function (oEvent) {
                var oTitle = oEvent.getParameters().section._sInternalTitle;
                if (oTitle == "Create Request" || oTitle == "CREATE REQUEST") {
                    this.getView().getModel("BDFLocalMDL").setProperty("/SubmitVisible", true);
                }
                if (oTitle == "Claim History" || oTitle == "CLAIM HISTORY") {
                    if (sOthersPerrn) {
                        var Pernr = sOthersPerrn;
                    }
                    else {
                        Pernr = sPernr;
                    }
                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, Pernr));
                    var oBackEndModel = this.getOwnerComponent().getModel("BDFoData");
                    sap.ui.core.BusyIndicator.show();
                    //Claim History Table - Read call
                    oBackEndModel.read("/BDFRequestSet()", {
                        filters: aFilters,
                        success: (that._fGetClaimHisTSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            _fGetClaimHisTSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("BDFClaimHistoryModel").setData(oData.results);
            },

            validate: function () {
                var Flag1, Flag2, Flag3;
                var Attachment = that.getView().byId("UploadCollection").getItems().length;
                var BDEData = that.getView().getModel("BDEExpenseMDL").getData();
                for (var i = 0; i < BDEData.length; i++) {
                    if (BDEData[i].ExpenseDate == null || BDEData[i].ExpenseAmount == "") {
                        Flag1 = true;
                    }
                    else {
                        Flag1 = false;
                    }
                }
                var TravelData = that.getView().getModel("TravelExpenseMDL").getData();
                for (var i = 0; i < TravelData.length; i++) {
                    if (TravelData[i].ExpenseDate == null || TravelData[i].ExpenseAmount == "") {
                        Flag2 = true;
                    }
                    else {
                        Flag2 = false;
                    }
                }
                var UniformData = that.getView().getModel("UniformExpenseMDL").getData();
                for (var i = 0; i < UniformData.length; i++) {
                    if (UniformData[i].ExpenseDate == null || UniformData[i].ExpenseAmount == "") {
                        Flag3 = true;
                    }
                    else if (Attachment == 0) {
                        sap.m.MessageBox.error("Attachemnt is mandatory with Unifrom Expense");
                        return false;
                    }
                    else {
                        Flag3 = false;
                    }
                }
                if (Flag1 == true && Flag2 == true && Flag3 == true) {
                    sap.m.MessageBox.error("Atleast one expense should be claimed to submit the request");
                    return false;
                }
                else {
                    return true;
                }
            },

            onPressSubmit: function () {

                if (this.validate()) {
                    that.getView().byId("idBtnSubmit").setEnabled(false);
                    var payload = {};

                    //Req ID
                    var oDatTime1 = new Date();
                    var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "yyyyMMddHHmmss",
                    });
                    var oDatTime = oFormatDate.format(oDatTime1);

                    if (sOthersPerrn) { //otherPernr
                        sReqId = "BDF" + oDatTime + sOthersPerrn;
                    } else { //pernr
                        sReqId = "BDF" + oDatTime + sPernr;
                    }

                    //Header Data
                    payload.Pernr = sPernr;
                    payload.TotalBdeAmt =
                        payload.UniformExpenseDate = null;
                    payload.RequestNo = sReqId;
                    payload.UniformExpenseAmount = "";
                    payload.OtherPf = sOthersPerrn;
                    payload.ClaimDate = new Date();
                    payload.Zposition = this.getView().getModel("BDFDetailsMDL").getProperty("/Zposition");
                    payload.PosText = this.getView().getModel("BDFDetailsMDL").getProperty("/PosText");
                    payload.FiscalYear = this.getView().getModel("BDFDetailsMDL").getProperty("/FiscalYear");
                    payload.RequestDate = new Date();
                    payload.BdeAvaliBal = this.getView().getModel("BDFDetailsMDL").getProperty("/BdeAvaliBal");
                    payload.BdeMonthElig = this.getView().getModel("BDFDetailsMDL").getProperty("/BdeMonthElig");
                    payload.BdeYearElig = this.getView().getModel("BDFDetailsMDL").getProperty("/BdeYearElig");
                    payload.TravelAvaliBal = this.getView().getModel("BDFDetailsMDL").getProperty("/TravelAvaliBal");
                    payload.TravelMonthElig = this.getView().getModel("BDFDetailsMDL").getProperty("/TravelMonthElig");
                    payload.TravelYearlyElig = this.getView().getModel("BDFDetailsMDL").getProperty("/TravelYearlyElig");
                    payload.UniformElig = this.getView().getModel("BDFDetailsMDL").getProperty("/UniformElig");
                    payload.TotalAmount = this.getView().getModel("BDFLocalMDL").getProperty("/TotalAmount");
                    payload.TotalBdeAmt = this.getView().byId("idbdeAmt").getText();
                    payload.TotalTravelAmt = this.getView().byId("idtravelAmt").getText();
                    payload.UniformExpenseAmount = this.getView().byId("iduniformAmt").getText();
                    payload.ClaimStatus = "P";
                    payload.HeaderSet = {};

                    var aFinalExpArray = [];
                    // BDE Expenses
                    var BDETabLength = this.getView().byId("idBDEClaimDetails").getItems().length;
                    if (BDETabLength > 0) {
                        var oModel = this.getView().getModel("BDEExpenseMDL");
                        var oModelData = oModel.getData();
                        for (var k = 0; k < oModelData.length; k++) {
                            var aAttachObj = {
                                OtherPf: sOthersPerrn,
                                RequestNo: sReqId,
                                Pernr: sPernr,
                                ClaimType: "BDE",
                                SequenceNo: (k + 1).toString(),
                                ExpenseDate: oModelData[k].ExpenseDate,
                                ExpenseAmount: oModelData[k].ExpenseAmount,
                            };
                            aFinalExpArray.push(aAttachObj);
                        }
                        // payload.AttachmentSet = aFinalAttachArray;
                    }

                    // Travel Expenses
                    var TravelTabLength = this.getView().byId("idTravelExpDetails").getItems().length;
                    if (TravelTabLength > 0) {
                        var oModel = this.getView().getModel("TravelExpenseMDL");
                        var oModelData = oModel.getData();
                        // var aFinalAttachArray = [];
                        for (var k = 0; k < oModelData.length; k++) {
                            var aAttachObj = {
                                OtherPf: sOthersPerrn,
                                RequestNo: sReqId,
                                Pernr: sPernr,
                                ClaimType: "TRAVEL",
                                SequenceNo: (k + 1).toString(),
                                ExpenseDate: oModelData[k].ExpenseDate,
                                ExpenseAmount: oModelData[k].ExpenseAmount,
                            };
                            aFinalExpArray.push(aAttachObj);
                        }
                        // payload.AttachmentSet = aFinalAttachArray;
                    }

                    // Uniform Expenses
                    var UniformTabLength = this.getView().byId("idUniformAllowanceDetails").getItems().length;
                    if (UniformTabLength > 0) {
                        var oModel = this.getView().getModel("UniformExpenseMDL");
                        var oModelData = oModel.getData();
                        // var aFinalAttachArray = [];
                        for (var k = 0; k < oModelData.length; k++) {
                            var aAttachObj = {
                                OtherPf: sOthersPerrn,
                                RequestNo: sReqId,
                                Pernr: sPernr,
                                ClaimType: "UNIFORM",
                                SequenceNo: (k + 1).toString(),
                                ExpenseDate: oModelData[k].ExpenseDate,
                                ExpenseAmount: oModelData[k].ExpenseAmount,
                            };
                            aFinalExpArray.push(aAttachObj);
                        }
                        // payload.AttachmentSet = aFinalAttachArray;
                    }
                    payload.ExpenseSet = aFinalExpArray;

                    //Attachments
                    var aFinalAttachArray = [];
                    var oUploadCollection = this.getView().byId("UploadCollection"),
                        AttLength = oUploadCollection.getItems().length;
                    if (AttLength > 0) {
                        var oModel = this.getView().getModel("ProjectData");
                        var oModelData = oModel.getData();
                        var aAttachObj = {
                            OtherPf: sOthersPerrn,
                            RequestNo: sReqId,
                            Pernr: sPernr,
                            SrNo: "0",
                            ExpenseType: "UNIFORM",
                            FileName: oModelData.Attachments[0].FileName,
                            MimeType: oModelData.Attachments[0].MimeType,
                            Value: oModelData.Attachments[0].Value,
                            Erdat: null,
                            Erzet: null,
                            Ernam: "",
                            Url: ""
                        };
                        aFinalAttachArray.push(aAttachObj);
                    }
                    payload.AttachmentSet = aFinalAttachArray;

                    var oBackEndModel = this.getOwnerComponent().getModel("BDFoData");
                    oBackEndModel.setUseBatch(false);
                    sap.ui.core.BusyIndicator.show(0);

                    oBackEndModel.create(
                        "/BDFRequestSet", payload, {
                        success: jQuery.proxy(this._fcreateSuccess, this),
                        error: jQuery.proxy(this._fBackEndInvocationError, this)
                    });
                }
            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idBtnSubmit").setEnabled(true);
                if (response.statusCode == "201") {
                    sap.m.MessageBox.success("Request: " + sReqId + " submitted and sent for approval", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.onPressCancel();
                                that.resetPageData();
                                // that.getOwnerComponent().getRouter().navTo("Dashboard");
                            }
                        }
                    });

                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }

            },

            onPressCancel: function () {
                this.getView().byId("idMonYear").setValue("");
                // this.getView().getModel("BDEExpenseMDL").setData([]);
                this.getView().getModel("BDEExpenseMDL").setProperty("/", "");
                this.getView().getModel("TravelExpenseMDL").setProperty("/", "");
                this.getView().getModel("UniformExpenseMDL").setProperty("/", "");
                this.getView().getModel("BDFDetailsMDL").setProperty("/BdeAvaliBal", "");
                this.getView().getModel("BDFDetailsMDL").setProperty("/BdeMonthElig", "");
                this.getView().getModel("BDFDetailsMDL").setProperty("/BdeYearElig", "");
                this.getView().getModel("BDFDetailsMDL").setProperty("/TravelAvaliBal", "");
                this.getView().getModel("BDFDetailsMDL").setProperty("/TravelMonthElig", "");
                this.getView().getModel("BDFDetailsMDL").setProperty("/TravelYearlyElig", "");
                this.getView().getModel("BDFDetailsMDL").setProperty("/UniformElig", "");

                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                oModelData.Attachments = [];

                BDEExpenseMDL.setData([{
                    "ExpenseDate": "",
                    "ExpenseAmount": "",
                }]);

                TravelExpenseMDL.setData([{
                    "ExpenseDate": "",
                    "ExpenseAmount": "",
                }]);

                UniformExpenseMDL.setData([{
                    "ExpenseDate": "",
                    "ExpenseAmount": "",
                }]);
            }

        });
    });