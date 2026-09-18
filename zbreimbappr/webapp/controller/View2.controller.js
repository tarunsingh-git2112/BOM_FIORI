sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    //"../model/formatter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    'sap/ui/core/Fragment',
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/ui/core/BusyIndicator",
    "../model/formatter",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, Filter, FilterOperator, Fragment, MessageBox,
        MessageToast, Busy, formatter) {
        "use strict";

        return Controller.extend("zbreimbappr.controller.View2", {
            formatter: formatter,
            onInit: function () {
                this.oDataModel = this.getOwnerComponent().getModel();
                this.router = this.getOwnerComponent().getRouter(this);
                this.router.attachRoutePatternMatched(this.handleRouteMatched, this);
                if (sap.ui.getCore().getModel("RefreshModel") !== undefined) {

                    var obj = {
                        "Edit": false
                    }
                    var oModel = sap.ui.getCore().getModel("ProjectData");
                    this.getView().setModel(oModel, "ProjectData");

                    // this.getView().getModel("ProjectData").getData().Edit = false;
                    // this.getView().getModel("ProjectData").updateBindings(true);
                    // this.onItemSet()
                } else {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                    oRouter.navTo("View1", true)
                }
            },

            handleRouteMatched: function (oEvent) {
                if (oEvent.mParameters.name === "View2") {
                    var oModel = this.getView().getModel("ProjectData");
                    var oModelData = oModel.getData();
                    if(oModelData.oSelectedRow.Reimtypd !== "Disability") {
                        oModelData.oSelectedRow.Eliamt = oModelData.oSelectedRow.Addl5;
                    }
                    oModelData.Edit = false;
                    oModelData.FuelLevel1JultoOctVisible = false; // Added for TR S4DK901963 - to show/hide clubbed BillNo and BillDate for Level 1 - july to Oct 2021
                    oModelData.Billnos = ''; // Added for TR S4DK901963
                    oModelData.Billdates = ''; // Added for TR S4DK901963
                    oModel.updateBindings(true);
                    oModel.refresh();  // SOA Priyanka 26-8-2022 S4DK907327
                    //this.getFuelDriverDeclaration();
                    this.onItemSet()

                }
            },

            getFuelDriverDeclaration: function () {
                var oProject = this.getView().getModel("ProjectData");
                var oProjectData = oProject.getData();
                var aFuelDriverDetails = jQuery.sap.getModulePath("zbreimbappr.model", "/Data.json");
                var oJSONModel = new JSONModel();
                oJSONModel.loadData(aFuelDriverDetails, "", false);

                //Calculate amounts
                oProjectData.oSelectedRow.Amtpdperpur = formatter.numberUnit(oProjectData.oSelectedRow.Amtpdperpur);
                oProjectData.oSelectedRow.Drisalary = formatter.numberUnit(oProjectData.oSelectedRow.Drisalary);
                oProjectData.oSelectedRow.Washallo = formatter.numberUnit(oProjectData.oSelectedRow.Washallo);
                oProjectData.oSelectedRow.Mobilerec = formatter.numberUnit(oProjectData.oSelectedRow.Mobilerec);
                oProjectData.oSelectedRow.Outduties4 = formatter.numberUnit(oProjectData.oSelectedRow.Outduties4);
                oProjectData.oSelectedRow.Addpayaddwork = formatter.numberUnit(oProjectData.oSelectedRow.Addpayaddwork);
                oProjectData.oSelectedRow.Addsunholi3 = formatter.numberUnit(oProjectData.oSelectedRow.Addsunholi3);
                oProjectData.oSelectedRow.Healthinsu = formatter.numberUnit(oProjectData.oSelectedRow.Healthinsu);
                oProjectData.oSelectedRow.Uniformexp = formatter.numberUnit(oProjectData.oSelectedRow.Uniformexp);
                oProjectData.oSelectedRow.Festbonus = formatter.numberUnit(oProjectData.oSelectedRow.Festbonus);
                oProjectData.oSelectedRow.Drivtot = formatter.numberUnit(oProjectData.oSelectedRow.Drivtot);
                oProjectData.oSelectedRow.Amtclaim = formatter.numberUnit(oProjectData.oSelectedRow.Amtclaim);

                oJSONModel.getData().Declare[0].declaration = oProjectData.oSelectedRow.Meterbegmonth;
                oJSONModel.getData().Declare[1].declaration = oProjectData.oSelectedRow.Meterend;
                oJSONModel.getData().Declare[2].declaration = oProjectData.oSelectedRow.Tottunveh;
                oJSONModel.getData().Declare[3].declaration = oProjectData.oSelectedRow.Totusaveh;
                oJSONModel.getData().Declare[4].declaration = oProjectData.oSelectedRow.Amtpdperpur;
                oJSONModel.getData().Declare[5].declaration = oProjectData.oSelectedRow.Drisalary;
                oJSONModel.getData().Declare[6].declaration = oProjectData.oSelectedRow.Washallo;
                oJSONModel.getData().Declare[7].declaration = oProjectData.oSelectedRow.Mobilerec;
                oJSONModel.getData().Declare[8].declaration = oProjectData.oSelectedRow.Outduties1;
                oJSONModel.getData().Declare[9].declaration = oProjectData.oSelectedRow.Outduties2;
                oJSONModel.getData().Declare[10].declaration = oProjectData.oSelectedRow.Outduties3;
                oJSONModel.getData().Declare[11].declaration = oProjectData.oSelectedRow.Outduties4;
                oJSONModel.getData().Declare[12].declaration = oProjectData.oSelectedRow.Addwkhrs;
                oJSONModel.getData().Declare[13].declaration = oProjectData.oSelectedRow.Addpayaddwork;
                oJSONModel.getData().Declare[14].declaration = oProjectData.oSelectedRow.Addsunholi1;
                oJSONModel.getData().Declare[15].declaration = oProjectData.oSelectedRow.Addsunholi2;
                oJSONModel.getData().Declare[16].declaration = oProjectData.oSelectedRow.Addsunholi3;
                oJSONModel.getData().Declare[17].declaration = oProjectData.oSelectedRow.Healthinsu;
                oJSONModel.getData().Declare[18].declaration = oProjectData.oSelectedRow.Accidinsu;
                oJSONModel.getData().Declare[19].declaration = oProjectData.oSelectedRow.Lifeinsu;
                oJSONModel.getData().Declare[20].declaration = oProjectData.oSelectedRow.Uniformpur;
                oJSONModel.getData().Declare[21].declaration = oProjectData.oSelectedRow.Uniformexp;
                oJSONModel.getData().Declare[22].declaration = oProjectData.oSelectedRow.Tollchar;
                oJSONModel.getData().Declare[23].declaration = oProjectData.oSelectedRow.Festbonus;
                oJSONModel.getData().Declare[24].declaration = oProjectData.oSelectedRow.Festbonusdate;
                oJSONModel.getData().Declare[25].declaration = oProjectData.oSelectedRow.Repmaint;

                /*  var CarExpensesTotal = parseFloat(oProjectData.oSelectedRow.Drisalary) +
                      parseFloat(oProjectData.oSelectedRow.Washallo) +
                      parseFloat(oProjectData.oSelectedRow.Mobilerec) +
                      parseFloat(oProjectData.oSelectedRow.Outduties4) +
                      parseFloat(oProjectData.oSelectedRow.Addpayaddwork) +
                      parseFloat(oProjectData.oSelectedRow.Addsunholi3) +
                      parseFloat(oProjectData.oSelectedRow.Healthinsu) +
                      parseFloat(oProjectData.oSelectedRow.Uniformexp) +
                      parseFloat(oProjectData.oSelectedRow.Festbonus);
                  CarExpensesTotal = CarExpensesTotal - parseFloat(oProjectData.oSelectedRow.Amtpdperpur);
                  var claimAmountTotal = CarExpensesTotal + parseFloat(oProjectData.oSelectedRow.Amtclaim);
                  CarExpensesTotal = CarExpensesTotal.toFixed(2);
                  claimAmountTotal = claimAmountTotal.toFixed(2);*/
                oJSONModel.getData().Declare[26].declaration = oProjectData.oSelectedRow.Drivtot;// CarExpensesTotal;
                //var claimAmountTotal = parseFloat(oProjectData.oSelectedRow.Drivtot) + parseFloat(oProjectData.oSelectedRow.Amtclaim);
                var claimAmountTotal = parseFloat(oProjectData.oSelectedRow.Drivtot) + parseFloat(oProjectData.TotalSanctionedAmount);
                oJSONModel.getData().Declare[27].declaration = claimAmountTotal.toFixed(2);
                oProjectData.FuelDriverDetails = oJSONModel.getData().Declare;
                var obj = {
                    "FuelDriverDetails": oJSONModel.getData().Declare
                }
                var oModelDriverData = new JSONModel(obj);
                this.getView().setModel(oModelDriverData, "DriverData");
                oProject.updateBindings(true);
                oProject.refresh();  // SOA Priyanka 26-8-2022 S4DK907327

            },

            onBack: function () {
                // begin of changes by Neeraja Aluru 17/05/2022 S4DK904674
                // fix for wrong approval amount issue in production
                var oProjects = this.getView().getModel("ProjectData");
                var oProjectsData = oProjects.getData();
                oProjectsData.oSelectedRow = null;
                oProjectsData.Billnos = '';
                oProjectsData.Billdates = '';
                oProjectsData.BillAmount = "";
                oProjectsData.TotalApprovedLitres = "";
                oProjectsData.TotalAvgRate = "";
                oProjectsData.TotalSanctionedAmount = "";
                oProjectsData.TotalApprovedRate = "";
                oProjectsData.BillAmount = "";
                // End of changes by Neeraja Aluru 17/05/2022
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("View1", true)
            },
            onPressEdit: function () {
                this.getView().getModel("ProjectData").getData().Edit = true;
                this.getView().getModel("ProjectData").updateBindings(true);
                this.getView().getModel("ProjectData").refresh();  // SOA Priyanka 26-8-2022 S4DK907327
            },
            onPressReset: function () {
                var that = this;
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                MessageBox.show(
                    "Are you sure, discard all the changes?", {
                    icon: MessageBox.Icon.QUESTION,
                    title: "Confirmation",
                    actions: [MessageBox.Action.YES, MessageBox.Action.NO],
                    //emphasizedAction: MessageBox.Action.YES,
                    onClose: function (oAction) {
                        / * do something * /
                        if (oAction === "YES") {
                            oModelData.Edit = false;
                            //oModelData.oSelectedRow.Applit = oModelData.oSelectedRow.Applit;//this.ApprovedLitres;
                            oModel.updateBindings(true);
                            oModel.refresh(); // SOA Priyanka 26-8-2022 S4DK907327
                            that.itemCalculation();
                        }
                    }
                }
                );
            },

            // getApprovedLitresHeaderLevel: function () {
            //     var that = this;
            //     var oModel = this.getView().getModel("ProjectData");
            //     var oModelData = oModel.getData();
            //     oModelData.oSelectedRow.Applit = oModelData.TotalApprovedLitres;
            //     oModel.updateBindings(true);
            // },

            onItemSet: function () {
                var that = this;
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var sPerrn = oModelData.Perrn;
                this.ApprovedLitres = oModelData.oSelectedRow.Applit === "" ? "0" : oModelData.oSelectedRow.Applit; //Approved Litres
                //this.ApprovedLitres
                // oModelData.oSelectedRow.Applit = oModelData.oSelectedRow.Applit === "" ? "0" : oModelData.oSelectedRow.Applit; //Approved Litres
                // oModelData.oSelectedRow.Addl6 = oModelData.oSelectedRow.Addl6 === "" ? "0" : oModelData.oSelectedRow.Addl6; // Approved Rate
                // oModelData.oSelectedRow.Maxpric = oModelData.oSelectedRow.Maxpric === "" ? "0" : oModelData.oSelectedRow.Maxpric; //Sanctioned Amount

                // var sApplit = oModelData.oSelectedRow.Applit === "" ? 0 : oModelData.oSelectedRow.Applit;
                // var sAddl6 = oModelData.oSelectedRow.Addl6 === "" ? 0 : oModelData.oSelectedRow.Addl6;
                var o = [];
                var oFilter1 = new Filter({
                    filters: [
                        new Filter("Reqid", "EQ", oModelData.oSelectedRow.Reqid)
                    ]
                })
                o.push(oFilter1);
                Busy.show(0);
                this.oDataModel.read("/ReimitemSet", {
                    async: false,
                    filters: o,
                    success: function (oData) {
                        console.log(oData);
                        oModelData.BillDetails = oData.results;
                        that.itemCalculation();
                        that.getFuelDriverDeclaration();
                        Busy.hide();
                        //that.getApprovedLitresHeaderLevel();
                    },
                    error: function (oError) {
                        console.log(oError);
                        //  oModelData.PendingItemsList = [];
                        //  oModelData.PendingItemsListLength = 0;
                        //oModelData.oSelectedRow = {};
                        //oModel.updateBindings(true);
                        Busy.hide();
                        var sErrorMsg = JSON.parse(oError.responseText).error.message.value;
                        MessageBox.show(
                            sErrorMsg, {
                            icon: MessageBox.Icon.ERROR,
                            title: "Error",
                            actions: [MessageBox.Action.OK],
                            //emphasizedAction: MessageBox.Action.YES,
                            onClose: function (oAction) {
                                / * do something * /
                            }
                        }
                        );
                    }
                });
            },

            itemCalculation: function (sVal) {
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var sPerrn = oModelData.Perrn;
                //oModelData.oSelectedRow.Applit = oModelData.oSelectedRow.Applit === "" ? "0" : oModelData.oSelectedRow.Applit; //Approved Litres
                oModelData.oSelectedRow.Addl6 = oModelData.oSelectedRow.Addl6 === "" ? "0" : oModelData.oSelectedRow.Addl6; // Approved Rate
                oModelData.oSelectedRow.Maxpric = oModelData.oSelectedRow.Maxpric === "" ? "0" : oModelData.oSelectedRow.Maxpric; //Sanctioned Amount

                //var sApplit = oModelData.oSelectedRow.Applit === "" ? 0 : oModelData.oSelectedRow.Applit;
                var sApplit = "";
                if (sVal === undefined) {
                    sApplit = oModelData.oSelectedRow.Eliamt === "" ? 0 : oModelData.oSelectedRow.Eliamt;
                } else {
                    sApplit = sVal;
                }
                var sAddl6 = oModelData.oSelectedRow.Addl6 === "" ? 0 : oModelData.oSelectedRow.Addl6;

                oModelData.BillAmount = "";
                oModelData.TotalApprovedLitres = "";
                oModelData.TotalAvgRate = "";
                oModelData.TotalSanctionedAmount = "";
                //if (oModelData.oSelectedRow.Reimtypd === "NewsPaper" || oModelData.oSelectedRow.Reimtypd === "Mobile") {
                var fTotalAmount = 0;
                var sMaxPrice = oModelData.oSelectedRow.Maxpric;
                var fTotalApprovedLitres = 0;
                var fTotalAvgRate = 0;
                var fTotalSanctionedAmount = 0;
                sApplit = parseFloat(sApplit);
                // for (var i = 0; i < oModelData.BillDetails.length; i++) {
                //     oModelData.BillDetails[i].ApprovedLitres = "";
                //     oModelData.BillDetails[i].ApprovedRates = "";
                //     oModelData.BillDetails[i].SanctionedAmount = "";
                //     fTotalAmount = parseFloat(oModelData.BillDetails[i].Amount) + fTotalAmount;

                if (oModelData.oSelectedRow.Reimtypd === "Mobile" || oModelData.oSelectedRow.Reimtypd === "NewsPaper" || oModelData.oSelectedRow.Reimtypd === "High Speed Internet") {
                    for (var i = 0; i < oModelData.BillDetails.length; i++) {
                        oModelData.BillDetails[i].SanctionedAmount = "";
                        fTotalAmount = parseFloat(oModelData.BillDetails[i].Amount) + fTotalAmount;
                        if (parseFloat(oModelData.BillDetails[i].Amount) <= parseFloat(sMaxPrice)) {
                            oModelData.BillDetails[i].SanctionedAmount = oModelData.BillDetails[i].Amount;
                        } else {
                            oModelData.BillDetails[i].SanctionedAmount = parseFloat(sMaxPrice).toFixed(2);
                        }
                        sMaxPrice = parseFloat(sMaxPrice) - parseFloat(oModelData.BillDetails[i].Amount);
                        if (sMaxPrice <= 0) {
                            sMaxPrice = 0;
                        }

                        //Sanctioned Amount logic
                        fTotalSanctionedAmount = fTotalSanctionedAmount + parseFloat(oModelData.BillDetails[i].SanctionedAmount);//parseFloat(oModelData.oSelectedRow.Maxpric);
                    } oModelData.BillAmount = fTotalAmount.toFixed(2);
                    oModelData.TotalSanctionedAmount = fTotalSanctionedAmount.toFixed(2);
                } else if (oModelData.oSelectedRow.Reimtypd === "Fuel") {

                    //Begin of addition of code for TR S4DK901963
                    //To show/hide clubbed BillNo and BillDate for Level 1 - july to Oct 2021
                    var sMthyrs = oModelData.oSelectedRow.Mthyrs;
                    if (oModelData.oSelectedRow.Addl4 == "Level1" && oModelData.oSelectedRow.Claimtyp == "R" && (Number(sMthyrs.split('-')[1]) === 2021 && Number(sMthyrs.split('-')[0]) < 11)) {
                        oModelData.FuelLevel1JultoOctVisible = true;

                        //Concatenate Bill Date and Bill No
                        var sBillNo, sBillDate;
                        for (var i = 0; i <= oModelData.BillDetails.length - 1; i++) {
                            if (i == 0) {
                                sBillNo = oModelData.BillDetails[i].Billno;
                                sBillDate = oModelData.BillDetails[i].Billdate;
                            } else {
                                sBillNo = sBillNo + ", " + oModelData.BillDetails[i].Billno;
                                sBillDate = sBillDate + ", " + oModelData.BillDetails[i].Billdate;
                            }
                        }

                        oModelData.Billnos = sBillNo;
                        oModelData.Billdates = sBillDate;
                    }
                    //End of addition of code for TR S4DK901963

                    oModelData.oSelectedRow.Eliamt = oModelData.oSelectedRow.Eliamt === "" ? 0 : oModelData.oSelectedRow.Eliamt;
                    for (var i = 0; i < oModelData.BillDetails.length; i++) {
                        oModelData.BillDetails[i].ApprovedLitres = "";
                        oModelData.BillDetails[i].ApprovedRates = "";
                        oModelData.BillDetails[i].SanctionedAmount = "";
                        oModelData.BillDetails[i].Amount = oModelData.BillDetails[i].Amount === "" ? "0" : oModelData.BillDetails[i].Amount;
                        fTotalAmount = parseFloat(oModelData.BillDetails[i].Amount) + fTotalAmount;

                        //Approved Litres logic
                        fTotalApprovedLitres = parseFloat(oModelData.BillDetails[i].Litre) + fTotalApprovedLitres;
                        if (fTotalApprovedLitres > parseFloat(oModelData.oSelectedRow.Eliamt)) {
                            oModelData.TotalApprovedLitres = parseFloat(oModelData.oSelectedRow.Eliamt).toFixed(2);
                        } else {
                            oModelData.TotalApprovedLitres = fTotalApprovedLitres.toFixed(2);
                        }

                        //Approved Rates logic
                        fTotalAvgRate = parseFloat(oModelData.BillDetails[i].Rate) + fTotalAvgRate;
                        /*if (parseFloat(oModelData.BillDetails[i].Rate) <= parseFloat(sAddl6)) {
                            oModelData.BillDetails[i].ApprovedRates = oModelData.BillDetails[i].Rate;
                        } else {
                            oModelData.BillDetails[i].ApprovedRates = sAddl6;
                        }*/
                        //Sanctioned Amount logic
                        var fSanctionedAmount = parseFloat(oModelData.BillDetails[i].ApprovedLitres) * parseFloat(oModelData.BillDetails[i].ApprovedRates);
                        oModelData.BillDetails[i].SanctionedAmount = fSanctionedAmount.toFixed(2);
                        //fTotalSanctionedAmount = parseFloat(oModelData.BillDetails[i].SanctionedAmount) + fTotalSanctionedAmount;
                    }

                    // S4DK906209
                    if (oModelData.oSelectedRow.Mis7 == "AGM") {
                        if (fTotalAmount > oModelData.oSelectedRow.Eliamt) {
                            fTotalAmount = parseFloat(oModelData.oSelectedRow.Eliamt);
                        }
                    }
                    //end S4DK906209


                    //Begin of addition of code for TR S4DK901746
                    if (oModelData.oSelectedRow.Addl4 == "Level1" || oModelData.oSelectedRow.Addl4 == "Level98") {
                        oModelData.TotalApprovedRate = parseFloat(oModelData.oSelectedRow.Mis2).toFixed(2);
                        oModelData.TotalApprovedLitres = parseFloat(oModelData.oSelectedRow.Mis1).toFixed(2);
                        oModelData.TotalSanctionedAmount = parseFloat(oModelData.oSelectedRow.Amtclaim).toFixed(2);
                    } else {
                        //End of addition of code for TR S4DK901746

                        oModelData.BillAmount = fTotalAmount.toFixed(2);
                        oModelData.TotalAvgRate = parseFloat(fTotalAvgRate) / oModelData.BillDetails.length.toFixed();
                        oModelData.TotalSanctionedAmount = parseFloat(parseFloat(oModelData.TotalApprovedLitres) * parseFloat(oModelData.TotalAvgRate)).toFixed(2);
                        if (oModelData.TotalSanctionedAmount === "NaN") {
                            oModelData.TotalSanctionedAmount = "0.00"
                        }

                        //calculate sanctioned amount comparing with claim amount
                        oModelData.oSelectedRow.Amtclaim = oModelData.oSelectedRow.Amtclaim === "" ? "0.00" : oModelData.oSelectedRow.Amtclaim;
                        if (parseFloat(oModelData.TotalSanctionedAmount) <= parseFloat(oModelData.oSelectedRow.Amtclaim)) {
                            //fTotalSanctionedAmount = oModelData.BillDetails[i].Amount;
                        } else {
                            oModelData.TotalSanctionedAmount = parseFloat(oModelData.oSelectedRow.Amtclaim).toFixed(2);
                        }

                    } // added for TR S4DK901746
                } else if (oModelData.oSelectedRow.Reimtypd === "E-VEHICLE") {

                    //Begin of addition of code for TR S4DK901963
                    //To show/hide clubbed BillNo and BillDate for Level 1 - july to Oct 2021
                    var sMthyrs = oModelData.oSelectedRow.Mthyrs;
                    if (oModelData.oSelectedRow.Addl4 == "Level1" && oModelData.oSelectedRow.Claimtyp == "R" && (Number(sMthyrs.split('-')[1]) === 2021 && Number(sMthyrs.split('-')[0]) < 11)) {
                        oModelData.FuelLevel1JultoOctVisible = true;

                        //Concatenate Bill Date and Bill No
                        var sBillNo, sBillDate;
                        for (var i = 0; i <= oModelData.BillDetails.length - 1; i++) {
                            if (i == 0) {
                                sBillNo = oModelData.BillDetails[i].Billno;
                                sBillDate = oModelData.BillDetails[i].Billdate;
                            } else {
                                sBillNo = sBillNo + ", " + oModelData.BillDetails[i].Billno;
                                sBillDate = sBillDate + ", " + oModelData.BillDetails[i].Billdate;
                            }
                        }

                        oModelData.Billnos = sBillNo;
                        oModelData.Billdates = sBillDate;
                    }
                    //End of addition of code for TR S4DK901963

                    oModelData.oSelectedRow.Eliamt = oModelData.oSelectedRow.Eliamt === "" ? 0 : oModelData.oSelectedRow.Eliamt;
                    for (var i = 0; i < oModelData.BillDetails.length; i++) {
                        oModelData.BillDetails[i].ApprovedLitres = "";
                        oModelData.BillDetails[i].ApprovedRates = "";
                        oModelData.BillDetails[i].SanctionedAmount = "";
                        oModelData.BillDetails[i].Amount = oModelData.BillDetails[i].Amount === "" ? "0" : oModelData.BillDetails[i].Amount;
                        fTotalAmount = parseFloat(oModelData.BillDetails[i].Amount) + fTotalAmount;

                        //Approved Litres logic
                        fTotalApprovedLitres = parseFloat(oModelData.oSelectedRow.Mis1).toFixed(2) + fTotalApprovedLitres;
                        if (fTotalApprovedLitres > parseFloat(oModelData.oSelectedRow.Eliamt)) {
                            oModelData.TotalSanctionedAmount = parseFloat(oModelData.oSelectedRow.Eliamt).toFixed(2);
                        } else {
                            oModelData.TotalSanctionedAmount = fTotalApprovedLitres.toFixed(2);
                        }

                    }

                    // S4DK906209
                    if (oModelData.oSelectedRow.Mis7 == "AGM") {
                        if (fTotalAmount > oModelData.oSelectedRow.Eliamt) {
                            fTotalAmount = parseFloat(oModelData.oSelectedRow.Eliamt);
                        }
                    }
                    //end S4DK906209


                    //Begin of addition of code for TR S4DK901746
                    if (oModelData.oSelectedRow.Addl4 == "Level1" || oModelData.oSelectedRow.Addl4 == "Level98") {
                        oModelData.TotalApprovedRate = parseFloat(oModelData.oSelectedRow.Mis2).toFixed(2);
                        oModelData.TotalApprovedLitres = parseFloat(oModelData.oSelectedRow.Mis1).toFixed(2);
                        if (oModelData.TotalApprovedLitres > parseFloat(oModelData.oSelectedRow.Eliamt)) {
                            oModelData.TotalSanctionedAmount = parseFloat(oModelData.oSelectedRow.Eliamt).toFixed(2);
                        } else {
                            oModelData.TotalSanctionedAmount = parseFloat(oModelData.TotalApprovedLitres).toFixed(2);
                        }
                        // oModelData.TotalSanctionedAmount = parseFloat(oModelData.oSelectedRow.Amtclaim).toFixed(2);
                    } else {
                        //End of addition of code for TR S4DK901746

                        oModelData.BillAmount = fTotalAmount.toFixed(2);
                        oModelData.TotalAvgRate = parseFloat(fTotalAvgRate) / oModelData.BillDetails.length.toFixed();
                        oModelData.TotalSanctionedAmount = parseFloat(parseFloat(oModelData.TotalApprovedLitres) * parseFloat(oModelData.TotalAvgRate)).toFixed(2);
                        if (oModelData.TotalSanctionedAmount === "NaN") {
                            oModelData.TotalSanctionedAmount = "0.00"
                        }

                        //calculate sanctioned amount comparing with claim amount
                        oModelData.oSelectedRow.Amtclaim = oModelData.oSelectedRow.Amtclaim === "" ? "0.00" : oModelData.oSelectedRow.Amtclaim;
                        if (parseFloat(oModelData.TotalSanctionedAmount) <= parseFloat(oModelData.oSelectedRow.Amtclaim)) {
                            //fTotalSanctionedAmount = oModelData.BillDetails[i].Amount;
                        } else {
                            oModelData.TotalSanctionedAmount = parseFloat(oModelData.oSelectedRow.Amtclaim).toFixed(2);
                        }

                    } // added for TR S4DK901746
                } else if (oModelData.oSelectedRow.Reimtypd === "House Maintenance Expense") {

                    //for (var i = 0; i < oModelData.BillDetails.length; i++) {

                    var claimAmt = oModelData.oSelectedRow.Amtclaim;


                    if (parseFloat(claimAmt) <= parseFloat(sMaxPrice)) {
                        oModelData.TotalSanctionedAmount = parseFloat(claimAmt).toFixed(2);
                        //oModelData.BillAmount = parseFloat(claimAmt).toFixed(2);
                    } else {
                        oModelData.TotalSanctionedAmount = parseFloat(sMaxPrice).toFixed(2);
                        //oModelData.BillAmount = parseFloat(sMaxPrice).toFixed(2);
                    }
                    //oModelData.oSelectedRow.SanctionedAmount = (oModelData.oSelectedRow.SanctionedAmount).toFixed(2)
                    // for (var i = 0; i < oModelData.BillDetails.length; i++) {
                    //     oModelData.BillDetails[i].SanctionedAmount = "";
                    //     fTotalAmount = parseFloat(oModelData.BillDetails[i].Amount) + fTotalAmount;
                    //     if (parseFloat(oModelData.BillDetails[i].Amount) <= fparseFloat(sMaxPrice)) {
                    //         oModelData.BillDetails[i].SanctionedAmount = oModelData.BillDetails[i].Amount;
                    //     } else {
                    //         oModelData.BillDetails[i].SanctionedAmount = parseFloat(sMaxPrice).toFixed(2);
                    //     }
                    //     sMaxPrice = parseFloat(sMaxPrice) - parseFloat(oModelData.BillDetails[i].Amount);
                    //     if (sMaxPrice <= 0) {
                    //         sMaxPrice = 0;
                    //     }

                    //     //Sanctioned Amount logic
                    //     fTotalSanctionedAmount = fTotalSanctionedAmount + parseFloat(oModelData.BillDetails[i].SanctionedAmount);//parseFloat(oModelData.oSelectedRow.Maxpric);
                    // } 
                    //calculate sanctioned amount comparing with claim amount
                    // oModelData.oSelectedRow.Amtclaim = oModelData.oSelectedRow.Amtclaim === "" ? "0.00" : oModelData.oSelectedRow.Amtclaim;
                    // if (parseFloat(oModelData.TotalSanctionedAmount) <= parseFloat(oModelData.oSelectedRow.Amtclaim)) {
                    //     //fTotalSanctionedAmount = oModelData.BillDetails[i].Amount;
                    // } else {
                    //     oModelData.TotalSanctionedAmount = parseFloat(oModelData.oSelectedRow.Amtclaim).toFixed(2);
                    // }
                }
                else if (oModelData.oSelectedRow.Reimtypd === "Refreshment") {
                    var claimAmt = oModelData.oSelectedRow.Amtclaim;
                    if (parseFloat(claimAmt) <= parseFloat(sMaxPrice)) {
                        oModelData.TotalSanctionedAmount = parseFloat(claimAmt).toFixed(2);
                    } else {
                        oModelData.TotalSanctionedAmount = parseFloat(sMaxPrice).toFixed(2);
                    }
                }
                else if (oModelData.oSelectedRow.Reimtypd === "Disability") { //Disability
                    var fAmt = oModelData.oSelectedRow.Eliamt;
                    var claimAmt = oModelData.oSelectedRow.Amtclaim; // added on 23.08.23 as claimAmt undefined.
                    if (parseFloat(claimAmt) <= parseFloat(fAmt)) {
                        oModelData.TotalSanctionedAmount = parseFloat(claimAmt).toFixed(2);
                    } else if (parseFloat(claimAmt) > parseFloat(fAmt)){
                        oModelData.TotalSanctionedAmount = parseFloat(fAmt).toFixed(2);
                    }
                    // oModelData.TotalSanctionedAmount = parseFloat(fAmt).toFixed(2);

                }
                oModel.updateBindings(true);
                oModel.refresh();  // SOA Priyanka 26-8-2022 S4DK907327
            },

            onLiveChangeApprovedLiters: function (oEvent) {
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var sValue = oEvent.getSource().getValue();
                var oInput = this.getView().byId("idTotalSanctionamount");
                var oInputAppLit = this.getView().byId("idAppovedLitresInp");
                // sValue = sValue.trim();
                // if (sValue.charAt(sValue.length - 1) === ".") {
                //     sValue = sValue.slice(0, -1);
                // }
                //var regex = /^\d+(?:\.\d{0,9})$/;
                if (sValue === "") {
                    oModelData.TotalSanctionedAmount = "0.00";
                    oInput.setValue("0.00");
                    oModelData.TotalApprovedLitres = "";
                    return;
                }
                var regex = /^\d{0,9}(\.\d{0,9})?$/;
                if (regex.test(sValue)) {
                    if (oModelData.oSelectedRow.Mis7 === "DGM" || oModelData.oSelectedRow.Mis7 === "LDM" || oModelData.oSelectedRow.Mis7 === "ZM" || oModelData.oSelectedRow.Mis7 === "GM") {
                        oModelData.TotalSanctionedAmount = (parseFloat(sValue) * parseFloat(oModelData.TotalAvgRate)).toFixed(2);
                        /*
                                                //calculate sanctioned amount comparing with claim amount
                                                oModelData.oSelectedRow.Amtclaim = oModelData.oSelectedRow.Amtclaim === "" ? "0.00" : oModelData.oSelectedRow.Amtclaim;
                                                if (parseFloat(oModelData.TotalSanctionedAmount) <= parseFloat(oModelData.oSelectedRow.Amtclaim)) {
                                                    //fTotalSanctionedAmount = oModelData.BillDetails[i].Amount;
                                                } else {
                                                    oModelData.TotalSanctionedAmount = parseFloat(oModelData.oSelectedRow.Amtclaim).toFixed(2);
                                                }
                        
                                                oInput.setValue(oModelData.TotalSanctionedAmount);//
                                                */
                        oInput.setValue((parseFloat(sValue) * parseFloat(oModelData.TotalAvgRate)).toFixed(2));
                    } else {
                        if (parseFloat(sValue) <= parseFloat(oModelData.oSelectedRow.Eliamt)) {
                            oModelData.TotalSanctionedAmount = (parseFloat(sValue) * parseFloat(oModelData.TotalAvgRate)).toFixed(2);
                            /*
                             //calculate sanctioned amount comparing with claim amount
                             oModelData.oSelectedRow.Amtclaim = oModelData.oSelectedRow.Amtclaim === "" ? "0.00" : oModelData.oSelectedRow.Amtclaim;
                             if (parseFloat(oModelData.TotalSanctionedAmount) <= parseFloat(oModelData.oSelectedRow.Amtclaim)) {
                                 //fTotalSanctionedAmount = oModelData.BillDetails[i].Amount;
                             } else {
                                 oModelData.TotalSanctionedAmount = parseFloat(oModelData.oSelectedRow.Amtclaim).toFixed(2);
                             }
                             oInput.setValue(oModelData.TotalSanctionedAmount);//
                             */
                            oInput.setValue((parseFloat(sValue) * parseFloat(oModelData.TotalAvgRate)).toFixed(2));
                        } else {
                            oModelData.TotalSanctionedAmount = (parseFloat(oModelData.oSelectedRow.Eliamt) * parseFloat(oModelData.TotalAvgRate)).toFixed(2);
                            /*
                            //calculate sanctioned amount comparing with claim amount
                            oModelData.oSelectedRow.Amtclaim = oModelData.oSelectedRow.Amtclaim === "" ? "0.00" : oModelData.oSelectedRow.Amtclaim;
                            if (parseFloat(oModelData.TotalSanctionedAmount) <= parseFloat(oModelData.oSelectedRow.Amtclaim)) {
                                //fTotalSanctionedAmount = oModelData.BillDetails[i].Amount;
                            } else {
                                oModelData.TotalSanctionedAmount = parseFloat(oModelData.oSelectedRow.Amtclaim).toFixed(2);
                            }
                            oInput.setValue(oModelData.TotalSanctionedAmount);//
                            */
                            oInput.setValue((parseFloat(oModelData.oSelectedRow.Eliamt) * parseFloat(oModelData.TotalAvgRate)).toFixed(2));
                        }
                    }


                } else {
                    //error message
                    oModelData.TotalSanctionedAmount = "0.00";
                    oInput.setValue("0.00");
                    oModelData.TotalApprovedLitres = "";
                    oInputAppLit.setValue("");
                    MessageBox.show(
                        "Invalid entry", {
                        icon: MessageBox.Icon.ERROR,
                        title: "Error",
                        actions: [MessageBox.Action.OK],
                        //emphasizedAction: MessageBox.Action.YES,
                        onClose: function (oAction) {
                            / * do something * /
                            if (oAction === "OK") {
                            }
                        }
                    }
                    );

                }

                /* if (isNaN(sValue) === true || sValue !== "") {
                     oModelData.TotalSanctionedAmount = (parseFloat(sValue) * parseFloat(oModelData.TotalAvgRate)).toFixed(2);
                     oModelData.TotalApprovedLitres = parseFloat(sValue).toString()
                     // sValue = 0;
                 } else {
                     oModelData.TotalSanctionedAmount = "0.00";
                     oModelData.TotalApprovedLitres = "0.00";
                 }*/

                // oModelData.oSelectedRow.Applit = oEvent.getSource().getValue();
                //this.itemCalculation(oEvent.getSource().getValue());
                // oModel.updateBindings(true);
                var oModelDriver = this.getView().getModel("DriverData");
                var oModelDriverData = oModelDriver.getData();
                var v = parseFloat(oModelDriverData.FuelDriverDetails[26].declaration) + parseFloat(oModelData.TotalSanctionedAmount);
                oModelDriverData.FuelDriverDetails[27].declaration = v.toFixed(2);
                oModelDriver.updateBindings(true);
                oModelDriver.refresh();  // SOA Priyanka 26-8-2022 S4DK907327
            },

            onPressApproveDetail: function (oEvent) {
                this.onUpdate("APP");
            },

            onPressRejectDetail: function () {
                var that = this;
                var oView = this.getView();
                // create dialog lazily
                if (!this.byId("openDialog")) {
                    // load asynchronous XML fragment
                    Fragment.load({
                        id: oView.getId(),
                        name: "zbreimbappr.fragment.RejectionReason",
                        controller: this
                    }).then(function (oDialog) {
                        // connect dialog to the root view 
                        //of this component (models, lifecycle)
                        oView.addDependent(oDialog);
                        oDialog.open();
                        that.byId("idRejReasonTxtArea").setVisible(true).setValue("")
                    });
                } else {
                    this.byId("openDialog").open();
                    this.byId("idRejReasonTxtArea").setVisible(true).setValue("")
                }
            },

            closeDialog: function () {
                this.byId("openDialog").close();
            },

            onPressOKReject: function () {
                var oTextArea = this.byId("idRejReasonTxtArea");
                if (oTextArea.getValue().trim() !== "") {
                    this.onUpdate("REJ");
                } else {
                    MessageToast.show("Enter rejection reason")
                }
            },

            onUpdate: function (sType) {
                var that = this;
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var oData = oModelData.oSelectedRow;
                var oEntry = oData;
                if (oModelData.oSelectedRow.Reimtypd === "NewsPaper") {
                    oEntry.Appamt = formatter.netPayableSanctionedAmount(oModelData.TotalSanctionedAmount, oModelData.oSelectedRow.Newspapersale);
                } else if (oModelData.oSelectedRow.Reimtypd === "Mobile") {
                    oEntry.Appamt = oModelData.TotalSanctionedAmount;
                } else if (oModelData.oSelectedRow.Reimtypd === "High Speed Internet") {
                    oEntry.Appamt = oModelData.TotalSanctionedAmount;
                } else if (oModelData.oSelectedRow.Reimtypd === "House Maintenance Expense") {
                    oEntry.Appamt = oModelData.TotalSanctionedAmount;
                } else if (oModelData.oSelectedRow.Reimtypd === "Refreshment") {// Refreshment Expense
                    oEntry.Appamt = oModelData.TotalSanctionedAmount; 
                } else if (oModelData.oSelectedRow.Reimtypd === "Disability") {// Disability Expense
                    oEntry.Appamt = oModelData.TotalSanctionedAmount;
                }  
                else if (oModelData.oSelectedRow.Reimtypd === "Fuel") {

                    if (oModelData.oSelectedRow.Mis7 === "") {//non AGM and DGM
                        if (oModelData.oSelectedRow.Claimtyp === "R") {//Reimbursement
                            oEntry.Appamt = formatter.calculateSanctionedAmountDeclaration(oModelData.oSelectedRow.Amtclaim, oModelData.TotalSanctionedAmount); //Total Sanctioned Amount
                            oEntry.Applit = oModelData.TotalApprovedLitres; //Total Approved Litres
                        } else {//Declaration
                            oEntry.Appamt = formatter.calculateSanctionedAmountDeclaration(oModelData.oSelectedRow.Amtclaim, oModelData.oSelectedRow.Eliamt);
                        }
                    } else { //AGM and DMG
                        if (oModelData.oSelectedRow.Claimtyp === "R") {//Reimbursement 
                            oEntry.Appamt = formatter.calculateSanctionedAmountDeclaration(oModelData.oSelectedRow.Amtclaim, oModelData.oSelectedRow.Eliamt);
                        } else {
                            oEntry.Appamt = formatter.numberUnit(oModelData.oSelectedRow.Amtclaim);
                        }
                    }

                    if (oModelData.oSelectedRow.Claimtyp === "D") { //S4DK907052 manisha
                        if (parseFloat(oEntry.Appamt) > parseFloat(oModelData.oSelectedRow.Addl5)) {
                            MessageBox.error("Sanction Amount cannot be greater than Eligibility Amount.");
                            return;
                        }
                    }

                    if (oModelData.oSelectedRow.Claimtyp === "R" && oModelData.oSelectedRow.Addl4 === "Level2") {//Reimbursement) {//Reimbursement
                        var a = parseFloat(oModelData.oSelectedRow.Drivtot) + parseFloat(oModelData.TotalSanctionedAmount);
                        oEntry.Appamt = a.toFixed(2);
                    }
                } else if (oModelData.oSelectedRow.Reimtypd === "E-VEHICLE") {

                    if (oModelData.oSelectedRow.Mis7 === "") {//non AGM and DGM
                        if (oModelData.oSelectedRow.Claimtyp === "R") {//Reimbursement
                            oEntry.Appamt = formatter.calculateSanctionedAmountDeclaration(oModelData.oSelectedRow.Amtclaim, oModelData.TotalSanctionedAmount); //Total Sanctioned Amount
                            oEntry.Applit = oModelData.TotalApprovedLitres; //Total Approved Litres
                        } else {//Declaration
                            oEntry.Appamt = formatter.calculateSanctionedAmountDeclaration(oModelData.oSelectedRow.Amtclaim, oModelData.oSelectedRow.Eliamt);
                        }
                    } else { //AGM and DMG
                        if (oModelData.oSelectedRow.Claimtyp === "R") {//Reimbursement 
                            oEntry.Appamt = formatter.calculateSanctionedAmountDeclaration(oModelData.oSelectedRow.Amtclaim, oModelData.oSelectedRow.Eliamt);
                        } else {
                            oEntry.Appamt = formatter.numberUnit(oModelData.oSelectedRow.Amtclaim);
                        }
                    }

                    if (oModelData.oSelectedRow.Claimtyp === "D") { //S4DK907052 manisha
                        if (parseFloat(oEntry.Appamt) > parseFloat(oModelData.oSelectedRow.Addl5)) {
                            MessageBox.error("Sanction Amount cannot be greater than Eligibility Amount.");
                            return;
                        }
                    }

                    if (oModelData.oSelectedRow.Claimtyp === "R" && oModelData.oSelectedRow.Addl4 === "Level2") {//Reimbursement) {//Reimbursement
                        var a = parseFloat(oModelData.oSelectedRow.Drivtot) + parseFloat(oModelData.TotalSanctionedAmount);
                        oEntry.Appamt = a.toFixed(2);
                    }
                }
                Busy.show(0);
                var sURL = "";
                var sMethod = "";
                var sSuccessMsg = ""
                var fnCall = "";
                sURL = "/AppHeaderSet(Reimtype='" + oData.Reimtype + "',Reqid='" + oData.Reqid + "')";
                sMethod = "PUT";
                if (sType === "APP") {
                    sSuccessMsg = "Request approved successfully";
                    oData.Addl1 = "APP";
                    oData.Addl2 = "";
                } else {
                    sSuccessMsg = "Request rejected successfully";
                    oData.Addl1 = "REJ";
                    oData.Addl2 = this.byId("idRejReasonTxtArea").getValue();
                    this.byId("openDialog").close();
                }
                this.oDataModel.update(sURL, oEntry, {
                    method: sMethod,
                    success: function (oData, oResponse) {
                        console.log(oData);

                        Busy.hide();
                        MessageBox.show(
                            sSuccessMsg, {
                            icon: MessageBox.Icon.SUCCESS,
                            title: "Success",
                            actions: [MessageBox.Action.OK],
                            //emphasizedAction: MessageBox.Action.YES,
                            onClose: function (oAction) {
                                / * do something * /
                                if (oAction === "OK") {
                                    that.onBack();
                                }
                            }
                        }
                        );
                    },
                    error: function (oError) {
                        console.log(oError);
                        var sErrorMsg = JSON.parse(oError.responseText).error.message.value;
                        Busy.hide();
                        MessageBox.show(
                            sErrorMsg, {
                            icon: MessageBox.Icon.ERROR,
                            title: "Error",
                            actions: [MessageBox.Action.OK],
                            //emphasizedAction: MessageBox.Action.YES,
                            onClose: function (oAction) {
                                / * do something * /
                            }
                        }
                        );
                    }
                });
            }

        });
    });
