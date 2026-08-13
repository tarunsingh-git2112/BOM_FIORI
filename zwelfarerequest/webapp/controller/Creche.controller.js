sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "zwelfarerequest/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/routing/History",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/library",
    "sap/ui/unified/library",
    "sap/m/UploadCollectionParameter",
    "sap/ui/unified/DateTypeRange",
    "zwelfarerequest/model/formatter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, History, Filter, FilterOperator, MessageToast, MessageBox, CoreLibrary, UnifiedLibrary, UploadCollectionParameter, DateTypeRange, formatter) {
        "use strict";
        var that, CrecheMDL, StaffStatus, CrecheLocalMDL, CrecheHistoryMDL, JSONModel, switchUserFlag, sPernr, sUserPernr, sOthersPerrn, sRequestId, sOthersPernr, oServiceModel, ValueState = CoreLibrary.ValueState;
        return BaseController.extend("zwelfarerequest.controller.Creche", {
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
                                    visible: "{CrecheMDL>/submitEnable}",
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute("creche").attachPatternMatched(this._onObjectMatched, this);
                that = this;
                // this._onObjectMatched();
            },

            _onObjectMatched: function () {

                sRequestId = "";
                // that = this;
                var Data = [];

                //Main Model
                CrecheMDL = new JSONModel([]);
                this.getView().setModel(CrecheMDL, "CrecheMDL");

                //Ward Model
                CrecheLocalMDL = new JSONModel([]);
                this.getView().setModel(CrecheLocalMDL, "CrecheLocalMDL");

                //Attachment
                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "AttachData");
                oServiceModel = this.getOwnerComponent().getModel("CrecheoData");

                //Setting Date Range
                // var date = new Date();
                // this.getView().getModel("CrecheLocalMDL").setProperty("/minDateMonthYr", new Date('2022', '06', '01'));
                // this.getView().getModel("CrecheLocalMDL").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth(), '01'));

                //Claim History
                var sEmptyUC = [];
                CrecheHistoryMDL = new JSONModel([]);
                CrecheHistoryMDL.setData(sEmptyUC);
                this.getView().setModel(CrecheHistoryMDL, "CrecheHistoryMDL");

                // // F4 help of Switch User case
                // this.branch = "N";
                // this.zone = "N";


                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sUserPernr = fnGetuser.substring(2, 7);

                // sPernr = "27959";
                // sPernr = "23948";
                // sPernr = "22663";
                // sPernr = "31106";
                // sPernr = "25804";
                // sUserPernr = "35572";
                // sUserPernr = "32990";
                // sUserPernr = "32683";

                if (sOthersPerrn !== "" && sOthersPerrn !== undefined) {

                    sPernr = sOthersPerrn;

                } else {

                    sPernr = sUserPernr;

                }

                // var aFilters = [];
                // aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                var oBackEndModel = this.getOwnerComponent().getModel("CrecheoData");
                sap.ui.core.BusyIndicator.show();

                this.Data = [];

                //Read call for main data
                oBackEndModel.read("/crecheSet(Reqid='',Pernr='" + sPernr + "',zflag='R')", {

                    success: (that._fGetCreSuccess),
                    error: (that._fBackEndInvocationError)

                });

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                oBackEndModel.read("/ChildSet()", {
                    filters: aFilters,
                    success: (that._fGetChildSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetCreSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("CrecheMDL").setData(oData);
                that.Data.push(oData);

                //Removing intial zeros from PF in Data
                var CData1 = that.getView().getModel("CrecheMDL").getProperty("/Pernr");
                var CData = CData1.substring(3, 8);
                that.getView().getModel("CrecheMDL").setProperty("/Pernr", CData);
                StaffStatus = oData.StaffStatus;
                //Setting Date Range
                var date = new Date(); //new Date('2022', '1', '27')
                // If employee is Seperated the date picker shows only previous month validation added
                // if (oData.StaffStatus == "Seperated") {
                //     that.getView().getModel("CrecheMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 1, "01"));
                //     that.getView().getModel("CrecheMDL").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 1));
                // } else {
                that.getView().getModel("CrecheMDL").setProperty("/minDateMonthYr", new Date('2022', '05', '01'));
                that.getView().getModel("CrecheMDL").setProperty("/maxDateMonthYr", new Date());
                // }

                that.getView().getModel("CrecheMDL").setProperty("/ClaimAmount", '');

                //Switchuser success call need to write
                // that._getCrecheDetails();


            },

            _fGetChildSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("CrecheLocalMDL").setData(oData.results);
            },

            onSelectChild: function (oEvent) {
                var sSelectedItem = oEvent.getParameters().selectedItem.getKey(),
                    sSelectedText = oEvent.getParameters().selectedItem.getText(),
                    sText = sSelectedText.split(' - ')[1],
                    sTextE = encodeURIComponent(sText.trim());

                this.getView().getModel("CrecheMDL").setProperty("/Wardname", sText);

                var oBackEndModel = this.getOwnerComponent().getModel("CrecheoData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/ChildSet(Pernr='" + sPernr + "',WardNo='" + sSelectedItem + "',Wardname='" + sTextE + "')", {
                    success: (that._fGetWardSuccess),
                    error: (that._fBackEndInvocationError)
                });

                if (this.getView().getModel("CrecheMDL").getProperty("/ChildDetails")) {
                    this.getView().getModel("CrecheMDL").setProperty("/WardNoVs", "None");
                } else {
                    this.getView().getModel("CrecheMDL").setProperty("/WardNoVs", "Error");
                }



            },


            _fGetWardSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("CrecheMDL").setProperty("/Birth_date", oData.Birth_date);
                that.getView().getModel("CrecheMDL").setProperty("/CGender", oData.Gender);

            },

            onChangeClaimAmt: function (oEvt) {
                var regex = /^([0-9]+\.?[0-9]*|\.[0-9]+)$/,
                    sVal = oEvt.getSource();
                if (regex.test(this.getView().getModel("CrecheMDL").getProperty("/ClaimAmount"))) {
                    this.getView().getModel("CrecheMDL").setProperty("/ClaimAmountVs", "None");
                } else {
                    this.getView().getModel("CrecheMDL").setProperty("/ClaimAmountVs", "Error");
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

            onChangeReimDate: function () {
                var oModel = this.getView().getModel("CrecheMDL");
                var oEmployeeData = oModel.getProperty("/Seperated");
                var oRetirementDate = oEmployeeData && oEmployeeData.RetirementDate ? new Date(oEmployeeData.RetirementDate) : null;
                if (oRetirementDate) {
                    var oFirstDay = new Date(oRetirementDate.getFullYear(), oRetirementDate.getMonth(), 1);
                    var oLastDay = new Date(oRetirementDate.getFullYear(), oRetirementDate.getMonth() + 1, 0);
                    oModel.setProperty("/minDateMonthYr", oFirstDay);
                    oModel.setProperty("/maxDateMonthYr", oLastDay);
                } else {
                    oModel.setProperty("/minDateMonthYr", new Date(2022, 4, 1));
                    oModel.setProperty("/maxDateMonthYr", new Date());
                }
                var date = new Date(); //new Date('2022', '1', '27')
                // If employee is Seperated the date picker shows only previous month validation added
                if (StaffStatus == "Seperated") {
                    that.getView().getModel("CrecheMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 1, "01"));
                    that.getView().getModel("CrecheMDL").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 1));
                } else {
                    that.getView().getModel("CrecheMDL").setProperty("/minDateMonthYr", new Date('2022', '05', '01'));
                    that.getView().getModel("CrecheMDL").setProperty("/maxDateMonthYr", new Date());
                }
            },

            //Other Pernr Logic (internal function)
            _fnDisplayOtherPernr: function (otherUser) {
                if (otherUser.trim() !== "") {
                    sOthersPerrn = otherUser;
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    // this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    // this.resetPageData();
                    this._onObjectMatched();
                } else {
                    sOthersPerrn = "";
                    MessageToast.show("Enter Employee Number");
                }

            },


            // resetPageData: function() {
            //     sRequestId = "";

            //     //Acad Year
            //     // var sdefaultSelYear = this.getView().getModel("CollegeFeesCreateLocalMDL").getProperty("/ZacademicYear");

            //     var oBackEndModel = this.getOwnerComponent().getModel("CrecheoData");
            //     sap.ui.core.BusyIndicator.show();

            //     if (sOthersPerrn !== "") {
            //         //OtherPerrn case

            //         //Displaying Header details
            //     oBackEndModel.read("/crecheSet(Reqid='',Pernr='" + sOthersPerrn + "',zflag='R')", {

            //         success: (that._fGetCreSuccess),
            //         error: (that._fBackEndInvocationError)

            //     });


            //     } else {
            //         //Pernr case

            //     //Read call for main data
            //     oBackEndModel.read("/crecheSet(Reqid='',Pernr='" + sPernr + "',zflag='R')", {

            //         success: (that._fGetCreSuccess),
            //         error: (that._fBackEndInvocationError)

            //     });


            //         //Begin of commenting of code - Self user's not eligible

            //         // var aFilters = [];
            //         // aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

            //         // //Eligible Amount
            //         // oBackEndModel.read("/AppAmountSet(Pernr='" + sPernr + "',year='" + sdefaultSelYear + "')", {
            //         //     success: (that._fGetEligibleAmtSuccess),
            //         //     error: (that._fBackEndInvocationError)
            //         // });

            //         // //Ward Name and No
            //         // oBackEndModel.read("/AppChildNoSet()", {
            //         //     filters: aFilters,
            //         //     success: (that._fGetWardListSuccess),
            //         //     error: (that._fBackEndInvocationError)
            //         // });

            //         //end of commenting of code - Self user's not eligible

            //     }

            // },


            // //Attachment
            // _fGetAttachSuccess: function (oData) {
            //     that.getView().getModel("AttachModel").setData(oData.results);

            // },

            onCreateReqValidate: function () {
                var ValidateFlag = false;


                //Claim Amount
                //  var ClaimAmt = this.getView().getModel("CrecheMDL").getProperty("/ClaimAmount");
                //  if (!(ClaimAmt && Number(ClaimAmt) > 0)) {
                if (this.getView().getModel("CrecheMDL").getProperty("/ClaimAmount")) {
                    this.getView().getModel("CrecheMDL").setProperty("/ClaimAmountVs", "None");
                } else {
                    ValidateFlag = true;
                    this.getView().getModel("CrecheMDL").setProperty("/ClaimAmountVs", "Error");
                }

                //Ward Name
                if (this.getView().getModel("CrecheMDL").getProperty("/ChildDetails")) {
                    this.getView().getModel("CrecheMDL").setProperty("/WardNoVs", "None");
                } else {
                    ValidateFlag = true;
                    this.getView().getModel("CrecheMDL").setProperty("/WardNoVs", "Error");
                }

                //Reim Date
                if (this.getView().getModel("CrecheMDL").getProperty("/CLAIM_MONTH_YEAR")) {
                    this.getView().getModel("CrecheMDL").setProperty("/CLAIM_MONTH_YEARVs", "None");
                } else {
                    ValidateFlag = true;
                    this.getView().getModel("CrecheMDL").setProperty("/CLAIM_MONTH_YEARVs", "Error");
                }

                //Check Box
                var oCheckBox = this.getView().byId("idcheckbox").getSelected();
                if (oCheckBox == false) {
                    this.getView().byId("idcheckbox").setValueState("Error");
                    var msg = "Please select the declaration checkbox to submit the request";
                    sap.m.MessageBox.error(msg, {
                        title: "Error"

                    });
                    ValidateFlag = true;
                } else {
                    this.getView().byId("idcheckbox").setValueState("None");
                }


                this.getView().getModel("CrecheMDL").setProperty("/ValidateFlag", ValidateFlag);

            },

            // Attachment
            onAttachmentPress: function (oEvent) {
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                // oEvent.getSource().removeAllItems(); //Not allowing multiple file upload

                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
                //  MessageToast.show("Event change triggered");
                var oModel = this.getView().getModel("AttachData");
                var oModelData = oModel.getData();

                //files with same name - not allowed
                // var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                // var uploadedFileNam = fileContent.name;
                // var UI_items = oEvent.getSource().getItems();
                // for (var a = 0; a < UI_items.length; a++) {
                //     if (uploadedFileNam == UI_items[a].getFileName()) {
                //         var msg = "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                //         MessageBox.success(msg, {
                //             title: "Information"
                //         });
                //         oEvent.getSource().removeItem(a);
                //         return;
                //     }
                // }

                var obj = {
                    "FileContent": fileContent,
                    "FileID": Math.floor(Math.random() * 143143)
                };
                // oModelData.Attachments = []; //Not allowing multiple file upload
                oModelData.Attachments.push(obj);
            },
            //     sap.m.MessageToast.show("File Selected");
            //     // For Files to base64 string array-----
            //     //	var j = 0;
            //     //	var filedata = [];
            //     var excelContent = [];
            //     // that = this;
            //     if (window.File && window.FileReader && window.FileList && window.Blob) {
            //         // var viewId = this.getView().getId();
            //         // var b = document.getElementById(viewId + "--UploadCollection");
            //         //	b.addEventListener('change', handleFileSelect, false);
            //         this.handleFileSelect(oEvent);
            //     } else {
            //         //alert('The File APIs are not fully supported in this browser.');
            //     }
            // },

            onFileDeleted: function (oEvent) {
                MessageToast.show("Event fileDeleted triggered");
            },

            //File length exceeds
            onFilenameLengthExceed: function () {
                MessageToast.show("Maximum characters of length 50 is allowed for file name");
            },

            onStartUpload: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";

                var UI_items = oUploadCollection.getItems();
                var oModelData = this.getView().getModel("AttachData").getData();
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
                var oModel = this.getView().getModel("AttachData");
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
                    var oPf_No = this.getView().getModel("CrecheMDL").getProperty("/Pernr");
                    this.slug = oPf_No + "|" + sRequestId + "|" + oModelData.Attachments[k].FileContent.name + "|" + "Creche";
                    var e = {
                        "x-csrf-token": this.token,
                        slug: this.slug
                    };
                    sap.ui.core.BusyIndicator.show(0);
                    jQuery.ajax({
                        type: "POST",
                        url: oServiceModel.sServiceUrl + "/AttachSet",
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
                            MessageToast.show(a.documentElement.textContent);
                            //d.getView().getModel("ProjectData").getData().Description = "";
                            that.getView().getModel("AttachData").refresh(true);
                        }
                    })
                }
            },

            onUploadComplete: function (oEvent) {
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

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },

            onChangeSection: function (oEvent) {
                var oTitle = oEvent.getParameters().selectedKey;
                if (oTitle == "Details" || oTitle == "DETAILS") {
                    this.getView().getModel("CrecheMDL").setProperty("/submitEnable", true);
                }
                if (oTitle == "History" || oTitle == "HISTORY") {
                    this.getView().getModel("CrecheMDL").setProperty("/submitEnable", false);


                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                    var oBackEndModel = this.getOwnerComponent().getModel("CrecheoData");
                    sap.ui.core.BusyIndicator.show();

                    //Claim History Table - Read call
                    oBackEndModel.read("/crecheSet()", {
                        filters: aFilters,
                        success: (that._fGetClaimHisTSuccess),
                        error: (that._fBackEndInvocationError)
                    });


                }
            },

            _fGetClaimHisTSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("CrecheHistoryMDL").setData(oData.results);
                var oTable = that.getView().byId("idTable1");
                oTable.setModel(that.getView().getModel("CrecheHistoryMDL"));
                oTable.bindRows("/");
            },

            onPressSubmit: function (response) {

                //Payload for Submit
                that.getView().getModel("CrecheMDL").setProperty("/submitEnable", true);
                var oBackEndModel = this.getOwnerComponent().getModel("CrecheoData");
                debugger;
                // if (this.onCreateReqValidate()) {   
                var sClaimType = "CRECHE",
                    sClaimStatus = "PROGRESS",
                    sPernr = this.getView().getModel("CrecheMDL").getProperty("/Pernr"),
                    sEname = this.getView().getModel("CrecheMDL").getProperty("/Name"),
                    sAccno = this.getView().getModel("CrecheMDL").getProperty("/AccountNo"),
                    sCadreDesignation = this.getView().getModel("CrecheMDL").getProperty("/CadreName"),
                    sZzoneText = this.getView().getModel("CrecheMDL").getProperty("/ZoneName"),
                    sZbranchText = this.getView().getModel("CrecheMDL").getProperty("/BranchName"),
                    sGender = this.getView().getModel("CrecheMDL").getProperty("/Gender"),
                    sStaffStatus = this.getView().getModel("CrecheMDL").getProperty("/StaffStatus"),
                    sBranchCat = this.getView().getModel("CrecheMDL").getProperty("/BRANCH_CAT"),
                    sAge = this.getView().getModel("CrecheMDL").getProperty("/Age"),
                    sSanctionAmt = this.getView().getModel("CrecheMDL").getProperty("/ZsanctionAmount"),
                    sWardNo = this.getView().getModel("CrecheMDL").getProperty("/ChildDetails"),
                    sWardname = this.getView().getModel("CrecheMDL").getProperty("/Wardname"),
                    sCGender = this.getView().getModel("CrecheMDL").getProperty("/CGender"),
                    sBirth_date = this.getView().getModel("CrecheMDL").getProperty("/Birth_date"),
                    sClaimAmt = this.getView().getModel("CrecheMDL").getProperty("/ClaimAmount"),
                    sZClaimMY = this.getView().getModel("CrecheMDL").getProperty("/CLAIM_MONTH_YEAR"),
                    sZClaimdate = new Date();

                //Req ID
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);

                // if (sOthersPernr !== "") { //otherPernr
                // sRequestId = "CRE" + oDatTime + sOthersPernr;
                // } else { //pernr
                sRequestId = "CRE" + oDatTime + sPernr;
                // }

                // validate Create Request form
                this.onCreateReqValidate();
                if (this.getView().getModel("CrecheMDL").getProperty("/ValidateFlag")) {
                    that.getView().getModel("CrecheMDL").setProperty("/SubmitEnable", true);
                    return;
                }

                //Attachment flag
                // var oUploadCollection = this.getView().byId("UploadCollection"),
                //     AttLength = oUploadCollection.getItems().length;
                // if (AttLength == 0) {
                //     sZuploadDoc = "";
                // } else {
                //     sZuploadDoc = "X";
                // }

                //Payload for Submit
                var oTemp_JSON = new JSONModel({
                    "ClaimType": sClaimType,
                    "Reqid": sRequestId,
                    "Pernr": sPernr,
                    "Name": sEname,
                    "AccountNo": sAccno,
                    "ZoneName": sZzoneText,
                    "BranchName": sZbranchText,
                    "CadreName": sCadreDesignation,
                    "ClaimAmount": sClaimAmt,
                    "ZsanctionAmount": sSanctionAmt,
                    "BRANCH_CAT": sBranchCat,
                    "ChildGender": sCGender,
                    "Gender": sGender,
                    "StaffStatus": sStaffStatus,
                    "ChildNumber": sWardNo,
                    "ChildName": sWardname,
                    "ChildBirthDate": sBirth_date,
                    "ClaimStatus": sClaimStatus,
                    "Age": sAge,
                    "CLAIM_MONTH_YEAR": sZClaimMY,
                    "ZClaimdate": sZClaimdate

                });

                var oBackEndModel = this.getOwnerComponent().getModel("CrecheoData");
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/crecheSet", oTemp_JSON.getData(), {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });

                // }


            },

            onPressClear: function () {
                this.getView().getModel("CrecheMDL").setProperty("/ChildDetails", "");
                this.getView().getModel("CrecheMDL").setProperty("/Birth_date", "");
                this.getView().getModel("CrecheMDL").setProperty("/CGender", "");
                this.getView().getModel("CrecheMDL").setProperty("/CLAIM_MONTH_YEAR", "");
                this.getView().getModel("CrecheMDL").setProperty("/ClaimAmount", "");

                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();
                var oModel = this.getView().getModel("AttachData");
                var oModelData = oModel.getData();
                oModelData.Attachments = [];

            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("CrecheMDL").setProperty("/SubmitEnable", true);


                if (response.statusCode == "201") {
                    that.onStartUpload(); //upload Attachment 

                    // sap.m.MessageBox.success("Pernr: " + sPernr + " submitted and sent for approval", {
                    sap.m.MessageBox.success("Request submitted and sent for approval", {

                        title: "Success",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.onPressClear(); //clearing the fields,post submission

                            }
                        }
                    });

                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }

            }

        });
    });
