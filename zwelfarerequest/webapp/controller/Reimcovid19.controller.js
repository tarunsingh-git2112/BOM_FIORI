sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "zwelfarerequest/controller/BaseController",
    "sap/ui/model/json/JSONModel",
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
    function (BaseController, JSONModel, MessageBox, MessageToast, Dialog, Label, Text, Input, Button, MobileLibrary, UploadCollectionParameter, Filter, FilterOperator, formatter, ButtonType) {
        "use strict";
        var that, Reimcovid19LocalMDL, oDepModel, Reimcovid19History, oDataModel, sReqid, sPernr, sMsg, sOthersPernr, oServiceModel, excelContent = [], sSelReqid = "", sSelPernr = "";
        return BaseController.extend("zwelfarerequest.controller.Reimcovid19", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("reimcovid19").attachPatternMatched(this._onObjectMatched, this);
                that = this;

                // this._onObjectMatched();
            },
            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },
            _onObjectMatched: function () {
                that = this;

                ["idself"].forEach(function (item, index) {
                    that.getView().byId(item).attachBrowserEvent("keydown", function (e) {
                        if (e.keyCode !== 13) {
                            e.preventDefault();
                        }
                    });
                });

                //Setting�Date�Range
                var date = new Date(); //new�Date('2022',�'1',�'27')

                this.getView().byId("idClaimDate").setMinDate(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));
                this.getView().byId("idClaimDate").setMaxDate(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));

                this.getView().byId("idBillDate").setMinDate();
                this.getView().byId("idBillDate").setMaxDate(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));

                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel("Reimcovid19oData");

                //Gobal Model
                Reimcovid19LocalMDL = new JSONModel();
                this.getView().setModel(Reimcovid19LocalMDL, "Reimcovid19LocalMDL");

                // Drop Drow Model
                oDepModel = new JSONModel();
                this.getView().setModel(oDepModel, "oDepModel");

                //Claim History
                var sEmptyUC = [];
                Reimcovid19History = new JSONModel([]);
                Reimcovid19History.setData(sEmptyUC);
                this.getView().setModel(Reimcovid19History, "Reimcovid19History");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "30818";
                // sPernr = "23651";
                // sPernr = "14545";
                // sPernr = "32990";
                // sPernr = "34095";
                
                sOthersPernr = "";

                var oBackEndModel = this.getOwnerComponent().getModel("Reimcovid19oData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Reqid='',Pernr='" + sPernr + "',OtherPernr='" + sOthersPernr + "')", {
                    urlParameters: {
                        "$expand": "Attachment"
                    },
                    success: (this._fGetHeaderSuccess),
                    error: (this._fBackEndInvocationError)
                });

                var aFilters = [];

                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                oBackEndModel.read("/DependentSet", {
                    filters: aFilters,
                    success: (that._fGetDepSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("Reimcovid19LocalMDL").setData(oData);

                if (oData.Error) {
                    that.getView().byId("idSubmit").setEnabled(false);
                    that.getView().byId("idCancel").setEnabled(false);
                    sap.m.MessageBox.error(oData.Error);
                }

            },

            _fGetDepSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oDepModel").setData(oData.results);

            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idSubmit").setEnabled(true);
                sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            //Switch sections
            onChangeSection: function (oEvent) {
                //hide Cancel History Button
                this.getView().byId("idHistoryBtnCancel").setVisible(false);
                that.getView().byId("idClaimHistoryTable").removeSelections();

                var oTitle = oEvent.getParameters().section._sInternalTitle;
                if (oTitle == "Create Request" || oTitle == "CREATE REQUEST") {
                    this.getView().getModel("Reimcovid19LocalMDL").setProperty("/SubmitVisible", true);
                }

                if (oTitle == "Claim History" || oTitle == "CLAIM HISTORY") {
                    this.getView().getModel("Reimcovid19LocalMDL").setProperty("/SubmitVisible", false);
                    var tmp = "";

                    // var aFilters = [];
                    // aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                    var oBackEndModel = this.getOwnerComponent().getModel("Reimcovid19oData");
                    sap.ui.core.BusyIndicator.show();

                    //Claim History Table - Read call
                    oBackEndModel.read("/HeaderSet(Reqid='" + tmp + "',Pernr='" + sPernr + "',OtherPernr='" + sOthersPernr + "')", {
                        urlParameters: {
                            "$expand": "ClaimHistory"
                        },
                        // filters: aFilters,
                        success: (that._fGetClaimHisTSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },
            _fGetClaimHisTSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("Reimcovid19History").setData(oData.ClaimHistory.results);
                // that.getView().getModel("Reimcovid19History").updateBindings();
            },

            onChangeDependant: function (oEvent) {
                var oSelectedItem = this.getView().byId("idself").getSelectedItem();
                oSelectedItem.getKey();
                var text = oSelectedItem.getText();
                oSelectedItem.getAdditionalText();
                var relationship = oSelectedItem.getAdditionalText();
                this.getView().getModel("Reimcovid19LocalMDL").setProperty("/Relationship", relationship);

                if (text == "Self") {
                    this.getView().byId("idRel").setVisible(false);
                } else {
                    this.getView().byId("idRel").setVisible(true);
                }
            },




            // Payload Attachment
            onAttachmentPress: function (oEvent) {
                var oUploadCollection = oEvent.getSource();
                // oEvent.getSource().removeAllItems(); // not allowing multiple file upload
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
                        // oModelData.Attachments = []; // not allowing multiple file upload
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
                    this.slug = sPernr + "|" + oModelData.Attachments[k].FileContent.name + "|" + sReqid;
                    var e = {
                        "x-csrf-token": this.token,
                        slug: this.slug
                    };
                    sap.ui.core.BusyIndicator.show(0);
                    jQuery.ajax({
                        type: "POST",
                        url: oServiceModel.sServiceUrl + "/AttachmentUploadSet",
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

            //REIM new deduction - file length exceeds
            onFilenameLengthExceed: function () {
                MessageToast.show("Maximum characters of length 50 is allowed for file name");
            },

            onFileDeleted: function (oEvent) {
                MessageToast.show("Event fileDeleted triggered");
            },

            // Claim Amount
            onActionClaimAmt: function (oEvt) {
                var regex = /^[+-]?([0-9]+([.][0-9]*)?|[.][0-9]+)$/,
                    sVal = oEvt.getSource();
                var Apprx = this.getView().getModel("Reimcovid19LocalMDL").getProperty("/ClaimAmount");
                if (regex.test(this.getView().getModel("Reimcovid19LocalMDL").getProperty("/ClaimAmount")) &&
                    (Apprx && Number(Apprx) > 0)) {
                    this.getView().getModel("Reimcovid19LocalMDL").setProperty("/ClaimAmountVs", "None");
                    this.getView().getModel("Reimcovid19LocalMDL").setProperty("/ClaimAmount", parseFloat(Apprx).toFixed(2));
                } else {
                    this.getView().getModel("Reimcovid19LocalMDL").setProperty("/ClaimAmountVs", "Error");
                    sap.m.MessageBox.warning("Invalid Entry for Claim Amount", {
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




            //validate create Request form
            onCreateReqValidate: function () {
                var ValidateFlag = false;

                ["idClaimAmt"
                ].every(function (item) {
                    if (that.getView().byId(item).getValue() == null ||
                        that.getView().byId(item).getValue() == "") {
                        that.getView().byId(item).setValueState("Error");
                        var msg = "Please enter the claim amount to submit the request";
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
                this.getView().getModel("Reimcovid19LocalMDL").setProperty("/ValidateFlag", ValidateFlag);

            },


            //Submit Button
            onPressSubmit: function () {
                that.getView().getModel("Reimcovid19LocalMDL").setProperty("/SubmitEnable", false);
                var oRCOData = {};

                //Req ID
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);

                if (sOthersPernr !== "") { //otherPernr
                    sReqid = "RCO" + oDatTime + sOthersPernr;
                } else { //pernr
                    sReqid = "RCO" + oDatTime + sPernr;
                }

                //Header Data
                oRCOData.Reqid = sReqid;


                if (sOthersPernr !== "") { //otherPernr
                    oRCOData.Pernr = sOthersPernr;
                    oRCOData.ReqBypernr = sPernr;
                } else { //pernr
                    oRCOData.Pernr = sPernr;
                }

                // oRCOData.Pernr = sPernr;
                // oRCOData.OtherPernr = sOthersPernr;
                oRCOData.StaffName = this.getView().getModel("Reimcovid19LocalMDL").getProperty("/StaffName");
                oRCOData.AccountNo = this.getView().getModel("Reimcovid19LocalMDL").getProperty("/AccountNo");
                oRCOData.CadreName = this.getView().getModel("Reimcovid19LocalMDL").getProperty("/CadreName");
                oRCOData.ZoneName = this.getView().getModel("Reimcovid19LocalMDL").getProperty("/ZoneName");
                oRCOData.BranchName = this.getView().getModel("Reimcovid19LocalMDL").getProperty("/BranchName");
                oRCOData.ClaimDate = new Date();
                oRCOData.EligibleAmount = this.getView().getModel("Reimcovid19LocalMDL").getProperty("/EligibleAmount");
                oRCOData.BalanceAmount = this.getView().getModel("Reimcovid19LocalMDL").getProperty("/BalanceAmount");
                oRCOData.PreviousClaims = this.getView().getModel("Reimcovid19LocalMDL").getProperty("/PreviousClaims");
                oRCOData.DateOfBill = this.getView().getModel("Reimcovid19LocalMDL").getProperty("/DateOfBill");
                oRCOData.ClaimAmount = this.getView().getModel("Reimcovid19LocalMDL").getProperty("/ClaimAmount");
                oRCOData.Dependent = this.getView().getModel("Reimcovid19LocalMDL").getProperty("/Dependent");
                oRCOData.Relationship = this.getView().getModel("Reimcovid19LocalMDL").getProperty("/Relationship");
                oRCOData.Remarks = this.getView().getModel("Reimcovid19LocalMDL").getProperty("/Remarks");

                // validate Create Request form

                this.onCreateReqValidate();
                if (this.getView().getModel("Reimcovid19LocalMDL").getProperty("/ValidateFlag")) {
                    that.getView().getModel("Reimcovid19LocalMDL").setProperty("/SubmitEnable", true);
                    return;
                }

                //Attachment payload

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
                        Pernr: sPernr,
                        RequestId: sReqid,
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

                oRCOData.Attachment = aFinalAttachArray;




                var oBackEndModel = this.getOwnerComponent().getModel("Reimcovid19oData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/HeaderSet", oRCOData, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });
            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("Reimcovid19LocalMDL").setProperty("/SubmitEnable", true);

                if (response.statusCode == "201") {
                    // that.onStartUpload(); //upload Attachment 

                    sap.m.MessageBox.success("Request: " + sReqid + " submitted and sent for approval", {
                        title: "Success",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.onPressClear();
                                that.resetPageData();  //clearing the fields,post submission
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
                this.getView().getModel("Reimcovid19LocalMDL").setProperty("/ClaimAmount", "");
                this.getView().getModel("Reimcovid19LocalMDL").setProperty("/Dependent", "");
                this.getView().getModel("Reimcovid19LocalMDL").setProperty("/Relationship", "");
                this.getView().getModel("Reimcovid19LocalMDL").setProperty("/Remarks", "");
                this.getView().getModel("Reimcovid19LocalMDL").setProperty("/ClaimDate", "");
                this.getView().getModel("Reimcovid19LocalMDL").setProperty("/DateOfBill", "");


                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                oModelData.Attachments = [];

                // that.getOwnerComponent().getRouter().navTo("RouteView1");

            },

            onPressClear: function () {
                // this.getView().getModel("Reimcovid19LocalMDL").setProperty("/EligibleAmount", "");
                // this.getView().getModel("Reimcovid19LocalMDL").setProperty("/BalanceAmount", "");
                // this.getView().getModel("Reimcovid19LocalMDL").setProperty("/PreviousClaims", "");
                this.getView().getModel("Reimcovid19LocalMDL").setProperty("/ClaimAmount", "");
                this.getView().getModel("Reimcovid19LocalMDL").setProperty("/Dependent", "");
                this.getView().getModel("Reimcovid19LocalMDL").setProperty("/Relationship", "");
                this.getView().getModel("Reimcovid19LocalMDL").setProperty("/Remarks", "");
                this.getView().getModel("Reimcovid19LocalMDL").setProperty("/ClaimDate", "");
                this.getView().getModel("Reimcovid19LocalMDL").setProperty("/DateOfBill", "");


                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                oModelData.Attachments = [];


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
                    // this.getView().getModel("oGlobalModel").setProperty("/OtherPernr", sOthersPernr);
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.resetPageData();
                } else {
                    MessageToast.show("Already in self mode");
                }
            },
            resetPageData: function () {
                sReqid = "";

                var oBackEndModel = this.getOwnerComponent().getModel("Reimcovid19oData");
                sap.ui.core.BusyIndicator.show();

                if (sOthersPernr !== "") {
                    //OtherPerrn case

                    oBackEndModel.read("/HeaderSet(Reqid='',Pernr='" + sPernr + "',OtherPernr='" + sOthersPernr + "')", {
                        urlParameters: {
                            "$expand": "Attachment"
                        },
                        success: (this._fGetHeaderSuccess),
                        error: (this._fBackEndInvocationError)
                    });
                    var aFilters = [];

                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOthersPernr));
                    oBackEndModel.read("/DependentSet", {
                        filters: aFilters,
                        success: (that._fGetDepSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                } else {
                    //Pernr case

                    oBackEndModel.read("/HeaderSet(Reqid='',Pernr='" + sPernr + "',OtherPernr='" + sOthersPernr + "')", {
                        urlParameters: {
                            "$expand": "Attachment"
                        },
                        success: (this._fGetHeaderSuccess),
                        error: (this._fBackEndInvocationError)
                    });

                    var aFilters = [];

                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                    oBackEndModel.read("/DependentSet", {
                        filters: aFilters,
                        success: (that._fGetDepSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },
            //History - Selection of item from History Table
            onPressItem: function (oEvent) {
                var sSelItem = oEvent.getParameters("selectedItem").listItem.getBindingContext("Reimcovid19History").getObject();
                sSelReqid = sSelItem.Reqid;
                sSelPernr = sSelItem.Pernr;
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

                            var oRCHistData = {};

                            oRCHistData.Reqid = sSelReqid;

                            //Payload for Cancel
                            var oTemp_JSON = new JSONModel({
                                "Reqid": sSelReqid,
                                "Pernr": sSelPernr
                            });

                            var oBackEndModel = that.getOwnerComponent().getModel("Reimcovid19oData");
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

                var oBackEndModel = that.getOwnerComponent().getModel("Reimcovid19oData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Reqid='" + t + "',Pernr='" + sPernr + "',OtherPernr='" + sOthersPernr + "')", {
                    urlParameters: {
                        "$expand": "ClaimHistory"
                    },
                    success: (that._fGetClaimHisTSuccess),
                    error: (that._fBackEndInvocationError)
                });
            }


        });
    });
