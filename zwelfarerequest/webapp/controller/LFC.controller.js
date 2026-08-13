sap.ui.define([

    // "sap/ui/core/mvc/Controller"

    "zwelfarerequest/controller/BaseController",

    "sap/ui/model/json/JSONModel",

    "sap/m/MessageBox",

    "sap/m/MessageToast",

    "sap/ui/core/format/DateFormat",

    "zwelfarerequest/model/formatter",

    'sap/m/Dialog',

    'sap/m/Button',

    'sap/m/ButtonType',

    'sap/m/Text'

],

    /**

     * @param {typeof sap.ui.core.mvc.Controller} Controller

     */

    function (BaseController, JSONModel, MessageBox, MessageToast, formatter, Dialog, Button, ButtonType, Text) {

        "use strict";



        var that, LfcHeaderMDL, LfcClaimHistoryMDL, sPernr, sOthersPernr, sRequestId, EligibleAmount, sSelReqID = "", sSelPernr = "";



        return BaseController.extend("zwelfarerequest.controller.LFC", {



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

                                    visible: "{LfcHeaderMDL>/SubmitVisible}",

                                    press: this.onPressSubmit.bind(this),

                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })

                                }),

                                new sap.m.Button({

                                    text: "Cancel",

                                    type: "Reject",

                                    visible: "{LfcHeaderMDL>/SubmitVisible}",

                                    press: this.onPressCancel.bind(this),

                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })

                                })

                            ]

                        });

                        oToolbar.addContent(oHBox);

                    }

                }

                this.getOwnerComponent().getRouter().getRoute('lfc').attachPatternMatched(this._onObjectMatched, this);

            },



            _onObjectMatched: function (oEvent) {

                that = this;



                LfcHeaderMDL = new JSONModel([]);

                this.getView().setModel(LfcHeaderMDL, "LfcHeaderMDL");

                LfcHeaderMDL.setSizeLimit("10000");



                LfcClaimHistoryMDL = new JSONModel([]);

                this.getView().setModel(LfcClaimHistoryMDL, "LfcClaimHistoryMDL");

                LfcClaimHistoryMDL.setSizeLimit("10000");



                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();

                sPernr = fnGetuser.substring(2, 7);



                // sPernr = "16987";

                // sPernr = "17208";

                // sPernr = "23651";



                sOthersPernr = "";



                var oBackEndModel = this.getOwnerComponent().getModel("LfcHeaderOData");

                sap.ui.core.BusyIndicator.show();



                //Displaying Header details

                oBackEndModel.read("/HeaderSet(Reqid='',Pernr='" + sPernr + "',Otherpernr='" + sOthersPernr + "')", {

                    urlParameters: {

                        "$expand": "ClaimHistory"

                    },

                    success: (that._fLfcHeaderSuccess),

                    error: (that._fBackEndInvocationError)

                });



            },



            _fLfcHeaderSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();

                that.getView().getModel("LfcHeaderMDL").setData(oData);



                EligibleAmount = oData.TotEligibleAmt;

                that.getView().getModel("LfcHeaderMDL").setProperty("/TotEligibleAmt", "");

                that.getView().getModel("LfcHeaderMDL").setProperty("/DaysClaimed", "");



                //Removing intial zeros from PF in Header

                var HeaderPF1 = that.getView().getModel("LfcHeaderMDL").getProperty("/Pernr");

                var HeaderPF = HeaderPF1.substring(3, 8);

                that.getView().getModel("LfcHeaderMDL").setProperty("/Pernr", HeaderPF);

            },



            onChangeDays: function (oEvent) {

                var days;

                var maxDays = Number(that.getView().getModel("LfcHeaderMDL").getProperty("/MaxEligDays"));

                var totApprDays = Number(that.getView().getModel("LfcHeaderMDL").getProperty("/TotalAppDays"));

                if (oEvent.getSource().getValue() <= maxDays) {

                    days = oEvent.getSource().getValue();

                }

                // else if (oEvent.getSource().getValue() <= maxDays && oEvent.getSource().getValue() > totApprDays) {

                //     days = totApprDays;

                // }

                else {

                    sap.m.MessageBox.error("No of Days Claimed cannot be greater than Maximum Eligible Days");

                }

                var TotalDep = Number(that.getView().getModel("LfcHeaderMDL").getProperty("/NoofDep")) + 1;

                var TotEligibleAmount = TotalDep * Number(days) * Number(EligibleAmount);

                that.getView().getModel("LfcHeaderMDL").setProperty("/TotEligibleAmt", parseFloat(TotEligibleAmount).toFixed(2));

            },



            onChangeSection: function (oEvent) {



                // //hide Cancel History Button

                // this.getView().byId("idHistoryBtnCancel").setVisible(false);

                // that.getView().byId("idHistoryTable").removeSelections();



                var oTitle = oEvent.getParameters().section._sInternalTitle;

                if (oTitle == "Create Request" || oTitle == "CREATE REQUEST") {

                    this.getView().getModel("LfcHeaderMDL").setProperty("/SubmitVisible", true);

                }

                if (oTitle == "Claim History" || oTitle == "CLAIM HISTORY") {

                    this.getView().getModel("LfcHeaderMDL").setProperty("/SubmitVisible", false);



                    var aFilters = [];

                    var sPfNo = this.getView().getModel("LfcHeaderMDL").getProperty("/Pernr");



                    if (sPfNo) {

                        aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPfNo));



                        var oBackEndModel = this.getOwnerComponent().getModel("LfcHeaderOData");

                        sap.ui.core.BusyIndicator.show();



                        //Claim History Table - Read call

                        oBackEndModel.read("/HeaderSet(Reqid='',Pernr='" + sPfNo + "',Otherpernr='')", {

                            urlParameters: {

                                "$expand": "ClaimHistory"

                            },

                            success: (that._fGetClaimHisTSuccess),

                            error: (that._fBackEndInvocationError)

                        });

                    }

                }

            },



            _fGetClaimHisTSuccess: function (oData) {



                sap.ui.core.BusyIndicator.hide();

                that.getView().getModel("LfcClaimHistoryMDL").setData(oData.ClaimHistory.results);

                that.getView().getModel("LfcClaimHistoryMDL").updateBindings();



            },



            onPressSubmit: function () {

                // var oDatTime1 = new Date();

                // var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({

                //     pattern: "yyyyMMddHHmmss",

                // });

                // var oDatTime = oFormatDate.format(oDatTime1);



                // if (sOthersPernr !== "") { //otherPernr

                //     sRequestId = "LFC" + oDatTime + sOthersPernr;

                // } else { //pernr

                //     sRequestId = "LFC" + oDatTime + sPernr;

                // }



                var StrDt = new Date(that.getView().byId("idStdt").getDateValue());

                var EnDt = new Date(that.getView().byId("idEndt").getDateValue());

                var diff = Math.abs(StrDt.getTime() - EnDt.getTime());

                var diffD = (Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1);

                that.getView().getModel("LfcHeaderMDL").setProperty("/TotalLfcDays", diffD);

                if (diffD > 7) {

                    sap.m.MessageBox.error("LFC Incentive Start Date and End Date should be less than 7 Days");

                    that.getView().getModel("LfcHeaderMDL").setProperty("/TotalLfcDays", "");

                    return;

                }



                if (this.getView().getModel("LfcHeaderMDL").getProperty("/DaysClaimed") == "") {

                    sap.m.MessageBox.error("Please enter Number of Days to submit the request");

                }

                else {



                    var oClaimType = "LFC";

                    sRequestId = this.getView().getModel("LfcHeaderMDL").getProperty("/Reqid");

                    var oName = this.getView().getModel("LfcHeaderMDL").getProperty("/Name");

                    var oPernr = this.getView().getModel("LfcHeaderMDL").getProperty("/Pernr");

                    // var oOtherpernr = this.getView().getModel("LfcHeaderMDL").getProperty("/Otherpernr");

                    var oCadreName = this.getView().getModel("LfcHeaderMDL").getProperty("/CadreName");

                    var oBranchName = this.getView().getModel("LfcHeaderMDL").getProperty("/BranchName");

                    var oZoneName = this.getView().getModel("LfcHeaderMDL").getProperty("/ZoneName");

                    var oAccountNo = this.getView().getModel("LfcHeaderMDL").getProperty("/AccountNo");

                    var oAvailStDt = this.getView().getModel("LfcHeaderMDL").getProperty("/AvailStDt");

                    var oAvailEndDt = this.getView().getModel("LfcHeaderMDL").getProperty("/AvailEndDt");

                    var oTotalAppDays = this.getView().getModel("LfcHeaderMDL").getProperty("/TotalAppDays");

                    var oMaxEligDays = this.getView().getModel("LfcHeaderMDL").getProperty("/MaxEligDays");

                    var oBlockStdt = this.getView().getModel("LfcHeaderMDL").getProperty("/BlockStdt");

                    var oBlockEndt = this.getView().getModel("LfcHeaderMDL").getProperty("/BlockEndt");

                    var oNoofDep = this.getView().getModel("LfcHeaderMDL").getProperty("/NoofDep");

                    var oDaysClaimed = Number(this.getView().getModel("LfcHeaderMDL").getProperty("/DaysClaimed"));

                    var oTotEligibleAmt = this.getView().getModel("LfcHeaderMDL").getProperty("/TotEligibleAmt");

                    var oStrDt = this.getView().getModel("LfcHeaderMDL").getProperty("/LfcIncStdt");

                    var oEndDt = this.getView().getModel("LfcHeaderMDL").getProperty("/LfcIncEnddt");



                    //Payload for Submit

                    var oTemp_JSON = new JSONModel({

                        "Reqid": sRequestId,

                        "Pernr": oPernr,

                        // "Otherpernr" : sOthersPernr,

                        "Name": oName,

                        "CadreName": oCadreName,

                        "BranchName": oBranchName,

                        "ZoneName": oZoneName,

                        "AccountNo": oAccountNo,

                        "AvailStDt": oAvailStDt,

                        "AvailEndDt": oAvailEndDt,

                        "TotalAppDays": oTotalAppDays,

                        "MaxEligDays": oMaxEligDays,

                        "BlockStdt": oBlockStdt,

                        "BlockEndt": oBlockEndt,

                        "NoofDep": oNoofDep,

                        "DaysClaimed": oDaysClaimed,

                        "TotEligibleAmt": oTotEligibleAmt,

                        "LfcIncStdt": oStrDt,

                        "LfcIncEnddt": oEndDt

                    });



                    var oBackEndModel = this.getOwnerComponent().getModel("LfcHeaderOData");

                    sap.ui.core.BusyIndicator.show(0);



                    oBackEndModel.create(

                        "/HeaderSet", oTemp_JSON.getData(), {

                        success: jQuery.proxy(this._fcreateSuccess, this),

                        error: jQuery.proxy(this._fBackEndInvocationError, this)

                    });

                }

            },



            _fcreateSuccess: function (oData, response) {

                sap.ui.core.BusyIndicator.hide();



                if (response.statusCode == "201") {



                    sap.m.MessageBox.success("Request: " + sRequestId + " submitted and sent for approval", {

                        title: "Success",

                        actions: [MessageBox.Action.OK],

                        emphasizedAction: sap.m.MessageBox.Action.OK

                    });

                    this.resetPageData();



                } else {

                    sap.m.MessageBox.error("Error Occured at backend", {

                        title: "Error"

                    });

                }



            },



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



            _fnDisplayOtherPernr: function (otherUser) {

                if (otherUser.trim() !== "") {

                    sOthersPernr = otherUser;

                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");

                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");

                    this.resetPageData();

                } else {

                    MessageToast.show("Enter Employee Number");

                }



            },



            onPressSelfUser: function (oEvent) {

                if (oEvent.getSource().getType() !== "Emphasized") {

                    sOthersPernr = "";

                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");

                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");

                    this.resetPageData();

                } else {

                    MessageToast.show("Already in self mode");

                }

            },



            onPressNavBack: function () {

                this.getOwnerComponent().getRouter().navTo("RouteView1");

            },





            resetPageData: function () {

                // sRequestId = "";



                var oBackEndModel = this.getOwnerComponent().getModel("LfcHeaderOData");

                sap.ui.core.BusyIndicator.show();



                if (sOthersPernr !== "") {

                    //OtherPerrn case



                    //Displaying Header details

                    oBackEndModel.read("/HeaderSet(Reqid='',Pernr='" + sPernr + "',Otherpernr='" + sOthersPernr + "')", {

                        urlParameters: {

                            "$expand": "ClaimHistory"

                        },

                        success: (that._fLfcHeaderSuccess),

                        error: (that._fBackEndInvocationError)

                    });



                }

                else {

                    //Pernr case



                    //Displaying Header details

                    oBackEndModel.read("/HeaderSet(Reqid='',Pernr='" + sPernr + "',Otherpernr='" + sOthersPernr + "')", {

                        urlParameters: {

                            "$expand": "ClaimHistory"

                        },

                        success: (that._fLfcHeaderSuccess),

                        error: (that._fBackEndInvocationError)

                    });



                }



            },



            onPressCancel: function () {

                that.getView().getModel("LfcHeaderMDL").setProperty("/DaysClaimed", "");

                that.resetPageData(); //to refresh upon submission

            },



            onchangeInStrtDt: function (oEvent) {

                var StrDt = new Date(that.getView().byId("idStdt").getDateValue());

                var EnDt = new Date(that.getView().byId("idEndt").getDateValue());

                var diff = Math.abs(StrDt.getTime() - EnDt.getTime());

                var diffD = (Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1);

                that.getView().getModel("LfcHeaderMDL").setProperty("/TotalLfcDays", diffD);

                if (diffD > 7) {

                    sap.m.MessageBox.error("LFC Incentive Start Date and End Date should be less than 7 Days");

                    that.getView().getModel("LfcHeaderMDL").setProperty("/TotalLfcDays", "");

                }



                // onchangeInStrtDt: function (oEvent) {

                //     var oView = this.getView();

                //     var oModel = oView.getModel("LfcHeaderMDL");



                //     var dStart = oView.byId("idStdt").getDateValue();

                //     var dEnd = oView.byId("idEndt").getDateValue();



                //     if (!dStart || !dEnd) {

                //         oModel.setProperty("/TotalLfcDays", "");

                //         oModel.setProperty("/DaysClaimed", "");

                //         oModel.setProperty("/TotEligibleAmt", "");

                //         return;

                //     }



                //     var startUTC = Date.UTC(dStart.getFullYear(), dStart.getMonth(), dStart.getDate());

                //     var endUTC = Date.UTC(dEnd.getFullYear(), dEnd.getMonth(), dEnd.getDate());

                //     var diffDays = Math.floor((endUTC - startUTC) / (1000 * 60 * 60 * 24)) + 1;



                //     if (isNaN(diffDays) || diffDays <= 0) {

                //         oModel.setProperty("/TotalLfcDays", "");

                //         oModel.setProperty("/DaysClaimed", "");

                //         oModel.setProperty("/TotEligibleAmt", "");

                //         sap.m.MessageBox.error("End date must be same as or after Start date");

                //         return;

                //     }



                //     if (diffDays > 7) {

                //         oModel.setProperty("/TotalLfcDays", "");

                //         oModel.setProperty("/DaysClaimed", "");

                //         oModel.setProperty("/TotEligibleAmt", "");

                //         sap.m.MessageBox.error("LFC Incentive Start Date and End Date should be less than or equal to 7 days");

                //         return;

                //     }



                //     oModel.setProperty("/TotalLfcDays", diffDays);

                //     var maxDays = Number(oModel.getProperty("/MaxEligDays"));

                //     var clampedDays = (isFinite(maxDays) && maxDays > 0) ? Math.min(diffDays, maxDays) : diffDays;

                //     oModel.setProperty("/DaysClaimed", clampedDays);



                //     var totalDep = Number(oModel.getProperty("/NoofDep")) + 1;

                //     var eligibleAmountRaw = oModel.getProperty("/EligibleAmount");

                //     var eligibleAmount = normalizeNumber(eligibleAmountRaw);

                //     if (!isFinite(eligibleAmount) || eligibleAmount < 0) {



                //         eligibleAmount = 500;

                //     }



                //     if (isFinite(totalDep) && totalDep >= 1 &&

                //         isFinite(clampedDays) && clampedDays > 0 &&

                //         isFinite(eligibleAmount) && eligibleAmount >= 0) {



                //         var total = totalDep * clampedDays * eligibleAmount;

                //         oModel.setProperty("/TotEligibleAmt", total.toFixed(2));

                //     } else {

                //         oModel.setProperty("/TotEligibleAmt", "");

                //     }



                //     function normalizeNumber(val) {

                //         if (val === null || val === undefined) return NaN;

                //         if (typeof val === "number") return val;

                //         if (typeof val === "string") {



                //             var cleaned = val.replace(/[₹,\s,]/g, "");

                //             var num = Number(cleaned);

                //             return isNaN(num) ? NaN : num;

                //         }

                //         return NaN;

                //     }

                // },



                // onChangeDays: function (oEvent) {

                //     var oModel = this.getView().getModel("LfcHeaderMDL");



                //     var rawVal = oEvent.getSource().getValue();

                //     var days = Number(rawVal);



                //     if (isNaN(days) || days <= 0) {

                //         sap.m.MessageBox.error("No of Days Claimed must be a positive number");

                //         oEvent.getSource().setValue("");

                //         oModel.setProperty("/DaysClaimed", "");

                //         oModel.setProperty("/TotEligibleAmt", "");

                //         return;

                //     }

                //     days = Math.floor(days);



                //     var maxDays = Number(oModel.getProperty("/MaxEligDays"));

                //     var totalLfcDays = Number(oModel.getProperty("/TotalLfcDays"));



                //     if (isFinite(maxDays) && maxDays > 0 && days > maxDays) {

                //         sap.m.MessageBox.error("No of Days Claimed cannot be greater than Maximum Eligible Days");

                //         days = maxDays;

                //     }

                //     if (isFinite(totalLfcDays) && totalLfcDays > 0 && days > totalLfcDays) {

                //         sap.m.MessageBox.error("No of Days Claimed cannot be greater than the LFC days between Start and End date");

                //         days = totalLfcDays;

                //     }



                //     oModel.setProperty("/DaysClaimed", days);



                //     var totalDep = Number(oModel.getProperty("/NoofDep")) + 1;

                //     var eligibleAmount = oModel.getProperty("/EligibleAmount");

                //     eligibleAmount = (typeof eligibleAmount === "string")

                //         ? Number(eligibleAmount.replace(/[₹,\s]/g, ""))

                //         : Number(eligibleAmount);



                //     if (isFinite(totalDep) && totalDep >= 1 &&

                //         isFinite(days) && days > 0 &&

                //         isFinite(eligibleAmount) && eligibleAmount >= 0) {



                //         var total = totalDep * days * eligibleAmount;

                //         oModel.setProperty("/TotEligibleAmt", total.toFixed(2));

                //     } else {

                //         oModel.setProperty("/TotEligibleAmt", "");

                //     }

                // },

                // //History - Selection of item from History Table

                // onPressItem: function (oEvent) {

                //     var sSelItem = oEvent.getParameters("selectedItem").listItem.getBindingContext("LfcClaimHistoryMDL").getObject();

                //     sSelReqID = sSelItem.Reqid;

                //     sSelPernr = this.getView().getModel("LfcHeaderMDL").getProperty("/Pernr");

                //     if (sSelItem.ClaimStatus == "P") { //Pending

                //         this.getView().byId("idHistoryBtnCancel").setVisible(true);

                //     } else {

                //         this.getView().byId("idHistoryBtnCancel").setVisible(false);

                //     }

                // },



                // //History - Cancellation of Request

                // onPressHistoryCancel: function () {



                //     var dialog = new sap.m.Dialog({

                //         title: 'Confirmation',

                //         type: 'Message',

                //         content: new sap.m.Text({ text: 'Are you sure you want to cancel the request?' }),

                //         beginButton: new sap.m.Button({

                //             type: ButtonType.Emphasized,

                //             text: 'Submit',

                //             press: function () {



                //                 var oLFCHistData = {};



                //                 oLFCHistData.Reqid = sSelReqID;



                //                 //Payload for Cancel

                //                 var oTemp_JSON = new JSONModel({

                //                     "Reqid": sSelReqID,

                //                     // "Pernr": sSelPernr

                //                 });



                //                 var oBackEndModel = that.getOwnerComponent().getModel("LfcHeaderOData");

                //                 oBackEndModel.setUseBatch(false);

                //                 sap.ui.core.BusyIndicator.show(0);



                //                 oBackEndModel.create(

                //                     "/ClaimHistorySet", oTemp_JSON.getData(), {

                //                     success: jQuery.proxy(that._fCancelHistorySuccess, that),

                //                     error: jQuery.proxy(that._fBackEndInvocationError, that)

                //                 });



                //                 // MessageToast.show('Cancellation Request - sent for approval!');

                //                 dialog.close();

                //             }

                //         }),

                //         endButton: new sap.m.Button({

                //             text: 'Cancel',

                //             press: function () {

                //                 dialog.close();

                //             }

                //         }),

                //         afterClose: function () {

                //             dialog.destroy();

                //         }

                //     });



                //     dialog.open();



                // },



                // _fCancelHistorySuccess: function (oData, response) {

                //     sap.ui.core.BusyIndicator.hide();



                //     that.getView().byId("idHistoryBtnCancel").setVisible(false);

                //     that.getView().byId("idHistoryTable").removeSelections();



                //     var oBackEndModel = this.getOwnerComponent().getModel("LfcHeaderOData");

                //     sap.ui.core.BusyIndicator.show();



                //     //Claim History Table - Read call

                //     oBackEndModel.read("/HeaderSet(Reqid='',Pernr='" + sSelPernr + "',Otherpernr='')", {

                //         urlParameters: {

                //             "$expand": "ClaimHistory"

                //         },

                //         success: (that._fGetClaimHisTSuccess),

                //         error: (that._fBackEndInvocationError)

                //     });

            }



        });

    });