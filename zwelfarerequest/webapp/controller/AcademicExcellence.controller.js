sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "zwelfarerequest/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/DateFormat",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "zwelfarerequest/model/formatter",
    'sap/m/Dialog',
    'sap/m/Button',
    'sap/m/ButtonType',
    'sap/m/Text'
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, DateFormat, MessageBox, MessageToast, UploadCollectionParameter, formatter, Dialog, Button, ButtonType, Text) {
        "use strict";
        var that, AcademicExcellenceCreateLocalMDL, oAcadYear, oInItSetModel, AcademicExcellenceHistoryModel, sPernr, sOthersPerrn, sReqid, oServiceModel, excelContent = [], sSelReqID = "", sSelPernr = "";
        return BaseController.extend("zwelfarerequest.controller.AcademicExcellence", {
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
                                    visible: "{AcademicExcellenceCreateLocalMDL>/SubmitVisible}",
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Reject",
                                    visible: "{AcademicExcellenceCreateLocalMDL>/SubmitVisible}",
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute("academic").attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },

            _onObjectMatched: function () {
                that = this;

                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel("AcademicExcellenceoData");

                //Local Model
                AcademicExcellenceCreateLocalMDL = new JSONModel();
                this.getView().setModel(AcademicExcellenceCreateLocalMDL, "AcademicExcellenceCreateLocalMDL");
                AcademicExcellenceCreateLocalMDL.setSizeLimit("10000");

                //Claim History
                var sEmptyUC = [];
                AcademicExcellenceHistoryModel = new JSONModel([]);
                AcademicExcellenceHistoryModel.setData(sEmptyUC);
                this.getView().setModel(AcademicExcellenceHistoryModel, "AcademicExcellenceHistoryModel");

                oInItSetModel = new JSONModel();
                this.getView().setModel(oInItSetModel, "oInItSetModel");
                oInItSetModel.setSizeLimit("10000");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "25265";
                // sPernr = "23651";
                // sPernr = "30496";
                // sPernr = "32990";
                // sPernr = "82990";

                sOthersPerrn = "";

                var oBackEndModel = this.getOwnerComponent().getModel("AcademicExcellenceoData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Reqid='" + sOthersPerrn + "',Pernr='" + sPernr + "',Otherpernr='" + sOthersPerrn + "')", {
                    urlParameters: {
                        "$expand": "Wardname"
                    },
                    success: (this._fGetHeaderSuccess),
                    error: (this._fBackEndInvocationError)
                });

            },

            _fGetHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AcademicExcellenceCreateLocalMDL").setData(oData);

                //setting Eligible and Percentage as initial while loading
                that.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/EligibleAmt", '');
                that.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/Percentage", '');

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/Pernr");
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/Pernr", HeaderPF);

                //Ward List
                oInItSetModel.setProperty("/WardNameList", oData.Wardname.results);

                //Acad Year
                var date = new Date(),
                    currentYear = date.getFullYear(),
                    nextYear = currentYear + 1,
                    preYear = currentYear - 1,
                    defaultSelYear = preYear + "-" + currentYear;
                oAcadYear = new sap.ui.model.json.JSONModel({
                    Years: [{ Years: preYear + "-" + currentYear }, { Years: currentYear + "-" + nextYear }],
                });
                that.getView().setModel(oAcadYear, "oAcadYear");
                oAcadYear.setDefaultBindingMode("TwoWay");

                //default selected Acad year
                that.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/AcademicYear", defaultSelYear);

                //Passing Date - minDate & maxDate
                that.onoAcadYearChange();

            },

            //Academic Year Selection
            onoAcadYearChange: function () {
                var selAcadYear = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/AcademicYear");

                //Passing Date - minDate & maxDate
                this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/DateOfPassing", "");
                var date = new Date(),
                    currentYear = date.getFullYear(),
                    nextYear = currentYear + 1,
                    preYear = currentYear - 1;

                if (preYear == selAcadYear.split('-')[0] && currentYear == selAcadYear.split('-')[1]) {
                    //Fee Date
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/MinFeeDate", new Date(date.getFullYear() - 1, '03', '01'));
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/MaxFeeDate", new Date(date.getFullYear(), '02', '31'));
                    this.byId("idPassingDate").setInitialFocusedDateValue(new Date(date.getFullYear() - 1, '03', '01'));
                } else if (currentYear == selAcadYear.split('-')[0] && nextYear == selAcadYear.split('-')[1]) {
                    //Fee Date
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/MinFeeDate", new Date(date.getFullYear(), '03', '01'));
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/MaxFeeDate", new Date());
                    this.byId("idPassingDate").setInitialFocusedDateValue(new Date());
                }

            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/SubmitEnable", true);
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }

                if (sMsg == "You are not eligible as the percentage scored is not as per the eligibility") {
                    that.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/EligibleAmt", '');
                }

                sap.m.MessageBox.error(sMsg);
            },

            //Ward Name
            onWardNameListChange: function (oEvent) {
                var selText = oEvent.getParameters().selectedItem.getText();
                this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/WardName", selText.split(' - ')[1]);

                if (this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/WardNo")) {
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/WardNoVs", "None");
                } else {
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/WardNoVs", "Error");
                }

            },

            //Course Exam
            onActionCourseExam: function () {
                var sSelCourse = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/CourseExam"),
                    sSelCourseKey = sSelCourse.split(' - ')[0],
                    sSelCourseText = sSelCourse.split(' - ')[1];

                //clear Fields
                this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/NameOfStream", "");
                this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/NameOfStream_Text", "");
                this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/Percentage", "");
                this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/EligibleAmt", "");
                this.getView().byId("idMarks").setVisible(true);
                this.getView().byId("idPassMarks").setVisible(false);
                this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/PassMarks", "");

                //set Percentage as '0.00' in case of '05' and '07'
                if (sSelCourse.includes("05") || sSelCourse.includes("07")) {
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/Percentage", "0.00");
                    this.getView().byId("idMarks").setVisible(false);
                    this.getView().byId("idPassMarks").setVisible(true);
                }

                var oBackEndModel = this.getOwnerComponent().getModel("AcademicExcellenceoData");
                // sap.ui.core.BusyIndicator.show();

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("CourseExam", sap.ui.model.FilterOperator.EQ, sSelCourseKey));

                oBackEndModel.read("/CourseSet()", {
                    filters: aFilters,
                    success: (this._fGetStreamListSuccess),
                    error: (this._fBackEndInvocationError)
                });

            },

            _fGetStreamListSuccess: function (oData) {
                oInItSetModel.setProperty("/StreamList", oData.results);
                that.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/NameOfStream", "");
            },

            //Stream Selection
            onStreamListChange: function (oEvt) {
                var sNameOfStreamText = oEvt.getParameters().selectedItem.getText(),
                    sSelectedCourse = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/CourseExam");
                this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/NameOfStream_Text", sNameOfStreamText);

                //clear Fields
                this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/Percentage", "");
                this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/EligibleAmt", "");

                //set Percentage as '0.00' in case of '05' and '07'
                if (sSelectedCourse.includes("05") || sSelectedCourse.includes("07")) {
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/Percentage", "0.00");
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/PassMarks", "Pass");
                }

                //In case of Course Exam as '06'
                if (sSelectedCourse.includes("06")) {
                    if (sNameOfStreamText == "CA/CS/FCA/ICWA") {
                        this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/Percentage", "0.00");
                        this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/PassMarks", "Pass");
                        this.getView().byId("idMarks").setVisible(false);
                        this.getView().byId("idPassMarks").setVisible(true);
                    } else {
                        this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/Percentage", "");
                        this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/PassMarks", "");
                        this.getView().byId("idMarks").setVisible(true);
                        this.getView().byId("idPassMarks").setVisible(false);
                    }
                }

                this._getEligibility();
            },

            //Percentage change
            onActionMarks: function (oEvt) {
                var regex = /^[+-]?([0-9]+\.?[0-9]*|\.[0-9]+)$/,
                    sVal = oEvt.getSource(),
                    valFlag = true,
                    sPer = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/Percentage");
                if (regex.test(sPer) && Number(sPer) <= 100) {
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/PercentageVs", "None");
                } else {
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/PercentageVs", "Error");
                    valFlag = false;
                    sap.m.MessageBox.warning("Invalid Entry for Percentage", {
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

                //clear Fields
                this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/EligibleAmt", "");

                if (valFlag) {
                    this._getEligibility();
                }

            },

            //Eligibility
            _getEligibility: function () {
                var sSelCourse = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/CourseExam"),
                    sSelCourseKey = sSelCourse.split(' - ')[0],
                    sSelCourseText = sSelCourse.split(' - ')[1],
                    sSelStream = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/NameOfStream"),
                    sPercentage = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/Percentage");

                if (sSelCourseKey && sSelStream && sPercentage) {

                    // sPercentage = Number(sPercentage.trim());
                    sPercentage = sPercentage + "m";
                    var oBackEndModel = this.getOwnerComponent().getModel("AcademicExcellenceoData");
                    // sap.ui.core.BusyIndicator.show();

                    var oPfNo = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/Pernr");

                    oBackEndModel.read("/EligAmtSet(Pernr='" + oPfNo + "',CourseExam='" + sSelCourseKey + "',NameOfStream='" + sSelStream + "',Key='" + sSelStream + "',Percentage=" + sPercentage + ")", {
                        success: (this._fGetEligibilitySuccess),
                        error: (this._fBackEndInvocationError)
                    });

                }

            },

            _fGetEligibilitySuccess: function (oData) {
                that.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/EligibleAmt", oData.EligibleAmt);
            },

            //upload Collection
            onChange: function (oEvent) {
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
                        this.slug = sOthersPerrn + "|" + oModelData.Attachments[k].FileContent.name + "|" + sReqid;
                    } else {
                        this.slug = sPernr + "|" + oModelData.Attachments[k].FileContent.name + "|" + sReqid;
                    }

                    var e = {
                        "x-csrf-token": this.token,
                        slug: this.slug
                    };
                    sap.ui.core.BusyIndicator.show(0);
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
                            MessageToast.show(a.documentElement.textContent);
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
                oEvent.getSource().removeAllItems(); // not allowing multiple file upload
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

                    if (ftype === "image/jpeg") {
                        ftype1 = ".JPG";
                    } else if (ftype === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
                        ftype1 = ".xlsx";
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
                            Fname: fname.toString(),
                            Ftype: ftype1.toString(),
                            Fdata: base64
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

            //validate create Request form
            onCreateReqValidate: function () {
                var ValidateFlag = false;

                //Date of Passing
                if (this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/DateOfPassing")) {
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/PassdateVs", "None");
                } else {
                    ValidateFlag = true;
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/PassdateVs", "Error");
                }

                //Ward Name
                if (this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/WardNo")) {
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/WardNoVs", "None");
                } else {
                    ValidateFlag = true;
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/WardNoVs", "Error");
                }

                //Course Name
                if (this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/CourseExam")) {
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/CourseVs", "None");
                } else {
                    ValidateFlag = true;
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/CourseVs", "Error");
                }

                //Stream Name
                if (this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/NameOfStream")) {
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/StreamVs", "None");
                } else {
                    ValidateFlag = true;
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/StreamVs", "Error");
                }

                //Percentage
                var Per = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/Percentage"),
                    oCoursename = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/CourseExam"),
                    oNameOfStreamText = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/NameOfStream_Text");
                if ((oCoursename.includes("01")) || (oCoursename.includes("02")) || (oCoursename.includes("03")) || (oCoursename.includes("04") || oCoursename.includes("06"))) {
                    if (!(oNameOfStreamText == "CA/CS/FCA/ICWA")) {
                        if (Per && Number(Per) > 0) {
                            this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/PercentageVs", "None");
                        } else {
                            ValidateFlag = true;
                            this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/PercentageVs", "Error");
                        }
                    }
                }

                //Eligible Amount
                var ElgAmt = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/EligibleAmt");
                if (!(ElgAmt && Number(ElgAmt) > 0)) {
                    var msg = "Please maintain Eligible Amount to submit the request";
                    MessageBox.warning(msg, {
                        title: "Information"
                    });
                    ValidateFlag = true;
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

                this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/ValidateFlag", ValidateFlag);

            },

            //Submit Button
            onPressSubmit: function () {
                that.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/SubmitEnable", false);
                var oACADHeadData = {};

                //Req ID
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);

                if (sOthersPerrn !== "") { //otherPernr
                    sReqid = "ACAD" + oDatTime + sOthersPerrn;
                } else { //pernr
                    sReqid = "ACAD" + oDatTime + sPernr;
                }

                //Header Data
                oACADHeadData.Reqid = sReqid;
                oACADHeadData.Pernr = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/Pernr");
                // oACADHeadData.Otherpernr = sOthersPerrn;
                oACADHeadData.Otherpernr = "";
                oACADHeadData.Name = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/Name");
                oACADHeadData.AccountNo = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/AccountNo");
                oACADHeadData.CadreName = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/CadreName");
                oACADHeadData.ZoneName = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/ZoneName");
                oACADHeadData.BranchName = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/BranchName");
                oACADHeadData.ZpositionTxt = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/ZpositionTxt");
                oACADHeadData.ClaimDate = new Date();
                oACADHeadData.AcademicYear = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/AcademicYear");
                oACADHeadData.DateOfPassing = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/DateOfPassing");
                oACADHeadData.WardName = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/WardName");
                oACADHeadData.WardNo = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/WardNo");
                oACADHeadData.CourseExam = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/CourseExam");
                oACADHeadData.NameOfStream = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/NameOfStream_Text");
                oACADHeadData.Percentage = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/Percentage");
                oACADHeadData.EligibleAmt = this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/EligibleAmt");

                // validate Create Request form
                this.onCreateReqValidate();
                if (this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/ValidateFlag")) {
                    that.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/SubmitEnable", true);
                    return;
                }

                //Attachments
                // var oUploadCollection = this.getView().byId("UploadCollection"),
                //     AttLength = oUploadCollection.getItems().length;
                // if (AttLength > 0) {
                //     var oModel = this.getView().getModel("ProjectData");
                //     var oModelData = oModel.getData();
                //     var aFinalAttachArray = [];
                //     var aAttachObj = {
                //         Pernr: this.getView().getModel("AcademicExcellenceCreateLocalMDL").getProperty("/Pernr"),
                //         Reqid: sReqid,
                //         FileName: oModelData.Attachments[0].Fname,
                //         Value: oModelData.Attachments[0].Fdata,
                //         MimeType: oModelData.Attachments[0].Ftype
                //     };
                //     aFinalAttachArray.push(aAttachObj);

                //     oACADHeadData.Attachment = aFinalAttachArray;               
                // }

                var oBackEndModel = this.getOwnerComponent().getModel("AcademicExcellenceoData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/HeaderSet", oACADHeadData, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });

            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/SubmitEnable", true);

                if (response.statusCode == "201") {
                    that.onStartUpload(); //upload Attachment 

                    sap.m.MessageBox.success("Request: " + sReqid + " submitted and sent for approval", {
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

            //cancel button
            onPressCancel: function () {
                that.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/DateOfPassing", "");
                that.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/WardName", "");
                that.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/WardNo", "");
                that.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/CourseExam", "");
                that.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/NameOfStream", "");
                that.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/Percentage", "");
                that.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/PassMarks", "");
                that.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/EligibleAmt", "");

                var oUploadCollection = that.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();
                var oModel = that.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                oModelData.Attachments = [];


                that.resetPageData(); //to refresh the list of Ward List upon submission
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
                sReqid = "";

                var oBackEndModel = this.getOwnerComponent().getModel("AcademicExcellenceoData");
                sap.ui.core.BusyIndicator.show();

                if (sOthersPerrn !== "") {
                    //OtherPerrn case

                    oBackEndModel.read("/HeaderSet(Reqid='" + sReqid + "',Pernr='" + sPernr + "',Otherpernr='" + sOthersPerrn + "')", {
                        urlParameters: {
                            "$expand": "Wardname"
                        },
                        success: (this._fGetHeaderSuccess),
                        error: (this._fBackEndInvocationError)
                    });

                } else {
                    //Pernr case

                    oBackEndModel.read("/HeaderSet(Reqid='" + sReqid + "',Pernr='" + sPernr + "',Otherpernr='" + sOthersPerrn + "')", {
                        urlParameters: {
                            "$expand": "Wardname"
                        },
                        success: (this._fGetHeaderSuccess),
                        error: (this._fBackEndInvocationError)
                    });

                }

            },

            //Switch sections
            onChangeSection: function (oEvent) {
                //hide Cancel History Button
                this.getView().byId("idHistoryBtnCancel").setVisible(false);
                that.getView().byId("idClaimHistoryTable").removeSelections();

                var oTitle = oEvent.getParameters().section._sInternalTitle;
                if (oTitle == "Create Request" || oTitle == "CREATE REQUEST") {
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/SubmitVisible", true);
                }

                if (oTitle == "Claim History" || oTitle == "CLAIM HISTORY") {
                    this.getView().getModel("AcademicExcellenceCreateLocalMDL").setProperty("/SubmitVisible", false);
                    var tmp = "";

                    var oBackEndModel = this.getOwnerComponent().getModel("AcademicExcellenceoData");
                    sap.ui.core.BusyIndicator.show();

                    oBackEndModel.read("/HeaderSet(Reqid='" + tmp + "',Pernr='" + sPernr + "',Otherpernr='" + sOthersPerrn + "')", {
                        urlParameters: {
                            "$expand": "ClaimHistory"
                        },
                        success: (that._fGetClaimHisTSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                }

            },

            //Claim History
            _fGetClaimHisTSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AcademicExcellenceHistoryModel").setData(oData.ClaimHistory.results);
                that.getView().getModel("AcademicExcellenceHistoryModel").updateBindings();
            },

            //History - Selection of item from History Table
            onPressItem: function (oEvent) {
                var sSelItem = oEvent.getParameters("selectedItem").listItem.getBindingContext("AcademicExcellenceHistoryModel").getObject();
                sSelReqID = sSelItem.Reqid;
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
                            var oACADHistData = {};
                            oACADHistData.Reqid = sSelReqID;

                            //Payload for Cancel
                            var oTemp_JSON = new JSONModel({
                                "Reqid": sSelReqID,
                                "Pernr": sSelPernr
                            });

                            var oBackEndModel = that.getOwnerComponent().getModel("AcademicExcellenceoData");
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

                var oBackEndModel = that.getOwnerComponent().getModel("AcademicExcellenceoData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Reqid='" + t + "',Pernr='" + sPernr + "',Otherpernr='" + sOthersPerrn + "')", {
                    urlParameters: {
                        "$expand": "ClaimHistory"
                    },
                    success: (that._fGetClaimHisTSuccess),
                    error: (that._fBackEndInvocationError)
                });
            }

        });
    });