sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "zwelfarerequest/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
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
    'sap/m/ButtonType',
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, MessageBox, Dialog, Label, Text, Input, Button, MobileLibrary, UploadCollectionParameter, Uploader, Filter, FilterOperator, formatter, ButtonType) {
        "use strict";
        var that, AnnualmedicalcheckupLocalMDL, oDataModel, sReqId, oBillsModel, sPernr, sMsg, sOthersPerrn, excelContent = [], oServiceModel, oDependentListModel, AnnualmedicalcheckupHistoryMDL, oAcadYear, sSelReqID = "", sSelPernr = "";
        return BaseController.extend("zwelfarerequest.controller.Annualmedicalcheckup", {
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
                                    visible: "{AnnualmedicalcheckupLocalMDL>/SubmitVisible}",
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Reject",
                                    visible: "{AnnualmedicalcheckupLocalMDL>/SubmitVisible}",
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute("annualmedicalcheckup").attachPatternMatched(this._onObjectMatched, this);
            },
            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },

            _onObjectMatched: function () {
                that = this;

                ["idClaimtype"].forEach(function (item, index) {
                    that.getView().byId(item).attachBrowserEvent("keydown", function (e) {
                        if (e.keyCode !== 13) {
                            e.preventDefault();
                        }
                    });
                });

                that.getView().byId("idSubmit").setEnabled(false);

                //Local Model
                AnnualmedicalcheckupLocalMDL = new JSONModel();
                this.getView().setModel(AnnualmedicalcheckupLocalMDL, "AnnualmedicalcheckupLocalMDL");
                AnnualmedicalcheckupLocalMDL.setSizeLimit("10000");

                //Acad Year
                var date = new Date(),
                    currentYear = date.getFullYear(),
                    preYear = currentYear - 1,
                    Month = date.getMonth();

                if (Month == "0" || Month == "1" || Month == "2") {
                    oAcadYear = new sap.ui.model.json.JSONModel({
                        Years: [{ Years: currentYear }, { Years: preYear }],
                    });
                    this.getView().setModel(oAcadYear, "oAcadYear");
                    oAcadYear.setDefaultBindingMode("TwoWay");
                } else {
                    oAcadYear = new sap.ui.model.json.JSONModel({
                        Years: [{ Years: currentYear }],
                    });
                    this.getView().setModel(oAcadYear, "oAcadYear");
                    oAcadYear.setDefaultBindingMode("TwoWay");
                }

                //setting initially current Year at the time of loading
                // this.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/maxdate", new Date());
                // this.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/mindate", new Date(currentYear, '0', '01'));

                // this.getView().byId("idBillDate").setMaxDate(new Date());
                // this.getView().byId("idBillDate").setMinDate(new Date(currentYear, '0', '01'));
                // this.byId("idBillDate").setInitialFocusedDateValue(new Date());


                //Setting�Date�Range
                // var date = new Date();�//new�Date('2022',�'1',�'27')

                // this.getView().byId("idClaimDate").setMinDate(new Date(new Date().getFullYear() - 1, '12', '01'));
                // this.getView().byId("idBillDate").setMinDate(new Date(new Date().getFullYear() - 1, '12', '01'));

                // this.getView().byId("idClaimDate").setMaxDate(new Date(new Date().getFullYear() + 1, '12', '31'));


                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel("AnnualmedicalcheckupOData");

                //Claim History
                var sEmptyUC = [];
                AnnualmedicalcheckupHistoryMDL = new JSONModel([]);
                AnnualmedicalcheckupHistoryMDL.setData(sEmptyUC);
                this.getView().setModel(AnnualmedicalcheckupHistoryMDL, "AnnualmedicalcheckupHistoryMDL");

                oDependentListModel = new JSONModel();
                this.getView().setModel(oDependentListModel, "oDependentListModel");
                oDependentListModel.setSizeLimit("10000");


                oBillsModel = new JSONModel([]);
                oBillsModel.setData([{
                    "ZclaimanantType": "",
                    "Amount": "",
                    "BillDate": "",
                    "Remark": ""
                }]);

                this.getView().setModel(oBillsModel, "oBillsModel");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                //  sPernr = "10331";
                //  sPernr = "23713";
                //  sPernr = "30818";
                //  sPernr = "33336";
                //  sPernr = "16893";
                //  sPernr = "25646";
                //  sPernr = "20529";
                //  sPernr = "33343";
                //  sPernr = "32990";
                //  sPernr = "36797";
                // sPernr = "15440";

                sOthersPerrn = "";

                var oBackEndModel = this.getOwnerComponent().getModel("AnnualmedicalcheckupOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(ReqId='',PfNumber='" + sPernr + "',Otherpernr='" + sOthersPerrn + "',Year='" + sOthersPerrn + "')", {
                    urlParameters: {
                        "$expand": "Attachment,ClaimHistory"
                    },
                    success: (this._fGetHeaderSuccess),
                    error: (this._fBackEndInvocationError)
                });
            },

            // _fGetHeaderSuccess: function (oData) {
            //     sap.ui.core.BusyIndicator.hide();

            //     if (oData.Error == "") {
            //         // that.getView().byId("idAnnualmedicalcheckupClaimDate").setEnabled(true);
            //         that.getView().byId("idSubmit").setEnabled(true);
            //         that.getView().byId("idCancel").setEnabled(true);

            //     } else {

            //         // that.getView().byId("idClaimDate").setEnabled(false);
            //         that.getView().byId("idSubmit").setEnabled(false);
            //         that.getView().byId("idCancel").setEnabled(false);
            //         sap.m.MessageBox.error(oData.Error);
            //         // sap.m.MessageBox.error(oData.Error); 
            //     }

            //     if (oData.lv_flag == "X") {
            //         var sMessage = "You are not Eligible for Medical Claim";
            //         var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
            //         sap.m.MessageBox.information(sMessage, {
            //             styleClass: bCompact ? "sapUiSizeCompact" : "",
            //         });
            //         that.getView().byId("idSubmit").setEnabled(false);
            //         that.getView().byId("idCancel").setEnabled(false);
            //     }

            //     that.getView().getModel("AnnualmedicalcheckupLocalMDL").setData(oData);

            //     that.getView().getModel("AnnualmedicalcheckupHistoryMDL").setData(oData.ClaimHistory);

            //     that.getView().getModel("AnnualmedicalcheckupHistoryMDL").updateBindings();

            //     var claimdate = that.getView().getModel("AnnualmedicalcheckupLocalMDL").getProperty("/ClaimDate");
            //     var claimMonth = claimdate.getMonth();
            //     var claimYear = claimdate.getFullYear();

            //     // if(claimMonth !== "0" || claimMonth !== "1" || claimMonth !== "2")
            //     // {
            //     //     that.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/Year","Previous Year");
            //     //     that.getView().byId("idCal").setEnabled(false);
            //     // }

            //     // this.getView().byId("idCal").setEnabled(false);                                 
            //     //Setting Max Date Range 
            //     // var date = new Date();
            //     // that.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/maxdate", new Date());

            //     //setting initially current Year at the time of loading
            //     var date = new Date(),
            //         currentYear = date.getFullYear();
            //     that.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/maxdate", new Date());
            //     that.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/mindate", new Date(currentYear, '0', '01'));

            //     // if (oData.Age < 35) {
            //     //     var sMessage = "Please Upload the Doctor's Prescription";
            //     //     var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
            //     //     sap.m.MessageBox.information(sMessage, {
            //     //         styleClass: bCompact ? "sapUiSizeCompact" : "",
            //     //     });
            //     //     that.getView().byId("idMessageuploadDP").setVisible(true);
            //     //     that.getView().byId("idMessageupload").setVisible(false);
            //     // }

            // },

            // Added on 07.02.2026 (Adii)

            _fGetHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                if (oData.Error == "") {
                } else {
                    sap.m.MessageBox.error(oData.Error);
                }

                if (oData.lv_flag == "X") {
                    var sMessage = "You are not Eligible for Medical Claim";
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.information(sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                }

                that.getView().getModel("AnnualmedicalcheckupLocalMDL").setData(oData);
                that.getView().getModel("AnnualmedicalcheckupHistoryMDL").setData(oData.ClaimHistory);
                that.getView().getModel("AnnualmedicalcheckupHistoryMDL").updateBindings();

                var claimdate = that.getView().getModel("AnnualmedicalcheckupLocalMDL").getProperty("/ClaimDate");
                if (claimdate instanceof Date && !isNaN(claimdate)) {
                    var claimMonth = claimdate.getMonth();
                    var claimYear = claimdate.getFullYear();
                }

                var date = new Date(),
                    currentYear = date.getFullYear();
                that.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/maxdate", new Date());
                that.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/mindate", new Date(currentYear, '0', '01'));
                var bEligible = !(oData && ((oData.Error && oData.Error.trim() !== "") || oData.lv_flag === "X"));
                that.getView().byId("idSubmit").setEnabled(bEligible);
                that.getView().byId("idCancel").setEnabled(bEligible);
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                that.getView().byId("idSubmit").setEnabled(false);
                that.getView().byId("idCancel").setEnabled(false);

                sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            //Acad Year change
            // onoAcadYearChange: function () {
            //     var sYearSel = this.getView().getModel("AnnualmedicalcheckupLocalMDL").getProperty("/Year");

            //     var sdate = new Date(),
            //         Year = sdate.getFullYear();
            //     if (Year == sYearSel) {
            //         // this.getView().byId("idBillDate").setMaxDate(new Date());
            //         // this.getView().byId("idBillDate").setMinDate(new Date(Year, '0', '01'));
            //         // this.byId("idBillDate").setInitialFocusedDateValue(new Date());

            //         this.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/maxdate", new Date());
            //         this.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/mindate", new Date(Year, '0', '01'));
            //         this.byId("idBillDate").setInitialFocusedDateValue(new Date());
            //     } else {
            //         // this.getView().byId("idBillDate").setMaxDate(new Date(Year - 1, '11', '31'));
            //         // this.getView().byId("idBillDate").setMinDate(new Date(Year - 1, '0', '01'));
            //         // this.byId("idBillDate").setInitialFocusedDateValue(new Date(Year - 1, '0', '01'));

            //         this.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/maxdate", new Date(Year - 1, '11', '31'));
            //         this.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/mindate", new Date(Year - 1, '0', '01'));
            //         this.byId("idBillDate").setInitialFocusedDateValue(new Date(Year - 1, '0', '01'));
            //     }

            //     //Backend Read call to update Amount upon change of Session
            //     var oBackEndModel = this.getOwnerComponent().getModel("AnnualmedicalcheckupOData");
            //     sap.ui.core.BusyIndicator.show();

            //     oBackEndModel.read("/HeaderSet(ReqId='',PfNumber='" + sPernr + "',Otherpernr='" + sOthersPerrn + "',Year='" + sYearSel + "')", {
            //         urlParameters: {
            //             "$expand": "Attachment,ClaimHistory"
            //         },
            //         success: (this._fGetHeaderSuccess_YearSelCase),
            //         error: (this._fBackEndInvocationError)
            //     });



            onYearLiveChange: function (oEvent) {
                // ensure only digits and max 4
                var s = oEvent.getParameter("value") || "";
                s = s.replace(/\D/g, "").slice(0, 4);
                oEvent.getSource().setValue(s);
            },

            onoAcadYearChange: function (oEvent) {
                var oLocal = this.getView().getModel("AnnualmedicalcheckupLocalMDL");
                var sYear = (oLocal.getProperty("/Year") || "").trim();
                if (!/^\d{4}$/.test(sYear)) {
                    sap.m.MessageBox.error("Please enter a valid 4-digit year.");
                    return;
                }
                var y = parseInt(sYear, 10);
                oLocal.setProperty("/mindate", new Date(y, 0, 1));
                oLocal.setProperty("/maxdate", new Date(y, 11, 31));
                this.byId("idBillDate").setInitialFocusedDateValue(new Date(y, 0, 1));
                var oBackEndModel = this.getOwnerComponent().getModel("AnnualmedicalcheckupOData");
                sap.ui.core.BusyIndicator.show();
                oBackEndModel.read(
                    "/HeaderSet(ReqId='',PfNumber='" + sPernr + "',Otherpernr='" + sOthersPerrn + "',Year='" + y + "')",
                    {
                        urlParameters: { "$expand": "Attachment,ClaimHistory" },
                        success: this._fGetHeaderSuccess_YearSelCase.bind(this),
                        error: this._fBackEndInvocationError.bind(this)
                    }
                );


            },

            //success call - upon Year selection
            // _fGetHeaderSuccess_YearSelCase: function (oData) {
            //     sap.ui.core.BusyIndicator.hide();

            //     if (oData.Error == "") {
            //         // that.getView().byId("idAnnualmedicalcheckupClaimDate").setEnabled(true);
            //         that.getView().byId("idSubmit").setEnabled(true);
            //         that.getView().byId("idCancel").setEnabled(true);

            //     } else {

            //         // that.getView().byId("idClaimDate").setEnabled(false);
            //         that.getView().byId("idSubmit").setEnabled(false);
            //         that.getView().byId("idCancel").setEnabled(false);
            //         sap.m.MessageBox.error(oData.Error);
            //         // sap.m.MessageBox.error(oData.Error); 

            //     }

            //     that.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/BalAmount", oData.BalAmount);
            //     that.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/Eligibilty", oData.Eligibilty);
            // },

            //  Added on 07.02.2026 (Adii)

            _fGetHeaderSuccess_YearSelCase: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                if (oData.Error == "") {
                } else {
                    sap.m.MessageBox.error(oData.Error);
                }
                that.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/BalAmount", oData.BalAmount);
                that.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/Eligibilty", oData.Eligibilty);
                var bEligible = !(oData && ((oData.Error && oData.Error.trim() !== "") || oData.lv_flag === "X"));
                that.getView().byId("idSubmit").setEnabled(bEligible);
                that.getView().byId("idCancel").setEnabled(bEligible);
            },


            onChangeDependent: function (oEvent) {
                if (oEvent.getSource().getValue()) {
                    oEvent.getSource().setValueState("None");
                }
            },

            onAddItem: function (oEvent) {
                var Model = this.getView().getModel("oBillsModel").getData();
                Model.push({
                    "ZclaimanantType": "",
                    "Amount": "",
                    "BillDate": "",
                    "Remark": ""
                });
                this.getView().getModel("oBillsModel").setData(Model);
            },

            onDeleteItem: function (oEvent) {
                var selectedItem = this.getView().byId("idAnnualmedicalcheckupTable").getSelectedItem().getBindingContext("oBillsModel").getPath().split("/")[1];
                var oModel = this.getView().getModel("oBillsModel");
                var oData = oModel.getData();
                oData.splice(selectedItem, 1);
                this.getView().getModel("oBillsModel").setData(oData);
            },



            validateRequest: function () {
                var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                var items = this.getView().byId("idAnnualmedicalcheckupTable").getItems();
                if (items.length > 0) {

                    for (var i = 0; i < items.length; i++) {
                        var obj = items[i].getBindingContext("oBillsModel").getObject();
                        if (!obj.ZclaimanantType) {
                            items[i].getCells()[0].setValueState("Error")
                            var sMessage = oResourceBundle.getText("dependantError");
                            sap.m.MessageBox.error(
                                sMessage, {
                                styleClass: bCompact ? "sapUiSizeCompact" : ""
                            });
                            return false;
                        }
                    }
                }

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
                    var fname = file.name;
                    var ftype = file.type;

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
                            Ftype: ftype.toString(),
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
                    this.slug = sPernr + "|" + oModelData.Attachments[k].FileContent.name + "|" + sReqId;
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
                            sap.ui.core.BusyIndicator.hide();
                            oModelData.Attachments = [];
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
                }.bind(this), 8000);
            },

            //AMC new deduction - file length exceeds
            onFilenameLengthExceed: function () {
                MessageToast.show("Maximum characters of length 50 is allowed for file name");
            },

            onFileDeleted: function (oEvent) {
                MessageToast.show("Event fileDeleted triggered");
            },


            //validate create Request form
            onCreateReqValidate: function () {
                var ValidateFlag = false;

                //Attachment Required
                var oUploadCollection = this.getView().byId("UploadCollection"),
                    AttLength = oUploadCollection.getItems().length;
                if (AttLength == 0) {
                    ValidateFlag = true;
                    var msg = "Attachment is mandatory";
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                        .length;
                    sap.m.MessageBox.error(msg, {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                }
                this.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/ValidateFlag", ValidateFlag);
            },

            resetPageData: function () {
                sReqId = "";

                var oBackEndModel = this.getOwnerComponent().getModel("AnnualmedicalcheckupOData");
                sap.ui.core.BusyIndicator.show();

                if (sOthersPerrn !== "") {
                    //OtherPerrn case

                    oBackEndModel.read("/HeaderSet(ReqId='',PfNumber='" + sPernr + "',Otherpernr='" + sOthersPerrn + "',Year='" + sReqId + "')", {
                        urlParameters: {
                            "$expand": "Attachment,ClaimHistory"
                        },
                        success: (this._fGetHeaderSuccess),
                        error: (this._fBackEndInvocationError)
                    });

                } else {
                    //Pernr case

                    oBackEndModel.read("/HeaderSet(ReqId='',PfNumber='" + sPernr + "',Otherpernr='" + sOthersPerrn + "',Year='" + sReqId + "')", {
                        urlParameters: {
                            "$expand": "Attachment,ClaimHistory"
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
                // this.getView().byId("idHistoryBtnCancel").setVisible(false);
                that.getView().byId("idClaimHistoryTable").removeSelections();

                var oTitle = oEvent.mParameters.section.mProperties.title;
                if (oTitle == "Create Request" || oTitle == "CREATE REQUEST") {
                    this.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/SubmitVisible", true);
                    that.resetPageData();
                }

                if (oTitle == "Claim History" || oTitle == "CLAIM HISTORY") {
                    this.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/SubmitVisible", false);

                    var tmp = "";

                    var oBackEndModel = this.getOwnerComponent().getModel("AnnualmedicalcheckupOData");
                    sap.ui.core.BusyIndicator.show();

                    oBackEndModel.read("/HeaderSet(ReqId='" + tmp + "',PfNumber='" + sPernr + "',Otherpernr='" + sOthersPerrn + "',Year='')", {
                        urlParameters: {
                            "$expand": "ClaimHistory"
                        },
                        success: (that._fGetClaimHisTSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },


            //AMC new deduction - file length exceeds
            onFilenameLengthExceed: function () {
                MessageToast.show("Maximum characters of length 50 is allowed for file name");
            },

            //Submit Button
            onPressSubmit: function () {
                that.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/SubmitEnable", false);
                var oAMCData = {};

                for (let i = 0; i < oBillsModel.oData.length; i++) {
                    var billRow = oBillsModel.oData[i];

                    if (billRow.ZclaimanantType == '' ||
                        billRow.Amount == '' ||
                        billRow.BillDate == '') {
                        var sMessage = "Please enter mandatory fields.";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        return;
                    }
                }

                //Req ID
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);

                if (sOthersPerrn !== "") { //otherPernr
                    sReqId = "AMC" + oDatTime + sOthersPerrn;
                    oAMCData.PfNumber = sOthersPerrn;
                } else { //pernr
                    sReqId = "AMC" + oDatTime + sPernr;
                    oAMCData.PfNumber = sPernr;
                }

                //Header Data
                oAMCData.ReqId = sReqId;
                // oAMCData.PfNumber = sPernr;
                // oAMCData.Otherpernr = sOthersPerrn;
                oAMCData.Age = this.getView().getModel("AnnualmedicalcheckupLocalMDL").getProperty("/Age");
                oAMCData.Name = this.getView().getModel("AnnualmedicalcheckupLocalMDL").getProperty("/Name");
                oAMCData.AccountNo = this.getView().getModel("AnnualmedicalcheckupLocalMDL").getProperty("/AccountNo");
                oAMCData.CadreName = this.getView().getModel("AnnualmedicalcheckupLocalMDL").getProperty("/CadreName");
                oAMCData.ZoneName = this.getView().getModel("AnnualmedicalcheckupLocalMDL").getProperty("/ZoneName");
                oAMCData.BranchName = this.getView().getModel("AnnualmedicalcheckupLocalMDL").getProperty("/BranchName");
                oAMCData.ClaimDate = new Date();
                oAMCData.BalAmount = this.getView().getModel("AnnualmedicalcheckupLocalMDL").getProperty("/BalAmount");
                oAMCData.Eligibilty = this.getView().getModel("AnnualmedicalcheckupLocalMDL").getProperty("/Eligibilty");
                // oAMCData.Year = this.getView().byId("idAcadYear").getSelectedKey();
                var sYear = (this.getView().getModel("AnnualmedicalcheckupLocalMDL").getProperty("/Year") || "").trim();
                if (!/^\d{4}$/.test(sYear)) {
                    MessageBox.error("Please enter a valid 4-digit year.");
                }

                oAMCData.Bills = this.getView().getModel("oBillsModel").getData();

                // validate Create Request form
                this.onCreateReqValidate();

                if (this.getView().getModel("AnnualmedicalcheckupLocalMDL").getProperty("/ValidateFlag")) {
                    that.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/SubmitEnable", true);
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

                    var aAttachObj = {
                        Pernr: sPernr,
                        ReqId: sReqId,

                        FileName: oModelData.Attachments[k].Fname,
                        Value: oModelData.Attachments[k].Fdata,
                        MimeType: oModelData.Attachments[k].Ftype,

                    };
                    aFinalAttachArray.push(aAttachObj);
                }

                oAMCData.Attachment = aFinalAttachArray;

                var oBackEndModel = this.getOwnerComponent().getModel("AnnualmedicalcheckupOData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/HeaderSet", oAMCData, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });
            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/SubmitEnable", true);

                if (response.statusCode == "201") {
                    // that.onStartUpload(); //upload Attachment 
                    // that.onBeforeUploadStarts();

                    sap.m.MessageBox.success("Request: " + sReqId + " submitted and sent for approval", {
                        title: "Success",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.onPressCancel(); //clearing the fields,post submission
                                that.getOwnerComponent().getRouter().navTo("RouteView1");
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
                this.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/ClaimDate", "");
                this.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/Age", "");
                // this.getView().getModel("oBillsModel").setProperty("/", "");

                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                oModelData.Attachments = [];


            },

            //History - Selection of item from History Table
            onPressItem: function (oEvent) {
                var sSelItem = oEvent.getParameters("selectedItem").listItem.getBindingContext("AnnualmedicalcheckupHistoryMDL").getObject();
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

                            var oACADHistData = {};

                            oACADHistData.ReqId = sSelReqID;

                            //Payload for Cancel
                            var oTemp_JSON = new JSONModel({
                                "ReqId": sSelReqID,
                                "PfNumber": sSelPernr
                            });

                            var oBackEndModel = that.getOwnerComponent().getModel("AnnualmedicalcheckupOData");
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show(0);

                            oBackEndModel.create(
                                "/ClaimHistorySet", oTemp_JSON.getData(), {
                                success: jQuery.proxy(that._fCancelHistorySuccess, that),
                                error: jQuery.proxy(that._fBackEndInvocationError, that)
                            });

                            // MessageToast.show('Cancellation - sent for approval!');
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

                var tmp = "";

                var oBackEndModel = this.getOwnerComponent().getModel("AnnualmedicalcheckupOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(ReqId='" + tmp + "',PfNumber='" + sPernr + "',Otherpernr='" + sOthersPerrn + "',Year='')", {
                    urlParameters: {
                        "$expand": "ClaimHistory"
                    },
                    success: (that._fGetClaimHisTSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            //Claim History
            _fGetClaimHisTSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AnnualmedicalcheckupHistoryMDL").setData(oData.ClaimHistory);
                that.getView().getModel("AnnualmedicalcheckupHistoryMDL").updateBindings();
            },
        });
    });