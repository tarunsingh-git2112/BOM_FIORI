sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "zbwelfarereq/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/DateFormat",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "zbwelfarereq/model/formatter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, DateFormat, MessageBox, MessageToast, UploadCollectionParameter, formatter) {
        "use strict";

        var that, CollegeFeesHeaderLocalMDL, CollegeFeesCreateLocalMDL, CollegeFeesHistoryModel, sPernr, sOthersPerrn, sRequestId, oAcadYear, oWardNameSetModel, oServiceModel;

        return BaseController.extend("zbwelfarereq.controller.CollegeFees", {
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
                                    visible: "{CollegeFeesCreateLocalMDL>/SubmitVisible}",
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Reject",
                                    visible: "{CollegeFeesCreateLocalMDL>/SubmitVisible}",
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute("collegeFees").attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function () {
                that = this;

                //Header Model
                CollegeFeesHeaderLocalMDL = new JSONModel([]);
                this.getView().setModel(CollegeFeesHeaderLocalMDL, "CollegeFeesHeaderLocalMDL");
                CollegeFeesHeaderLocalMDL.setSizeLimit("10000");

                //Create Model
                CollegeFeesCreateLocalMDL = new JSONModel([]);
                this.getView().setModel(CollegeFeesCreateLocalMDL, "CollegeFeesCreateLocalMDL");
                CollegeFeesCreateLocalMDL.setSizeLimit("10000");

                //Attachment
                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel();

                //Ward Model
                oWardNameSetModel = new JSONModel();
                this.getView().setModel(oWardNameSetModel, "oWardNameSetModel");
                oWardNameSetModel.setSizeLimit("10000");

                //Claim History
                var sEmptyUC = [];
                CollegeFeesHistoryModel = new JSONModel([]);
                CollegeFeesHistoryModel.setData(sEmptyUC);
                this.getView().setModel(CollegeFeesHistoryModel, "CollegeFeesHistoryModel");

                //Acad Year
                var date = new Date(),
                    currentYear = date.getFullYear(),
                    nextYear = currentYear + 1,
                    preYear = currentYear - 1,
                    defaultSelYear = preYear + "-" + currentYear;
                oAcadYear = new sap.ui.model.json.JSONModel({
                    Years: [{ Years: preYear + "-" + currentYear }, { Years: currentYear + "-" + nextYear }],
                });
                this.getView().setModel(oAcadYear, "oAcadYear");
                oAcadYear.setDefaultBindingMode("TwoWay");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "32990";
                // sPernr = "25265";
                // sPernr = "12144";
                // sPernr = "30125";
                // sPernr = "20529";
                // sPernr = "25801";
                sPernr = "15440";

                sOthersPerrn = "33139";
                //sOthersPerrn = "";

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                //Displaying Header details
                oBackEndModel.read("/AppHeaderSet(Pernr='" + sPernr + "',Otherpernr='" + sOthersPerrn + "')", {
                    // oBackEndModel.read("/SubscriptionHeaderSet()", {
                    // filters: aFilters,
                    success: (that._fGetCollegeFeesHeadSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // begin of commenting of code - as applicable only for switch-user
                // var aFilters = [];
                // aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                // //Eligible Amount
                // oBackEndModel.read("/AppAmountSet(Pernr='" + sPernr + "',year='" + defaultSelYear + "')", {
                // // oBackEndModel.read("/SubscriptionHeaderSet()", {
                //     // filters: aFilters,
                //     success: (that._fGetEligibleAmtSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                // //Ward Name and No
                // oBackEndModel.read("/AppChildNoSet()", {
                // // oBackEndModel.read("/SubscriptionHeaderSet()", {
                //     filters: aFilters,
                //     success: (that._fGetWardListSuccess),
                //     error: (that._fBackEndInvocationError)
                // });
                // end of commenting of code - as applicable only for switch-user

                //Fee Date
                // this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/MinFeeDate", new Date(date.getFullYear() - 1, '03', '01')); //Apr-Mar
                // this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/MaxFeeDate", new Date(date.getFullYear(), '02', '31')); //Apr-Mar
                this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/MinFeeDate", new Date(date.getFullYear() - 1, '05', '01')); //June-May
                this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/MaxFeeDate", new Date(date.getFullYear(), '04', '31')); //June-May
                this.byId("idFeeDate").setInitialFocusedDateValue(new Date(date.getFullYear() - 1, '03', '01'));
            },

            //Header
            _fGetCollegeFeesHeadSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("CollegeFeesHeaderLocalMDL").setData(oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("CollegeFeesHeaderLocalMDL").getProperty("/Pernr");
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("CollegeFeesHeaderLocalMDL").setProperty("/Pernr", HeaderPF);

                //Fetching details for success other-pernr
                that._getEligibilty_WardList();
            },

            //Read calls to fecth Eligibility and Ward details
            _getEligibilty_WardList: function () {
                //Acad Year
                var sdefaultSelYear = this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZacademicYear");
                var oBackEndModel = this.getOwnerComponent().getModel();
                if (sOthersPerrn !== "") {
                    sap.ui.core.BusyIndicator.show();
                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOthersPerrn));

                    //Eligible Amount
                    oBackEndModel.read("/AppAmountSet(Pernr='" + sOthersPerrn + "',year='" + sdefaultSelYear + "')", {
                        success: (that._fGetEligibleAmtSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                    //Ward Name and No
                    oBackEndModel.read("/AppChildNoSet()", {
                        filters: aFilters,
                        success: (that._fGetWardListSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            //Eligible Amount
            _fGetEligibleAmtSuccess: function (oData) {
                console.log("Eligible Amount Response:", oData);
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZeligibleAmount", oData.Amount);
            },

            //Ward List
            _fGetWardListSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                oWardNameSetModel.setProperty("/WardNameList", oData.results);
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/SubmitEnable", true);
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },

            //Fee Date
            onActionFeeDate: function () {
                // var date1 = this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/FeeDate"),
                //         sMonth = Number(date1.getMonth()) + 1,
                //         sFeeDateFormat = date1.getFullYear() + "-" + sMonth.toString() + "-" + date1.getDate() + "T05:30:00",
                //         oFormatDate1 = DateFormat.getDateTimeInstance({
                //             pattern: "yyyy-MM-dd",
                //             formatOptions: { strictParsing: true , UTC: true}
                //         }),
                //         FeeDateFormatted = oFormatDate1.parse(sFeeDateFormat);
                //     this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/FeeDate", FeeDateFormatted);

                if (this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZFeedate")) {
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZFeedateVs", "None");
                } else {
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZFeedateVs", "Error");
                }
            },

            //Academic Year Selection
            onoAcadYearChange: function () {
                var selAcadYear = this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZacademicYear");
                var oBackEndModel = this.getOwnerComponent().getModel();
                //Eligible Amount
                that.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZeligibleAmount", '');
                if (sOthersPerrn !== "" && this.getView().getModel("CollegeFeesHeaderLocalMDL").getProperty("/Pernr")) {
                    oBackEndModel.read("/AppAmountSet(Pernr='" + sOthersPerrn + "',year='" + selAcadYear + "')", {
                        // oBackEndModel.read("/SubscriptionHeaderSet()", {
                        // filters: aFilters,
                        success: (that._fGetEligibleAmtSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
                //Fee Date
                this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZFeedate", "");
                var date = new Date(),
                    currentYear = date.getFullYear(),
                    nextYear = currentYear + 1,
                    preYear = currentYear - 1;
                if (preYear == selAcadYear.split('-')[0] && currentYear == selAcadYear.split('-')[1]) {
                    //Fee Date
                    // this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/MinFeeDate", new Date(date.getFullYear() - 1, '03', '01')); //Apr-Mar
                    // this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/MaxFeeDate", new Date(date.getFullYear(), '02', '31')); //Apr-Mar
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/MinFeeDate", new Date(date.getFullYear() - 1, '05', '01')); //June-May
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/MaxFeeDate", new Date(date.getFullYear(), '04', '31')); //June-May
                    this.byId("idFeeDate").setInitialFocusedDateValue(new Date(date.getFullYear() - 1, '03', '01'));
                } else if (currentYear == selAcadYear.split('-')[0] && nextYear == selAcadYear.split('-')[1]) {
                    //Fee Date
                    // this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/MinFeeDate", new Date(date.getFullYear(), '03', '01')); //Apr-Mar
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/MinFeeDate", new Date(date.getFullYear(), '05', '01')); //June-May
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/MaxFeeDate", new Date());
                    this.byId("idFeeDate").setInitialFocusedDateValue(new Date());
                }
            },

            //Claim Amount
            onActionClaimAmt: function (oEvt) {
                var regex = /^([0-9]+\.?[0-9]*|\.[0-9]+)$/,
                    sVal = oEvt.getSource();
                if (regex.test(this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZENTERED_AMOUNT"))) {
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/AmountVs", "None");
                } else {
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/AmountVs", "Error");
                    sap.m.MessageBox.warning("Invalid Entry for Claim Amount", {
                        title: "Information",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                sVal.setValue('');
                            }
                        }
                    });
                }
            },

            //Ward Name
            onWardNameListChange: function (oEvent) {
                var selText = oEvent.getParameters().selectedItem.getText();
                this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZwardName", selText.split(' - ')[1]);
                if (this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZwardNo")) {
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZwardNoVs", "None");
                } else {
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZwardNoVs", "Error");
                }
            },

            //Cousre Name
            onActionCourse: function () {
                if (this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZcourseName")) {
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZcourseNameVs", "None");
                } else {
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZcourseNameVs", "Error");
                }
            },

            //College Name
            onActionCollege: function () {
                if (this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZcollageName")) {
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZcollageNameVs", "None");
                } else {
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZcollageNameVs", "Error");
                }
            },

            //validate create Request form
            onCreateReqValidate: function () {
                var ValidateFlag = false;

                //Eligible Amount
                var ElgAmt = this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZeligibleAmount");
                if (!(ElgAmt && Number(ElgAmt) > 0)) {
                    var msg = "Please maintain Eligible Amount to submit the request";
                    MessageBox.warning(msg, {
                        title: "Information"
                    });
                    ValidateFlag = true;
                }
                //Claim Amount
                if (this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZENTERED_AMOUNT")) {
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/AmountVs", "None");
                } else {
                    ValidateFlag = true;
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/AmountVs", "Error");
                }
                //Ward Name
                if (this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZwardNo")) {
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZwardNoVs", "None");
                } else {
                    ValidateFlag = true;
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZwardNoVs", "Error");
                }
                //Course Name
                if (this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZcourseName")) {
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZcourseNameVs", "None");
                } else {
                    ValidateFlag = true;
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZcourseNameVs", "Error");
                }
                //College Name
                if (this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZcollageName")) {
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZcollageNameVs", "None");
                } else {
                    ValidateFlag = true;
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZcollageNameVs", "Error");
                }
                //Fee Date
                if (this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZFeedate")) {
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZFeedateVs", "None");
                } else {
                    ValidateFlag = true;
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZFeedateVs", "Error");
                }
                //Attachment Required
                var oUploadCollection = this.getView().byId("UploadCollection"),
                    AttLength = oUploadCollection.getItems().length;
                if (AttLength == 0) {
                    ValidateFlag = true;
                    var msg = "Attachment is mandatory";
                    MessageBox.warning(msg, {
                        title: "Information"
                    });
                }
                this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ValidateFlag", ValidateFlag);
            },

            //Submit Button
            onPressSubmit: function () {
                debugger;
                that.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/SubmitEnable", false);
                var sClaimType = "COLLEGE FEES", sZUploadReceipt, sClaimStatus = "PROGRESS",
                    sPfNo = this.getView().getModel("CollegeFeesHeaderLocalMDL").getProperty("/Pernr"),
                    sName = this.getView().getModel("CollegeFeesHeaderLocalMDL").getProperty("/Ename"),
                    sAccno = this.getView().getModel("CollegeFeesHeaderLocalMDL").getProperty("/Accno"),
                    // sZcadreName = this.getView().getModel("CollegeFeesHeaderLocalMDL").getProperty("/CadreDesignation"),
                    sZcadre = this.getView().getModel("CollegeFeesHeaderLocalMDL").getProperty("/Zcadre"),
                    sZcadreDesc = this.getView().getModel("CollegeFeesHeaderLocalMDL").getProperty("/CadreDesignation"),
                    sZzone = this.getView().getModel("CollegeFeesHeaderLocalMDL").getProperty("/Zzone"),
                    sZoneTxt = this.getView().getModel("CollegeFeesHeaderLocalMDL").getProperty("/ZzoneText"),
                    sZbranch = this.getView().getModel("CollegeFeesHeaderLocalMDL").getProperty("/Zbranch"),
                    sBranchTxt = this.getView().getModel("CollegeFeesHeaderLocalMDL").getProperty("/ZbranchText"),
                    sPLSTX = this.getView().getModel("CollegeFeesHeaderLocalMDL").getProperty("/Plstx"),
                    sZPosition = this.getView().getModel("CollegeFeesHeaderLocalMDL").getProperty("/Plans"),
                    sZClaimdate = new Date(),
                    sZacademicYear = this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZacademicYear"),
                    sZeligibleAmount = this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZeligibleAmount"),
                    sZENTERED_AMOUNT = this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZENTERED_AMOUNT"),
                    sZwardName = this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZwardName"),
                    sZwardNo = this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZwardNo"),
                    sZFeedate = this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZFeedate");

                //Req ID
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);

                if (sOthersPerrn !== "") { //otherPernr
                    sRequestId = "FEE" + oDatTime + sOthersPerrn;
                } else { //pernr
                    sRequestId = "FEE" + oDatTime + sPernr;
                }

                // validate Create Request form
                this.onCreateReqValidate();
                if (this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ValidateFlag")) {
                    that.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/SubmitEnable", true);
                    return;
                }

                var sZcourseName = (this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZcourseName")).trim(),
                    sZcollageName = (this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZcollageName")).trim();

                //Attachment flag
                var oUploadCollection = this.getView().byId("UploadCollection"),
                    AttLength = oUploadCollection.getItems().length;
                if (AttLength == 0) {
                    sZUploadReceipt = "";
                } else {
                    sZUploadReceipt = "X";
                }

                //Payload for Submit
                var oTemp_JSON = new JSONModel({
                    "RequestId": sRequestId,
                    "PfNo": sPfNo,
                    "Name": sName,
                    "Accno": sAccno,
                    // "Zzone": sZzone,
                    "ZoneTxt": sZoneTxt,
                    // "Zbranch": sZbranch,
                    "BranchTxt": sBranchTxt,
                    // "Zcadre": sZcadre,
                    "ZcadreDesc": sZcadreDesc,
                    "PLSTX": sPLSTX,
                    "ZPosition": sZPosition,
                    "ZacademicYear": sZacademicYear,
                    "ZeligibleAmount": sZeligibleAmount,
                    "ZENTERED_AMOUNT": sZENTERED_AMOUNT,
                    "ZwardName": sZwardName,
                    "ZwardNo": sZwardNo,
                    "ZcourseName": sZcourseName,
                    "ZcollageName": sZcollageName,
                    "ZFeedate": sZFeedate,
                    "ZClaimdate": sZClaimdate,
                    "ZUploadReceipt": sZUploadReceipt,
                    "ClaimStatus": sClaimStatus,
                    "ClaimType": sClaimType
                });

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/AppWelfareSet", oTemp_JSON.getData(), {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });
            },

         


            _fcreateSuccess: function (oData, response) {
                debugger;
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/SubmitEnable", true);

                if (response.statusCode == "201") {
                    that.onStartUpload(); //upload Attachment 

                    sap.m.MessageBox.success("Request: " + sRequestId + " submitted and sent for approval", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.onPressCancel(); //clearing the fields,post submission
                            }
                        }
                    });
                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },

            //Cancel Button
            onPressCancel: function () {
                this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZwardNo", "");
                this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZwardName", "");
                this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZcourseName", "");
                this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZcollageName", "");
                this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZFeedate", "");
                this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/ZENTERED_AMOUNT", "");

                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                oModelData.Attachments = [];
            },

            //upload Collection
            onChange: function (oEvent) {
                debugger;
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                oEvent.getSource().removeAllItems(); //Not allowing multiple file upload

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
                // var uploadedFileNam = fileContent.name;
                // var UI_items = oEvent.getSource().getItems();
                // for (var a = 0; a < UI_items.length; a++) {
                //     if (uploadedFileNam == UI_items[a].getFileName()) {
                //         var msg = "Files cannot be uploaded with same name";
                //         MessageBox.success(msg, {
                //             title: "Information"
                //         });
                //         oEvent.getSource().removeItem(a);
                //         return;
                //     }
                // }

                var obj = {
                    "FileContent": fileContent,
                    "FileID": Math.floor(Math.random() * 143143),
                };
                oModelData.Attachments = []; //Not allowing multiple file upload
                oModelData.Attachments.push(obj);
            },

            onFileDeleted: function (oEvent) {
                MessageToast.show("Event fileDeleted triggered");
            },

            onFilenameLengthExceed: function () {
                MessageToast.show("Maximum characters of length 50 is allowed for file name");
            },

            onStartUpload: function (oEvent) {
                debugger;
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
                            // i = -1; //should always start the first for-loop from i=0, if an item unmatches and removed
                        }
                    }
                }

                if (cFiles > 0) {
                    oUploadCollection.upload();
                    //MessageToast.show("Method Upload is called (" + uploadInfo + ")");
                    // MessageBox.information("Uploaded " + uploadInfo);
                }
            },

            onBeforeUploadStarts: function (oEvent) {
                debugger;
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
                    var oPf_No = this.getView().getModel("CollegeFeesHeaderLocalMDL").getProperty("/Pernr");
                    this.slug = oPf_No + "|" + sRequestId + "|" + oModelData.Attachments[k].FileContent.name + "|" + "CollegeFees";
                    var e = {
                        "x-csrf-token": this.token,
                        slug: this.slug
                    };
                    sap.ui.core.BusyIndicator.show(0);
                    jQuery.ajax({
                        type: "POST",
                        url: oServiceModel.sServiceUrl + "/AppAttachSet",
                        headers: e,
                        cache: false,
                        contentType: false,
                        processData: false,
                        data: oModelData.Attachments[k].FileContent,
                        async: true,
                        success: function (e) {
                            p++;
                            if (iLength === p) {
                                sap.ui.core.BusyIndicator.hide();
                                oModelData.Attachments = [];
                                // MessageToast.show("Uploaded successfully");
                            }
                        },
                        error: function (e) {
                            sap.ui.core.BusyIndicator.hide();
                            var o = new DOMParser;
                            var a = o.parseFromString(e.responseText, "application/xml");
                            //MessageToast.show(a.documentElement.textContent);
                            //d.getView().getModel("ProjectData").getData().Description = "";
                            that.getView().getModel("ProjectData").refresh(true);
                        }
                    })
                }
            },

            onUploadComplete: function (oEvent) {
                debugger;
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

            //Other Pernr Logic (internal function)
            _fnDisplayOtherPernr: function (otherUser) {
                if (otherUser.trim() !== "") {
                    sOthersPerrn = otherUser;
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    // this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this.resetPageData();
                } else {
                    MessageToast.show("Enter Employee Number");
                }
            },

            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    sOthersPerrn = "";
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    // this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.resetPageData();
                } else {
                    MessageToast.show("Already in self mode");
                }
            },

            resetPageData: function () {
                sRequestId = "";

                //Acad Year
                // var sdefaultSelYear = this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZacademicYear");

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                if (sOthersPerrn !== "") {
                    //OtherPerrn case

                    //Displaying Header details
                    oBackEndModel.read("/AppHeaderSet(Pernr='" + sPernr + "',Otherpernr='" + sOthersPerrn + "')", {
                        // oBackEndModel.read("/SubscriptionHeaderSet()", {
                        // filters: aFilters,
                        success: (that._fGetCollegeFeesHeadSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                } else {
                    //Pernr case

                    //Displaying Header details
                    oBackEndModel.read("/AppHeaderSet(Pernr='" + sPernr + "',Otherpernr='" + sOthersPerrn + "')", {
                        success: (that._fGetCollegeFeesHeadSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                    //Begin of commenting of code - Self user's not eligible

                    // var aFilters = [];
                    // aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                    // //Eligible Amount
                    // oBackEndModel.read("/AppAmountSet(Pernr='" + sPernr + "',year='" + sdefaultSelYear + "')", {
                    //     success: (that._fGetEligibleAmtSuccess),
                    //     error: (that._fBackEndInvocationError)
                    // });

                    // //Ward Name and No
                    // oBackEndModel.read("/AppChildNoSet()", {
                    //     filters: aFilters,
                    //     success: (that._fGetWardListSuccess),
                    //     error: (that._fBackEndInvocationError)
                    // });

                    //end of commenting of code - Self user's not eligible

                }

            },

            //Switch sections
            onChangeSection: function (oEvent) {
                var oTitle = oEvent.getParameters().section._sInternalTitle;
                if (oTitle == "Create Request" || oTitle == "CREATE REQUEST") {
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/SubmitVisible", true);
                }
                if (oTitle == "Claim History" || oTitle == "CLAIM HISTORY") {
                    this.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/SubmitVisible", false);

                    var aFilters = [],
                        sPfNo = this.getView().getModel("CollegeFeesHeaderLocalMDL").getProperty("/Pernr");

                    if (sPfNo) {
                        aFilters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, sPfNo));
                        var oBackEndModel = this.getOwnerComponent().getModel();
                        sap.ui.core.BusyIndicator.show();
                        //Claim History Table - Read call
                        oBackEndModel.read("/APPHistorySet()", {
                            filters: aFilters,
                            success: (that._fGetClaimHisTSuccess),
                            error: (that._fBackEndInvocationError)
                        });
                    }
                }
            },

            //Claim History
            _fGetClaimHisTSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("CollegeFeesHistoryModel").setData(oData.results);
                that.getView().getModel("CollegeFeesHistoryModel").updateBindings();
            }
        });
    });
