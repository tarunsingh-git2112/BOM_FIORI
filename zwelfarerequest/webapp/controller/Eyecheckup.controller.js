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
    "zwelfarerequest/model/formatter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, oDataModel, sRequestId, MessageBox, MessageToast, MobileLibrary, UploadCollectionParameter, Filter, FilterOperator, formatter) {
        "use strict";
        var that, EyecheckupLocalMDL, EyecheckupHistory, JSONModel, sPernr, sMsg, sOthersPerrn, oServiceModel, excelContent = [];
        return BaseController.extend("zwelfarerequest.controller.Eyecheckup", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("eyecheckup").attachPatternMatched(this._onObjectMatched, this);
                that = this;

                // this._onObjectMatched();
            },

            _onObjectMatched: function () {
                // that = this;


                //Setting�Date�Range
                var date = new Date();

                this.getView().byId("idClaimDate").setMinDate(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));
                this.getView().byId("idClaimDate").setMaxDate(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));

                this.getView().byId("idBillDate").setMinDate();
                this.getView().byId("idBillDate").setMaxDate(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));


                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel("EyecheckupoData");

                //Gobal Model
                EyecheckupLocalMDL = new JSONModel();
                this.getView().setModel(EyecheckupLocalMDL, "EyecheckupLocalMDL");

                //Claim History
                var sEmptyUC = [];
                EyecheckupHistory = new JSONModel([]);
                EyecheckupHistory.setData(sEmptyUC);
                this.getView().setModel(EyecheckupHistory, "EyecheckupHistory");

                 var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                 sPernr = fnGetuser.substring(2, 7);

                // sPernr = "25801";
                // sPernr = "24656";
                // sPernr = "32990";
                // sPernr = "34095"

                sOthersPerrn = "";

                var oBackEndModel = this.getOwnerComponent().getModel("EyecheckupoData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HEADERSet(RequestId='',Pernr='" + sPernr + "',OtherPernr='')", {
                    success: (this._fGetHeaderSuccess),
                    error: (this._fBackEndInvocationError)
                });

            },

            _fGetHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("EyecheckupLocalMDL").setData(oData);

                // if (oData.Error = "Your previous request is still in Pending Status")
                // {
                //     that.getView().byId("idSubmit").setEnabled(false);
                //     that.getView().byId("idCancel").setEnabled(false);
                //     sap.m.MessageBox.error(oData.Error);
                // }else{
                //     sap.m.MessageBox.error(oData.Error);
                // }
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
                if (oData.Error = "Your previous request is still in Pending Status") {
                    that.getView().byId("idSubmit").setEnabled(false);
                    that.getView().byId("idCancel").setEnabled(false);
                    // sap.m.MessageBox.error(oData.Error);
                } else {
                    sap.m.MessageBox.error(oData.Error);
                }
                sap.m.MessageBox.error(sMsg);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },

            onChangeDependent: function (oEvent) {
                if (oEvent.getSource().getValue()) {
                    oEvent.getSource().setValueState("None");
                }
            },



            // Attachment
            onChange: function (oEvent) {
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
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();


                var obj = {
                    "FileContent": fileContent,
                    "FileID": Math.floor(Math.random() * 143143),
                };
                // oModelData.Attachments = []; //Not allowing multiple file upload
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
                    if (sOthersPerrn !== "") {
                        this.slug = sOthersPerrn + "|" + oModelData.Attachments[k].FileContent.name + "|" + sRequestId;
                    } else {
                        this.slug = sPernr + "|" + oModelData.Attachments[k].FileContent.name + "|" + sRequestId;
                    }

                    var e = {
                        "x-csrf-token": this.token,
                        slug: this.slug
                    };
                    // sap.ui.core.BusyIndicator.show(0);
                    jQuery.ajax({
                        type: "POST",
                        url: oServiceModel.sServiceUrl + "/AttachmentSet",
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
                            sap.m.MessageToast.show(a.documentElement.textContent);
                            //d.getView().getModel("ProjectData").getData().Description = "";
                            that.getView().getModel("ProjectData").refresh(true);
                        }
                    });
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

            //Attachment as create deep entity call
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

            // Claim Amount
            onActionClaimAmt: function (oEvt) {
                var regex = /^([0-9]+\.?[0-9]*|\.[0-9]+)$/,
                    sVal = oEvt.getSource();
                if (regex.test(this.getView().getModel("EyecheckupLocalMDL").getProperty("/ClaimAmount"))) {
                    this.getView().getModel("EyecheckupLocalMDL").setProperty("/ClaimAmountVs", "None");
                } else {
                    this.getView().getModel("EyecheckupLocalMDL").setProperty("/ClaimAmountVs", "Error");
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

                var eligible = this.getView().byId("idEligibleAmt").getValue();

                ["idClaimAmt","idEligibleAmt","idBillDate"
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
                    } else if(that.getView().byId("idEligibleAmt").getValue() == "0.00"){                                          
                        // if eligibity is zero request should not be submitted
                            sap.m.MessageBox.error("Eligibility is Zero.Cannot submit request");
                            that.getView().byId("idEligibleAmt").setValueState("Error");
                            ValidateFlag = true;
                            return false;
                        }
                    else {
                        return true;
                    }
                });

                //Attachment Required
                // var oUploadCollection = this.getView().byId("UploadCollection"),
                // AttLength = oUploadCollection.getItems().length;
                // if (AttLength == 0) {
                // ValidateFlag = true;
                // var msg = "Attachment is mandatory";
                // sap.m.MessageBox.warning(msg, {
                //     title: "Information"
                // });
                // }

                var oCheckBox = this.getView().byId("idcheckbox").getSelected();
                if (oCheckBox == false) {
                    ValidateFlag = true;
                    this.getView().byId("idcheckbox").setValueState("Error");
                    var msg = "Please select the declaration checkbox to submit the request";
                    sap.m.MessageBox.error(msg, {
                        title: "Error"
                    });
                }

                this.getView().getModel("EyecheckupLocalMDL").setProperty("/ValidateFlag", ValidateFlag);

            },


            //Submit Button
            onPressSubmit: function () {
                that.getView().getModel("EyecheckupLocalMDL").setProperty("/SubmitEnable", false);
                var oECData = {};


                //Req ID
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);

                if (sOthersPerrn !== "") { //otherPernr
                    sRequestId = "EC" + oDatTime + sOthersPerrn;
                } else { //pernr
                    sRequestId = "EC" + oDatTime + sPernr;
                }

                //Header Data
                oECData.RequestId = sRequestId;

                if (sOthersPerrn !== "") { //otherPernr
                    oECData.Pernr = sOthersPerrn;
                    oECData.ReqBypernr = sPernr;
                } else { //pernr
                    oECData.Pernr = sPernr;
                }

                // oECData.Pernr = sPernr;
                // oECData.OtherPernr = sOthersPerrn;
                oECData.Name = this.getView().getModel("EyecheckupLocalMDL").getProperty("/Name");
                oECData.AccountNo = this.getView().getModel("EyecheckupLocalMDL").getProperty("/AccountNo");
                oECData.Cadre = this.getView().getModel("EyecheckupLocalMDL").getProperty("/Cadre");
                oECData.CadreDesig = this.getView().getModel("EyecheckupLocalMDL").getProperty("/CadreDesig");
                oECData.Zzone = this.getView().getModel("EyecheckupLocalMDL").getProperty("/Zzone");
                oECData.ZzoneText = this.getView().getModel("EyecheckupLocalMDL").getProperty("/ZzoneText");
                oECData.Branch = this.getView().getModel("EyecheckupLocalMDL").getProperty("/Branch");
                oECData.BranchText = this.getView().getModel("EyecheckupLocalMDL").getProperty("/BranchText");
                oECData.Zposition = this.getView().getModel("EyecheckupLocalMDL").getProperty("/Zposition");
                oECData.EligibleAmount = this.getView().getModel("EyecheckupLocalMDL").getProperty("/EligibleAmount");
                oECData.PrevHist = this.getView().getModel("EyecheckupLocalMDL").getProperty("/PrevHist");
                oECData.ClaimDate = new Date();
                oECData.BillDate = this.getView().getModel("EyecheckupLocalMDL").getProperty("/BillDate");
                oECData.ClaimAmount = this.getView().getModel("EyecheckupLocalMDL").getProperty("/ClaimAmount");
                oECData.ReqComments = this.getView().getModel("EyecheckupLocalMDL").getProperty("/ReqComments");



                // if (oECData.ClaimAmount > parseFloat(oECData.EligibleAmount)) {
                //     sap.m.MessageBox.error("ClaimAmount can not be greater than the EligibleAmount");
                //     return;
                // }

                // validate Create Request form
                this.onCreateReqValidate();
                if (this.getView().getModel("EyecheckupLocalMDL").getProperty("/ValidateFlag")) {
                    that.getView().getModel("EyecheckupLocalMDL").setProperty("/SubmitEnable", true);
                    return;
                }

                //Attachment payload


                var oBackEndModel = this.getOwnerComponent().getModel("EyecheckupoData");
                oBackEndModel.setUseBatch(false);
                // sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/HEADERSet", oECData, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });
            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("EyecheckupLocalMDL").setProperty("/SubmitEnable", true);

                if (response.statusCode == "201") {
                    that.onStartUpload(); //upload Attachment 
                    // that.onBeforeUploadStarts();

                    sap.m.MessageBox.success("Request: " + sRequestId + " submitted and sent for approval", {
                        title: "Success",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {

                                that.onPressCancel(); //clearing the fields,post submission
                                // that.resetPageData();
                            }
                        }
                    });
                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },


            _fGetClaimHisTSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                // that.getView().getModel("EyecheckupHistory").setData(oData);
                that.getView().getModel("EyecheckupHistory").setData(oData.results);
                // that.getView().getModel("EyecheckupHistory").updateBindings();
            },



            //cancel button
            onPressCancel: function () {


                this.getView().getModel("EyecheckupLocalMDL").setProperty("/EligibleAmount", "");
                this.getView().getModel("EyecheckupLocalMDL").setProperty("/PrevHist", "");
                this.getView().getModel("EyecheckupLocalMDL").setProperty("/ClaimDate", "");
                this.getView().getModel("EyecheckupLocalMDL").setProperty("/ClaimAmount", "");
                this.getView().getModel("EyecheckupLocalMDL").setProperty("/ReqComments", "");

                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                oModelData.Attachments = [];

                var oCheckBox = this.getView().byId("idcheckbox");
                oCheckBox.setSelected(false);

                // that.getOwnerComponent().getRouter().navTo("RouteView1");
                this.getView().getModel("EyecheckupLocalMDL").setProperty("/BillDate", "");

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

            resetPageData: function () {
                sRequestId = "";

                var oBackEndModel = this.getOwnerComponent().getModel("EyecheckupoData");
                sap.ui.core.BusyIndicator.show();

                if (sOthersPerrn !== "") {
                    //OtherPerrn case

                    oBackEndModel.read("/HEADERSet(RequestId='',Pernr='" + sPernr + "',OtherPernr='" + sOthersPerrn + "')", {

                        success: (this._fGetHeaderSuccess),
                        error: (this._fBackEndInvocationError)
                    });

                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOthersPerrn));

                    //Claim History Table - Read call
                    oBackEndModel.read("/HEADERSet()", {
                        filters: aFilters,
                        success: (that._fGetClaimHisTSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                } else {
                    //Pernr case

                    oBackEndModel.read("/HEADERSet(RequestId='',Pernr='" + sPernr + "',OtherPernr='" + sOthersPerrn + "')", {

                        success: (this._fGetHeaderSuccess),
                        error: (this._fBackEndInvocationError)
                    });

                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                    //Claim History Table - Read call
                    oBackEndModel.read("/HEADERSet()", {
                        filters: aFilters,
                        success: (that._fGetClaimHisTSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                }
            },



            //Switch sections
            onChangeSection: function (oEvent) {

                var oTitle = oEvent.getParameters().section._sInternalTitle;
                if (oTitle == "Create Request" || oTitle == "CREATE REQUEST") {
                    this.getView().getModel("EyecheckupLocalMDL").setProperty("/SubmitVisible", true);
                }

                if (oTitle == "Claim History" || oTitle == "CLAIM HISTORY") {
                    this.getView().getModel("EyecheckupLocalMDL").setProperty("/SubmitVisible", false);

                    if (sOthersPerrn !== "") {
                        var aFilters = [];
                        aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOthersPerrn));
                        var oBackEndModel = this.getOwnerComponent().getModel("EyecheckupoData");
                        sap.ui.core.BusyIndicator.show();

                        //Claim History Table - Read call
                        oBackEndModel.read("/HEADERSet()", {
                            filters: aFilters,
                            success: (that._fGetClaimHisTSuccess),
                            error: (that._fBackEndInvocationError)
                        });

                    } else {
                        //Pernr case
                        var aFilters = [];
                        aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                        var oBackEndModel = this.getOwnerComponent().getModel("EyecheckupoData");
                        sap.ui.core.BusyIndicator.show();
                        
                        //Claim History Table - Read call
                        oBackEndModel.read("/HEADERSet()", {
                            filters: aFilters,
                            success: (that._fGetClaimHisTSuccess),
                            error: (that._fBackEndInvocationError)
                        });


                    }
                }
            }

        });
    });
