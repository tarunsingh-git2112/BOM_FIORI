sap.ui.define([
    // "sap/ui/core/mvc/Controller"
    "zwelfarerequest/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/DateFormat",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "sap/m/upload/Uploader",
    "zwelfarerequest/model/formatter",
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
    function (BaseController, JSONModel, DateFormat, MessageBox, MessageToast, UploadCollectionParameter, Uploader, formatter, Dialog, Button, ButtonType, Text, Label, TextArea, MobileLibrary, SimpleForm) {
        "use strict";

        var that, sPernr, sOthersPernr, sRequestId, FarewellHeaderMDL, FarewellCreateMDL, FarewellDetailsAmtMDL, FarewellClaimHistoryModel, oServiceModel;

        return BaseController.extend("zwelfarerequest.controller.Farewell", {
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
                                    visible: "{FarewellHeaderMDL>/SubmitVisible}",
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Reject",
                                    visible: "{FarewellHeaderMDL>/SubmitVisible}",
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute("farewell").attachPatternMatched(this._onObjectMatched, this);
                that = this;
            },

            _onObjectMatched: function () {
                FarewellHeaderMDL = new JSONModel([]);
                this.getView().setModel(FarewellHeaderMDL, "FarewellHeaderMDL");

                FarewellCreateMDL = new JSONModel([]);
                this.getView().setModel(FarewellCreateMDL, "FarewellCreateMDL");

                FarewellDetailsAmtMDL = new JSONModel([]);
                this.getView().setModel(FarewellDetailsAmtMDL, "FarewellDetailsAmtMDL");

                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel("FarewelloData");

                var sEmptyUC = [];
                FarewellClaimHistoryModel = new JSONModel([]);
                FarewellClaimHistoryModel.setData(sEmptyUC);
                this.getView().setModel(FarewellClaimHistoryModel, "FarewellClaimHistoryModel");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "34460";
                // sPernr = "32990";
                // sPernr = "25646";

                sOthersPernr = "";

                var oBackEndModel = this.getOwnerComponent().getModel("FarewelloData");
                sap.ui.core.BusyIndicator.show();

                //Displaying Header details
                oBackEndModel.read("/headerSet(Pernr='" + sPernr + "')", {

                    success: (that._fGetFarewellHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetFarewellHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                // var url = window.location.href.split('#')[0];
                // if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in"))) {
                //     that.OTP();
                // } else {
                that.getView().getModel("FarewellHeaderMDL").setData(oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("FarewellHeaderMDL").getProperty("/Pernr");
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("FarewellHeaderMDL").setProperty("/Pernr", HeaderPF);

                //Setting Date Range
                var date = new Date();

                that.getView().getModel("FarewellCreateMDL").setProperty("/maxdate", new Date());

                that._getFarewellDetails();
                // }
            },
            _getFarewellDetails: function () {

                var oBackEndModel = this.getOwnerComponent().getModel("FarewelloData");
                sap.ui.core.BusyIndicator.show();

                //Eligible Amount
                oBackEndModel.read("/FarewellSet(Reqid='',Pernr='" + sPernr + "',ztype='R',Other_Pernr='" + sOthersPernr + "')", {
                    success: (that._fGetFarewelldetailsSuccess),
                    error: (that._fBackEndInvocationError1)
                });

            },

            _fGetFarewelldetailsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("FarewellDetailsAmtMDL").setData(oData);
            },


            // Payment Account No
            onActionAccNo: function (oEvt) {
                var regex = /^[0-9]{11,11}$/,
                    sVal = oEvt.getSource();
                if (regex.test(this.getView().getModel("FarewellCreateMDL").getProperty("/ZpayAccNo"))) {
                    this.getView().getModel("FarewellCreateMDL").setProperty("/ZpayAccNoVs", "None");
                } else {
                    this.getView().getModel("FarewellCreateMDL").setProperty("/ZpayAccNoVs", "Error");
                    sap.m.MessageBox.warning("Invalid Entry for Account No", {
                        title: "Information",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                sVal.setValue('');
                            }
                        }
                    });
                }
            },

            //Bill Amount
            onActionBillAmt: function (oEvt) {
                var regex = /^([0-9]+\.?[0-9]*|\.[0-9]+)$/,
                    sVal = oEvt.getSource();
                if (regex.test(this.getView().getModel("FarewellCreateMDL").getProperty("/ZbillAmt"))) {
                    this.getView().getModel("FarewellCreateMDL").setProperty("/ZbillAmtVs", "None");
                } else {
                    this.getView().getModel("FarewellCreateMDL").setProperty("/ZbillAmtVs", "Error");
                    sap.m.MessageBox.warning("Invalid Entry for Bill Amount", {
                        title: "Information",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                sVal.setValue('');
                            }
                        }
                    });
                }
            },

            // Description
            onActionDescription: function () {
                if (this.getView().getModel("FarewellCreateMDL").getProperty("/Zdesc")) {
                    this.getView().getModel("FarewellCreateMDL").setProperty("/ZdescVs", "None");
                } else {
                    this.getView().getModel("FarewellCreateMDL").setProperty("/ZdescVs", "Error");
                }
            },

            // Bill Date
            onActionBillDate: function () {
                if (this.getView().getModel("FarewellCreateMDL").getProperty("/ZbillDate")) {
                    this.getView().getModel("FarewellCreateMDL").setProperty("/ZbillDateVs", "None");
                } else {
                    this.getView().getModel("FarewellCreateMDL").setProperty("/ZbillDateVs", "Error");
                }
                var retireDate = this.getView().getModel("FarewellDetailsAmtMDL").getProperty("/ZretirementDate");
                this.getView().getModel("FarewellDetailsAmtMDL").setProperty("/mindate", retireDate);
            },

            onChangeSection: function (oEvent) {
                var oTitle = oEvent.getParameters().section._sInternalTitle;
                if (oTitle == "Create Request" || oTitle == "CREATE REQUEST") {
                    this.getView().getModel("FarewellHeaderMDL").setProperty("/SubmitVisible", true);
                }
                if (oTitle == "Claim History" || oTitle == "CLAIM HISTORY") {
                    this.getView().getModel("FarewellHeaderMDL").setProperty("/SubmitVisible", false);

                    var aFilters = [];
                    var oBackEndModel = this.getOwnerComponent().getModel("FarewelloData");
                    sap.ui.core.BusyIndicator.show();
                    // var sPfNo = this.getView().getModel("FarewellHeaderMDL").getProperty("/Pernr");

                    if (sOthersPernr !== "") {
                        //OtherPernr case
                        aFilters.push(new sap.ui.model.Filter("Other_Pernr", sap.ui.model.FilterOperator.EQ, sOthersPernr));

                        //Claim History Table - Read call
                        oBackEndModel.read("/HistorySet()", {
                            filters: aFilters,
                            success: (that._fGetClaimHisTSuccess),
                            error: (that._fBackEndInvocationError)
                        });

                    }
                    else {
                        //Pernr Case
                        aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                        //Claim History Table - Read call
                        oBackEndModel.read("/HistorySet()", {
                            filters: aFilters,
                            success: (that._fGetClaimHisTSuccess),
                            error: (that._fBackEndInvocationError)
                        });


                    }
                }
            },

            _fGetClaimHisTSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("FarewellClaimHistoryModel").setData(oData.results);
                that.getView().getModel("FarewellClaimHistoryModel").updateBindings();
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

            _fBackEndInvocationError1: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                // that.getView().getModel("FarewellHeaderMDL").setProperty("/SubmitEnable", false);
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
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
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var iLength = oModelData.Attachments.length;
                for (var k = 0; k < iLength; k++) {
                    var p = 0;
                    // Header Slug
                    var oCustomerHeaderSlug = new sap.m.UploadCollectionParameter({
                        name: "slug",
                        value: oEvent.getParameter("fileName")
                    });
                    oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
                    var that = this;
                    var i = this.getView().getModel("FarewelloData");
                    var c = new sap.m.UploadCollectionParameter({
                        name: "x-csrf-token",
                        value: i.getSecurityToken()
                    });
                    this.token = c.getProperty("value");
                    // this.slug = oModelData.Pernr + "," + oModelData.SelectedAddressKey + "," + oModelData.OtherPernr + "," + oModelData.Attachments[k].FileContent.name;
                    var oPf_No = this.getView().getModel("FarewellHeaderMDL").getProperty("/Pernr");
                    this.slug = oPf_No + "|" + sRequestId + "|" + oModelData.Attachments[k].FileContent.name + "|" + "Farewell";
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
                            that.getView().getModel("ProjectData").refresh(true);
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


            //Other Pernr Logic (internal function)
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
                    // oGlobalModel = this.getView().getModel("oGlobalModel");
                    // this.getView().getModel("oGlobalModel").setProperty("/OtherPernr", sOthersPerrn);
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.resetPageData();
                } else {
                    MessageToast.show("Already in self mode");
                }
            },

            resetPageData: function () {
                sRequestId = "";

                this.getView().getModel("FarewellDetailsAmtMDL").setProperty("/ZretirementDate", "");
                this.getView().getModel("FarewellDetailsAmtMDL").setProperty("/EligibleAmt", "");

                var oBackEndModel = this.getOwnerComponent().getModel("FarewelloData");
                sap.ui.core.BusyIndicator.show();

                if (sOthersPernr !== "") {
                    //OtherPernr case

                    //Displaying Header details
                    oBackEndModel.read("/headerSet(Pernr='" + sOthersPernr + "')", {
                        // oBackEndModel.read("/SubscriptionHeaderSet()", {
                        // filters: aFilters,
                        success: (that._fGetFarewellHeaderSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                    //Eligible Amount
                    // oBackEndModel.read("/FarewellSet(Reqid='',Pernr='" + sOthersPernr + "',ztype='R')", {

                    //     success: (that._fGetFarewelldetailsSuccess),
                    //     error: (that._fBackEndInvocationError1)
                    // });


                } else {
                    //Pernr case

                    //Displaying Header details
                    oBackEndModel.read("/headerSet(Pernr='" + sPernr + "')", {
                        success: (that._fGetFarewellHeaderSuccess),
                        error: (that._fBackEndInvocationError)
                    });


                    // //Eligible Amount & Retirement Date
                    // oBackEndModel.read("/FarewellSet(Reqid='',Pernr='" + sPernr + "',ztype='R')", {
                    //     success: (that._fGetFarewelldetailsSuccess),
                    //     error: (that._fBackEndInvocationError1)
                    // });

                }

            },

            onPressSubmit: function () {

                // validate Create Request form
                if (this.onCreateReqValidate()) {
                    that.getView().getModel("FarewellHeaderMDL").setProperty("/SubmitEnable", false);
                    var ClaimType = "Farewell",
                        ClaimStatus = "PROGRESS",
                        Pernr = sPernr,
                        OtherPernr = sOthersPernr,
                        Ename = this.getView().getModel("FarewellHeaderMDL").getProperty("/Ename"),
                        Accno = this.getView().getModel("FarewellHeaderMDL").getProperty("/Accno"),
                        CadreDesignation = this.getView().getModel("FarewellHeaderMDL").getProperty("/CadreDesignation"),
                        ZzoneText = this.getView().getModel("FarewellHeaderMDL").getProperty("/ZzoneText"),
                        ZbranchText = this.getView().getModel("FarewellHeaderMDL").getProperty("/ZbranchText"),
                        Position = this.getView().getModel("FarewellHeaderMDL").getProperty("/Position"),
                        ZretirementDate = this.getView().getModel("FarewellDetailsAmtMDL").getProperty("/ZretirementDate"),
                        EligibleAmt = this.getView().getModel("FarewellDetailsAmtMDL").getProperty("/EligibleAmt"),
                        Zdesc = this.getView().getModel("FarewellCreateMDL").getProperty("/Zdesc"),
                        ZbillAmt = this.getView().getModel("FarewellCreateMDL").getProperty("/ZbillAmt"),
                        ZbillDate = this.getView().getModel("FarewellCreateMDL").getProperty("/ZbillDate"),
                        ZpayAccNo = this.getView().getModel("FarewellCreateMDL").getProperty("/ZpayAccNo"),
                        ZClaimdate = new Date();

                    //Req ID
                    var oDatTime1 = new Date();
                    var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "yyyyMMddHHmmss",
                    });
                    var oDatTime = oFormatDate.format(oDatTime1);

                    if (sOthersPernr !== "") { //otherPernr
                        sRequestId = "FWL" + oDatTime + sOthersPernr;
                    } else { //pernr
                        sRequestId = "FWL" + oDatTime + sPernr;
                    }

                    var sZuploadDoc;

                    // if (this.getView().getModel("FarewellCreateMDL").getProperty("/ValidateFlag")) {
                    //     return;
                    // }

                    //Attachment flag
                    var oUploadCollection = this.getView().byId("UploadCollection"),
                        AttLength = oUploadCollection.getItems().length;
                    if (AttLength == 0) {
                        sZuploadDoc = "";
                    } else {
                        sZuploadDoc = "X";
                    }

                    //Payload for Submit
                    var oTemp_JSON = new JSONModel({
                        "ClaimType": ClaimType,
                        "Reqid": sRequestId,
                        "Pernr": Pernr,
                        "Other_Pernr": OtherPernr,
                        "Name": Ename,
                        "AccountNo": Accno,
                        "ZoneName": ZzoneText,
                        "BranchName": ZbranchText,
                        "CadreName": CadreDesignation,
                        "Zposition": Position,
                        "ZretirementDate": ZretirementDate,
                        "EligibleAmt": EligibleAmt,
                        "Zdesc": Zdesc,
                        "ZbillAmt": ZbillAmt,
                        "ZbillDate": ZbillDate,
                        "ZpayAccNo": ZpayAccNo,
                        "ZuploadDoc": sZuploadDoc,
                        "ZClaimdate": ZClaimdate,
                        "ClaimStatus": ClaimStatus
                    });

                    var oBackEndModel = this.getOwnerComponent().getModel("FarewelloData");
                    sap.ui.core.BusyIndicator.show(0);

                    oBackEndModel.create(
                        "/FarewellSet", oTemp_JSON.getData(), {
                        success: jQuery.proxy(this._fcreateSuccess, this),
                        error: jQuery.proxy(this._fBackEndInvocationError, this)
                    });

                }

            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "201") {
                    that.onStartUpload(); //upload Attachment 
                    that.getView().getModel("FarewellHeaderMDL").setProperty("/SubmitEnable", true);
                    sap.m.MessageBox.success("Request: " + sRequestId + " submitted and sent for approval", {
                        title: "Success",
                        actions: [sap.m.MessageBox.Action.OK],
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
                this.getView().getModel("FarewellDetailsAmtMDL").setProperty("/ZretirementDate", "");
                this.getView().getModel("FarewellDetailsAmtMDL").setProperty("/EligibleAmt", "");
                this.getView().getModel("FarewellCreateMDL").setProperty("/Zdesc", "");
                this.getView().getModel("FarewellCreateMDL").setProperty("/ZbillAmt", "");
                this.getView().getModel("FarewellCreateMDL").setProperty("/ZbillDate", "");
                this.getView().getModel("FarewellCreateMDL").setProperty("/ZpayAccNo", "");

                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                oModelData.Attachments = [];

                var oCheckBox = this.getView().byId("idcheckbox");
                oCheckBox.setSelected(false);

            },

            onCreateReqValidate: function () {
                var ValidateFlag = false;

                [
                    "idRetirementDate",
                    "idEligibleAmt",
                    "idDespcription",
                    "idBillAmt",
                    "idBillDate",
                    "idAccNo",
                ].every(function (item) {
                    if (that.getView().byId(item).getValue() == null ||
                        that.getView().byId(item).getValue() == "") {
                        that.getView().byId(item).setValueState("Error");
                        var msg = "Please enter all mandatory fields to submit the request";
                        sap.m.MessageBox.error(msg, {
                            title: "Error"
                        });
                        ValidateFlag = true;
                        return false;
                    }
                    else {
                        return true;
                    }
                });

                if (!ValidateFlag) {
                    //Check Box
                    var oCheckBox = this.getView().byId("idcheckbox").getSelected();
                    if (oCheckBox == false) {
                        ValidateFlag = true;
                        this.getView().byId("idcheckbox").setValueState("Error");
                        var msg = "Please select the declaration checkbox to submit the request";
                        sap.m.MessageBox.error(msg, {
                            title: "Error"
                        });
                        return false;
                    }
                    else {
                        return true;
                    }

                }
            }

        });
    });
