sap.ui.define([
    // "sap/ui/core/mvc/Controller"
    "zwelfarerequest/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/DateFormat",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/Input",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/UploadCollectionParameter",
    "sap/m/upload/Uploader",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "zwelfarerequest/model/formatter",
    'sap/m/ButtonType'

],
    /**
    * @param {typeof sap.ui.core.mvc.Controller} Controller
    */

    function (BaseController, JSONModel, DateFormat, MessageBox, MessageToast, Dialog, Label, Text, Input, Button, MobileLibrary, UploadCollectionParameter, Uploader, Filter, FilterOperator, formatter, ButtonType) {
        "use strict";

        var that, DisabilitiesLocalMDL, oBillsModel, sReqId, sPernr, sMsg, sOthersPerrn, excelContent = [], oServiceModel, oDependentListModel, DisabilitiesHisMDl, totAmt, Eligibilty, sSelReqID = "", sSelPernr = "";

        return BaseController.extend("zwelfarerequest.controller.Disabilities", {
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
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Reject",
                                    id: "idCancel",
                                    visible: true,
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute("disabilities").attachPatternMatched(this._onObjectMatched, this);
                that = this;
            },
            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },

            _onObjectMatched: function () {
                // that = this;

                ["idName"].forEach(function (item, index) {
                    that.getView().byId(item).attachBrowserEvent("keydown", function (e) {
                        if (e.keyCode !== 13) {
                            e.preventDefault();
                        }
                    });
                });

                // Setting date Range

                this.getView().byId("idBillDate").setMinDate();
                this.getView().byId("idBillDate").setMaxDate(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));

                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel("DisabilitiesoData");

                //Globle Model
                DisabilitiesLocalMDL = new JSONModel();
                this.getView().setModel(DisabilitiesLocalMDL, "DisabilitiesLocalMDL");
                DisabilitiesLocalMDL.setSizeLimit("10000");

                //Claim History
                var sEmptyUC = [];
                DisabilitiesHisMDl = new JSONModel([]);
                DisabilitiesHisMDl.setData(sEmptyUC);
                this.getView().setModel(DisabilitiesHisMDl, "DisabilitiesHisMDl");

                oDependentListModel = new JSONModel();
                this.getView().setModel(oDependentListModel, "oDependentListModel");
                oDependentListModel.setSizeLimit("10000");

                oBillsModel = new JSONModel([]);
                // oBillsModel.setData([{
                //     "INSTRUMENT": "",
                //     "InstrumentName": "",
                //     "BILLNO": "",
                //     "BillDate": "",
                //     "Amount": "",
                //     "Remark": ""
                // }]);

                this.getView().setModel(oBillsModel, "oBillsModel");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "32990";
                // sPernr = "20529";
                // sPernr = "34095";

                sOthersPerrn = "";

                var oBackEndModel = this.getOwnerComponent().getModel("DisabilitiesoData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HEADERSet(ReqId='',PfNumber='" + sPernr + "',Otherpernr='" + sOthersPerrn + "')", {
                    urlParameters: {
                        "$expand": "BillsSet,ATTACHMENTSet,ClaimHistorySet"
                    },
                    success: (this._fGetHeaderSuccess),
                    error: (this._fBackEndInvocationError)
                });
            },

            _fGetHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("DisabilitiesLocalMDL").setData(oData);

                that.getView().getModel("DisabilitiesHisMDl").setData(oData.ClaimHistorySet);
                that.getView().getModel("DisabilitiesHisMDl").updateBindings();

                oBillsModel.setData([{
                    "INSTRUMENT": "",
                    "InstrumentName": "",
                    "BILLNO": "",
                    "BillDate": "",
                    "Amount": "",
                    "Remark": ""
                }]);
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                that.getView().byId("idSubmit").setEnabled(true);

                if (JSON.parse(oData.responseText).error.message.value != "") {
                    that.getView().byId("idSubmit").setEnabled(false);
                    that.getView().byId("idCancel").setEnabled(false);
                }

                sMsg;
                if (JSON.parse(oData.responseText).error.message.value.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.message.value;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            onChangeDependent: function (oEvent) {
                if (oEvent.getSource().getValue()) {
                    oEvent.getSource().setValueState("None");
                }
                var Table = oEvent.getSource().getBindingContext("oBillsModel").getObject();
                var INSTRUMENT = Table.INSTRUMENT;
                var Path = oEvent.getSource().getBindingContext("oBillsModel").getPath().split("/")[1];
                if (INSTRUMENT == "Other Instrument") {
                    that.getView().byId("idBill").getItems()[Number(Path)].getCells()[1].setEnabled(true);
                }
                else {
                    that.getView().byId("idBill").getItems()[Number(Path)].getCells()[1].setEnabled(false);
                    // that.exTable.SelfBankBooking = "Bank";
                }
            },

            onAddItem: function (oEvent) {
                var Model = this.getView().getModel("oBillsModel").getData();
                Model.push({
                    "INSTRUMENT": "",
                    "BILLNO": "",
                    "BillDate": "",
                    "Amount": "",
                    "Remark": ""
                });
                this.getView().getModel("oBillsModel").setData(Model);
                // var table1 = this.getView().byId("idBill").getModel("oBillsModel").getData();
                // Eligibilty = this.getView().getModel("DisabilitiesLocalMDL").getProperty("/Eligibilty");
                // totAmt = 0;
                // if (table1.length > 0) {
                //     for (var i = 0; i < table1.length; i++) {
                //         totAmt = totAmt + Number(table1[i].Amount);
                //     }
                //     // if (totAmt >= Number(Eligibilty)) {
                //     //     var msg = "Bill Amounts is more than the Eligibilty";
                //     //     MessageBox.warning(msg, {
                //     //         title: "Information"
                //     //     });
                //     // }
                // }

                // if (msg == undefined) {

                //     var Model = this.getView().getModel("oBillsModel").getData();
                //     Model.push({
                //         "INSTRUMENT": "",
                //         "InstrumentName": "",
                //         "BILLNO": "",
                //         "BillDate": "",
                //         "Amount": "",
                //         "Remark": ""
                //     });
                //     this.getView().getModel("oBillsModel").setData(Model);
                // }
            },

            onDeleteItem: function (oEvent) {
                var selectedItem = this.getView().byId("idBill").getSelectedItem().getBindingContext("oBillsModel").getPath().split("/")[1];
                var oModel = this.getView().getModel("oBillsModel");
                var oData = oModel.getData();
                oData.splice(selectedItem, 1);
                this.getView().getModel("oBillsModel").setData(oData);
            },



            //Payload Attachment
            onAttachmentPress: function (oEvent) {
                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                //files with same name - not allowed
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var uploadedFileNam = fileContent.name;
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (uploadedFileNam == UI_items[a].getFileName()) {
                        var msg = "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                        MessageBox.success(msg, {
                            title: "Information"
                        });
                        oEvent.getSource().removeItem(a);
                        return;
                    }
                }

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

                    ftype1 = ftype;

                    // if (ftype === "image/jpeg") {
                    //     ftype1 = ".JPG";
                    // } else if (ftype === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
                    //     ftype1 = ".xlsx";
                    // } else if (ftype === "application/kswps") {
                    //     ftype1 = ".PDF";
                    // } else {
                    //     ftype1 = ftype;
                    // }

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
                            Fdata: base64
                        };
                        filedata.push(xfdata);
                        excelContent.push(filedata);
                        // aUploadedAtttachArray.push(xfdata);
                        var oModel = that.getView().getModel("ProjectData");
                        var oModelData = oModel.getData();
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

            onBeforeUploadStarts: function (oEvent) {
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
                    this.slug = sPernr + "|" + oModelData.Attachments[k].FileContent.name + "|" + sReqId;
                    var e = {
                        "x-csrf-token": this.token,
                        slug: this.slug
                    };
                    sap.ui.core.BusyIndicator.show(0);
                    jQuery.ajax({
                        type: "POST",
                        url: oServiceModel.sServiceUrl + "/ATTACHMENTSet",
                        headers: e,
                        cache: false,
                        contentType: false,
                        processData: false,
                        data: oModelData.Attachments[k].FileContent,
                        async: true,
                        success: function (e) {
                            p++;
                            // if (iLength === p) {
                            sap.ui.core.BusyIndicator.hide();
                            oModelData.Attachments = [];
                            // MessageToast.show("Uploaded successfully");
                            // }
                        },
                        error: function (e) {
                            sap.ui.core.BusyIndicator.hide();
                            var o = new DOMParser;
                            var a = o.parseFromString(e.responseText, "application/xml");
                            MessageToast.show(a.documentElement.textContent);
                            //d.getView().getModel("ProjectData").getData().Description = "";
                            d.getView().getModel("ProjectData").refresh(true);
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

            //Dis new deduction - file length exceeds
            onFilenameLengthExceed: function () {
                MessageToast.show("Maximum characters of length 50 is allowed for file name");
            },

            onFileDeleted: function (oEvent) {
                MessageToast.show("Event fileDeleted triggered");
            },



            onAmountChange: function (oEvent) {
                var Amount = oEvent.getSource().getValue();
                var Path = oEvent.getSource().getBindingContext("oBillsModel").getPath().split("/")[1];
                this.getView().getModel("oBillsModel").getData()[Path].Amount = parseFloat(Amount).toFixed(2);
            },

            //validate create Request form
            onCreateReqValidate: function () {
                var ValidateFlag = false;

                var table = this.getView().byId("idBill").getModel("oBillsModel").getData();

                if (that.getView().byId("idEligibleAmt").getValue() == "0.00") {
                    // if eligibity is zero request should not be submitted
                    sap.m.MessageBox.error("Eligibility is Zero.Cannot submit request");
                    that.getView().byId("idEligibleAmt").setValueState("Error");
                    ValidateFlag = true;
                    return false;
                }

                //Attachment Required
                var oUploadCollection = this.getView().byId("UploadCollection"),
                    AttLength = oUploadCollection.getItems().length;
                if (AttLength == 0) {
                    ValidateFlag = true;
                    var msg = "Attachment is mandatory";
                    sap.m.MessageBox.warning(msg, {
                        title: "Information"
                    });
                }
                if (table.length > 0) {
                    for (var i = 0; i < table.length; i++) {
                        if ((table[i].INSTRUMENT == "") || (table[i].BILLNO == "") || (table[i].BillDate == "") || (table[i].Amount == "")) {
                            // ValidateFlag = true;
                            var msg = "Please enter all the fields in the row before submit";
                            MessageBox.warning(msg, {
                                title: "Information"
                            });
                        }
                    }
                }

                else {
                    return ValidateFlag = false;
                }
                this.getView().getModel("DisabilitiesLocalMDL").setProperty("/ValidateFlag", ValidateFlag);

            },

            resetPageData: function () {
                sReqId = "";

                var oBackEndModel = this.getOwnerComponent().getModel("DisabilitiesoData");
                sap.ui.core.BusyIndicator.show();

                if (sOthersPerrn !== "") {
                    //OtherPerrn case

                    oBackEndModel.read("/HEADERSet(ReqId='',PfNumber='" + sPernr + "',Otherpernr='" + sOthersPerrn + "')", {
                        urlParameters: {
                            "$expand": "BillsSet,ATTACHMENTSet,ClaimHistorySet"
                        },
                        success: (this._fGetHeaderSuccess),
                        error: (this._fBackEndInvocationError)
                    });

                } else {
                    //Pernr case

                    oBackEndModel.read("/HEADERSet(ReqId='',PfNumber='" + sPernr + "',Otherpernr='" + sOthersPerrn + "')", {
                        urlParameters: {
                            "$expand": "BillsSet,ATTACHMENTSet,ClaimHistorySet"
                        },
                        success: (this._fGetHeaderSuccess),
                        error: (this._fBackEndInvocationError)
                    });
                }
            },

            //Other Pernr Logic (internal function)
            _fnDisplayOtherPernr: function (otherUser) {
                if (otherUser.trim() !== "") {
                    sOthersPerrn = otherUser;
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this.resetPageData();
                } else {
                    MessageToast.show("Enter Employee Number");
                }

            },
            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    sOthersPerrn = "";
                    // oGlobalModel = this.getView().getModel("oGlobalModel");
                    // this.getView().getModel("oGlobalModel").setProperty("/OtherPernr", sOthersPerrn);
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.resetPageData();
                } else {
                    MessageToast.show("Already in self mode");
                }
            },

            //Switch sections
            onChangeSection: function (oEvent) {
                //hide Cancel History Button
                this.getView().byId("idHistoryBtnCancel").setVisible(false);
                that.getView().byId("idClaimHistoryTable").removeSelections();

                var oTitle = oEvent.mParameters.section.mProperties.title;

                if (oTitle == "Create Request" || oTitle == "CREATE REQUEST") {
                    this.getView().byId("idSubmit").setVisible(true);
                    this.getView().byId("idCancel").setVisible(true);
                    this.getView().byId("idFooterToolbar").setVisible(true);
                }

                if (oTitle == "Claim History" || oTitle == "CLAIM HISTORY") {
                    // this.getView().getModel("DisabilitiesLocalMDL").setProperty("/SubmitVisible", false);
                    this.getView().byId("idSubmit").setVisible(false);
                    this.getView().byId("idCancel").setVisible(false);
                    this.getView().byId("idFooterToolbar").setVisible(false);
                    var tmp = "";

                    var oBackEndModel = this.getOwnerComponent().getModel("DisabilitiesoData");
                    sap.ui.core.BusyIndicator.show();

                    oBackEndModel.read("/HEADERSet(ReqId='" + tmp + "',PfNumber='" + sPernr + "',Otherpernr='" + sOthersPerrn + "')", {
                        urlParameters: {
                            "$expand": "BillsSet,ATTACHMENTSet,ClaimHistorySet"
                        },
                        success: (this._fGetHeaderSuccess),
                        error: (this._fBackEndInvocationError)
                    });
                }
            },

            //Submit Button
            onPressSubmit: function () {

                that.getView().getModel("DisabilitiesLocalMDL").setProperty("/SubmitEnable", false);
                sap.ui.core.BusyIndicator.show(0);
                var oDIData = {};

                //Req ID

                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);

                if (sOthersPerrn) { //otherPernr
                    sReqId = "DI" + oDatTime + sOthersPerrn;
                    oDIData.PfNumber = sOthersPerrn;

                } else { //pernr
                    sReqId = "DI" + oDatTime + sPernr;
                    oDIData.PfNumber = sPernr;
                }

                // Header Data
                oDIData.ReqId = sReqId;
                // oDIData.PfNumber = sPernr;
                // oDIData.Otherpernr = sOthersPerrn;
                oDIData.Name = this.getView().getModel("DisabilitiesLocalMDL").getProperty("/Name");
                oDIData.ZoneName = this.getView().getModel("DisabilitiesLocalMDL").getProperty("/ZoneName");
                oDIData.CadreName = this.getView().getModel("DisabilitiesLocalMDL").getProperty("/CadreName");
                oDIData.AccountNo = this.getView().getModel("DisabilitiesLocalMDL").getProperty("/AccountNo");
                oDIData.BranchName = this.getView().getModel("DisabilitiesLocalMDL").getProperty("/BranchName");
                oDIData.SanctionDate3 = this.getView().getModel("DisabilitiesLocalMDL").getProperty("/SanctionDate3");
                oDIData.Eligibilty = this.getView().getModel("DisabilitiesLocalMDL").getProperty("/Eligibilty");
                oDIData.DisabilityStatus = this.getView().getModel("DisabilitiesLocalMDL").getProperty("/DisabilityStatus");
                oDIData.BillsSet = this.getView().getModel("oBillsModel").getData();
                // validate Create Request form

                this.onCreateReqValidate();

                if (this.getView().getModel("DisabilitiesLocalMDL").getProperty("/ValidateFlag")) {
                    that.getView().getModel("DisabilitiesLocalMDL").setProperty("/SubmitEnable", true);
                    return;
                }

                //Attachments

                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";
                //Remove deleted Attachments

                var UI_items = oUploadCollection.getItems();
                var oModelData = this.getView().getModel("ProjectData").getData();
                if (oModelData.Attachments.length > 0) {
                    for (var i = 0; i < oModelData.Attachments.length; i++) {
                        var attachFound = false;
                        var oModelData_fileName = oModelData.Attachments[i].Fname;
                        for (var j = 0; j < UI_items.length; j++) {
                            if (oModelData.Attachments[i].Fname == UI_items[j].getFileName()) {
                                attachFound = true;
                            }
                        }
                        if (attachFound == false) {
                            oModelData.Attachments.splice(i, 1);
                        }
                    }
                }

                //final attachment list - to be pushed with payload
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var aFinalAttachArray = [];
                for (var k = 0; k < oModelData.Attachments.length; k++) {
                    // var oDatTime1 = new Date();
                    // var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    //     pattern: "dd.MM.yyyy",
                    // });
                    // var oFormatTime = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    //     pattern: "HH:mm:ss",
                    // });
                    // var oDate = oFormatDate.format(oDatTime1);
                    // var oTime = oFormatTime.format(oDatTime1);
                    var aAttachObj = {
                        Pernr: that.getView().getModel("DisabilitiesLocalMDL").getProperty("/PfNumber"),
                        ReqId: sReqId,
                        // CreateDate: oDate.toString(),
                        // CreateTime: oTime.toString(),
                        // AppName: "BDE",
                        FileName: oModelData.Attachments[k].Fname,
                        Value: oModelData.Attachments[k].Fdata,
                        MimeType: oModelData.Attachments[k].Ftype,
                        // Priority: "",
                        // Slart: ""
                    };
                    aFinalAttachArray.push(aAttachObj);
                }

                oDIData.ATTACHMENTSet = aFinalAttachArray;

                var oBackEndModel = this.getOwnerComponent().getModel("DisabilitiesoData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/HEADERSet", oDIData, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });
            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("DisabilitiesLocalMDL").setProperty("/SubmitEnable", true);

                if (response.statusCode == "201") {
                    //    that.onStartUpload(); //upload Attachment 
                    // that.onBeforeUploadStarts();

                    sap.m.MessageBox.success("Request: " + sReqId + " submitted and sent for approval", {
                        title: "Success",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.onPressCancel(); //clearing the fields,post submission
                                that.resetPageData();

                            }
                        }
                    });
                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },

            //cancel button
            onPressCancel: function () {
                // this.getView().getModel("DisabilitiesLocalMDL").getProperty("/SanctionDate3");
                // this.getView().getModel("DisabilitiesLocalMDL").getProperty("/Eligibilty");

                this.getView().getModel("oBillsModel").setProperty("/", "");

                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                oModelData.Attachments = [];
            },

            //History - Selection of item from History Table
            onPressItem: function (oEvent) {
                var sSelItem = oEvent.getParameters("selectedItem").listItem.getBindingContext("DisabilitiesHisMDl").getObject();
                sSelReqID = sSelItem.ReqId;
                sSelPernr = sSelItem.PfNumber;
                if (sSelItem.ClaimStatus == "P") { //Pending
                    this.getView().byId("idHistoryBtnCancel").setVisible(true);
                } else {
                    this.getView().byId("idHistoryBtnCancel").setVisible(false);
                }
            },

            //History - Cancellation of Request
            onPressHistoryCancel: function () {

                var dialog = new Dialog({
                    title: 'Confirmation',
                    type: 'Message',
                    content: new Text({ text: 'Are you sure you want to cancel the request?' }),
                    beginButton: new Button({
                        type: ButtonType.Emphasized,
                        text: 'Submit',
                        press: function () {

                            var oDIDHistData = {};

                            oDIDHistData.ReqId = sSelReqID;

                            //Payload for Cancel
                            var oTemp_JSON = new JSONModel({
                                "ReqId": sSelReqID,
                                "PfNumber": sSelPernr
                            });

                            var oBackEndModel = that.getOwnerComponent().getModel("DisabilitiesoData");
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show(0);

                            oBackEndModel.create(
                                "/ClaimHistorySet", oTemp_JSON.getData(), {
                                success: jQuery.proxy(that._fCancelHistorySuccess, that),
                                error: jQuery.proxy(that._fBackEndInvocationError, that)
                            });

                            // MessageToast.show('Cancellation Request - sent for approval!');
                            dialog.close();
                        }
                    }),
                    endButton: new Button({
                        text: 'Cancel',
                        press: function () {
                            dialog.close();
                        }
                    }),
                    afterClose: function () {
                        dialog.destroy();
                    }
                });

                dialog.open();

            },

            _fCancelHistorySuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                that.getView().byId("idHistoryBtnCancel").setVisible(false);
                that.getView().byId("idClaimHistoryTable").removeSelections();

                var t = "";

                var oBackEndModel = that.getOwnerComponent().getModel("DisabilitiesoData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HEADERSet(ReqId='" + t + "',PfNumber='" + sPernr + "',Otherpernr='" + sOthersPerrn + "')", {
                    urlParameters: {
                        "$expand": "ClaimHistorySet"
                    },
                    success: (that._fGetClaimHisTSuccess),
                    error: (that._fBackEndInvocationError)
                });
            }


        });
    });