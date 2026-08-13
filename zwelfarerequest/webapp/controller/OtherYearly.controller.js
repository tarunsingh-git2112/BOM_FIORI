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
    "zwelfarerequest/model/formatter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, MessageBox, Dialog, Label, Text, Input, Button, MobileLibrary, UploadCollectionParameter, Filter, FilterOperator, formatter) {
        "use strict";
        var that, OtherYearlyLocalMDL, oOtherYearlymodel, sReqId, sPernr, sMsg, sOthersPernr, excelContent = [], oServiceModel, OtherYearlyHistoryMDL, oschemetype, sReqId, oSchemename;
        return BaseController.extend("zwelfarerequest.controller.OtherYearly", {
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
                                    visible: "{oVisibleMdl>/SubmitVisible}",
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Reject",
                                    visible: "{oVisibleMdl>/SubmitVisible}",
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

                this.getOwnerComponent().getRouter().getRoute("OtherYearly").attachPatternMatched(this._onObjectMatched, this);
            },
            onPressNavBack: function () {
                that.resetPageData();
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },

            _onObjectMatched: function () {
                that = this;
                var oMaxDate = new Date();
                this.oResourceBundle = this.getOwnerComponent()
                    .getModel("i18n")
                    .getResourceBundle();

                ["idClaimtype"].forEach(function (item, index) {
                    that.getView().byId(item).attachBrowserEvent("keydown", function (e) {
                        if (e.keyCode !== 13) {
                            e.preventDefault();
                        }
                    });
                });
                this.getView().byId("idOtherYearlyTable").setVisible(false);

                var oVisibleMdl = new JSONModel([]);
                this.getView().setModel(oVisibleMdl, "oVisibleMdl");
                oVisibleMdl.setSizeLimit("10000");

                this.getView().getModel("oVisibleMdl").setProperty("/oMaxDate", oMaxDate);
                //Scheme Table 
                var oSchemeModel = new JSONModel();

                this.getView().setModel(oSchemeModel, "schemeTableModel");


                //Local Model
                OtherYearlyLocalMDL = new JSONModel();
                this.getView().setModel(OtherYearlyLocalMDL, "OtherYearlyLocalMDL");
                OtherYearlyLocalMDL.setSizeLimit("10000");



                var obj = {
                    "Attachment": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel("oOtherYearlyData");

                //Claim History
                var sEmptyUC = [];
                OtherYearlyHistoryMDL = new JSONModel([]);
                OtherYearlyHistoryMDL.setData(sEmptyUC);
                this.getView().setModel(OtherYearlyHistoryMDL, "OtherYearlyHistoryMDL");

                // oDependentListModel = new JSONModel();
                // this.getView().setModel(oDependentListModel, "oDependentListModel");
                // oDependentListModel.setSizeLimit("10000");


                oOtherYearlymodel = new JSONModel([]);
                // oOtherYearlymodel.setData([{
                //     "Schnm": "",
                //     "Schty": "",
                //     "DtBirth": "",
                //     "Gender": "",
                //     "Age": "",
                //     "PhyStatus": "",
                //     "ConfStatus": "",
                //     "DtExpense": "",
                //     "ClaimAmt": "",
                //     "Comm": ""
                // }]);

                this.getView().setModel(oOtherYearlymodel, "oOtherYearlymodel");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "10331";
                // sPernr = "23713";
                // sPernr = "30818";
                // sPernr = "33336";
                // sPernr = "16893";
                // sPernr = "22153";
                // sPernr = "20529";
                // sPernr = "33343";
                // sPernr = "30496";
                // sPernr = "21886";
                // sPernr = "32990";


                sOthersPernr = "";

                var oBackEndModel = this.getOwnerComponent().getModel("oOtherYearlyData");
                // sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(ReqId='',Pernr='" + sPernr + "',OtherPernr='" + sOthersPernr + "',Schty='')", {
                    urlParameters: {
                        "$expand": "HeadSelfNav,AttachNav,SchemeNav,HistoryNav"
                    },
                    success: (this._fGetHeaderSuccess),
                    error: (this._fBackEndInvocationError)
                });


            },

            onChangeSceme: function (oEvt) {
                debugger;
                var oArray = [],
                    oTableModel = this.getView().getModel("schemeTableModel");
                oSchemename = oEvt.getSource().getValue();
                oschemetype = oEvt.getSource().getSelectedKey();
                if (oSchemename !== "") {
                    var oSelectedItem = oEvt.getSource().getSelectedItem().getBindingContext("OtherYearlyLocalMDL").getObject();
                    this.getView().getModel("OtherYearlyLocalMDL").setProperty("/EligAmt", oSelectedItem.EligAmt);
                    this.getView().byId("idOtherYearlyTable").setVisible(true);
                    this.getView().byId("idform").setVisible(true);
                    this.getView().byId("idComboScheme").setValueState("None");
                    oArray.push({
                        "ReqId": "",
                        // "Pernr": "",
                        // "OtherPernr": "",
                        // "Schty": "",
                        // "Schnm": "",
                        "DepTyp": "",
                        "DepKey": "",

                        "DepOId": "",
                        "DepTxt": "",
                        "Ename": "",
                        "DtBirth": null,
                        "Gender": "",
                        "GenderText": "",
                        "Age": "",
                        "PhyStatus": "",
                        "ConfStatus": "",
                        "DtExpense": null,
                        "ClaimAmt": "",
                        "Comm": ""
                    });
                    oTableModel.setProperty("/", oArray);
                    oTableModel.refresh(true);

                } else {
                    this.getView().byId("idOtherYearlyTable").setVisible(false);
                    this.getView().byId("idform").setVisible(false);
                    this.getView().byId("idComboScheme").setValueState("Error");


                }
            },

            _fGetHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                if (!!oData) {
                    // that.getView().byId("idOtherYearlyClaimDate").setEnabled(true);
                    that.getView().byId("idSubmit").setEnabled(true);
                    that.getView().byId("idCancel").setEnabled(true);




                    that.getView().getModel("OtherYearlyLocalMDL").setData(oData);

                    that.getView().getModel("OtherYearlyHistoryMDL").setData(oData.HistoryNav.results);

                    that.getView().getModel("OtherYearlyHistoryMDL").updateBindings();
                }

            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                // sap.m.MessageBox.error(sMsg);
                sap.m.MessageBox.error(sMsg), {
                    title: "Error",
                    actions: [sap.m.MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            //clearing the fields,post submission
                            that.getOwnerComponent().getRouter().navTo("RouteView1");
                        }
                    }
                };

            },

            onClaimDependent: function (oEvt) {
                var oSelectedKey = oEvt.getSource().getSelectedKey();
                if (oSelectedKey !== "") {
                    var oSelectedItem = oEvt.getSource().getSelectedItem().getBindingContext("OtherYearlyLocalMDL").getObject(),
                        oTableItem = oEvt.getSource().getParent().getBindingContext("schemeTableModel").getObject();
                    oTableItem.ReqId = oSelectedItem.ReqId;
                    oTableItem.Gender = oSelectedItem.Gender;
                    // oTableItem.Pernr = oSelectedItem.Pernr;
                    // oTableItem.OtherPernr = oSelectedItem.OtherPernr;

                    //  "Schty": "",
                    // oTableItem.Schty = oSelectedItem.Schty;

                    //  "Schnm": "",
                    // oTableItem.Schnm = oSelectedItem.Schnm;

                    //  "DepTyp": "",
                    oTableItem.DepTyp = oSelectedItem.DepTyp;

                    oTableItem.DepKey = oSelectedItem.DepKey;

                    //  "DepOId": "",
                    oTableItem.DepOId = oSelectedItem.DepOId;

                    //  "DepTxt": "",
                    oTableItem.DepTxt = oSelectedItem.DepTxt;

                    //  "Ename": "",
                    oTableItem.Ename = oSelectedItem.Ename;

                    //  "DtBirth": null,
                    oTableItem.DtBirth = oSelectedItem.DtBirth;


                    //  "GenderText": "",
                    oTableItem.GenderText = oSelectedItem.GenderText;

                    //  "Age": "",
                    oTableItem.Age = oSelectedItem.Age;

                    //  "PhyStatus": "",
                    oTableItem.PhyStatus = oSelectedItem.PhyStatus;

                    //  "ConfStatus": "",
                    oTableItem.ConfStatus = oSelectedItem.ConfStatus;

                    //  "DtExpense": null,
                    oTableItem.DtExpense = oSelectedItem.DtExpense;

                    //  "ClaimAmt": "",
                    oTableItem.ClaimAmt = oSelectedItem.ClaimAmt;

                    //  "Comm": ""
                    oTableItem.Comm = oSelectedItem.Comm;

                }

                this.getView().getModel("schemeTableModel").refresh(true);
            },


            onChangeDependent: function (oEvent) {
                debugger;
                var sPernr = this.getView().getModel("OtherYearlyLocalMDL").getProperty("/Pernr");
                var ReqCode = this.getView().getModel("OtherYearlyLocalMDL").getProperty("/ReqStCode");
                var oSchnm = this.getView().getModel("OtherYearlyLocalMDL").getProperty("/Schnm");

                var otherPernr = "";
                var oselectedValue = oEvent.getSource().getValue();
                if (oselectedValue) {
                    oEvent.getSource().setValueState("None");
                } else {
                    oEvent.getSource().setValueState("Error");

                }
                this.getOwnerComponent().getModel("oOtherYearlyData").read("/HeaderSet(ReqId='',Pernr='" + sPernr + "',OtherPernr='" + sOthersPernr + "',Schty='" + oselectedValue + "',Schnm='" + oSchnm + "',DepTyp='',DepOId='')", {
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        if (!!oData) {
                            this.getView().getModel("DependentMdl").setProperty("/", oData);

                        }

                    }.bind(this),
                    error: function (error, response) {
                        this.getView().setBusy(false);
                        this.getView().getModel("DependentMdl").setProperty("/", []);
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }
                        MessageBox.error(oMes);
                    }.bind(this)
                });



            },



            onAddItem: function (oEvent) {
                var oTableModel = this.getView().getModel("schemeTableModel"),
                    oTableData = oTableModel.getProperty("/");

                //var Model = this.getView().getModel("OtherYearlyLocalMDL>/HeadSelfNav/results").getData();
                oTableData.push({
                    "ReqId": "",
                    // "Pernr": "",
                    // "OtherPernr": "",
                    // "Schty": "",
                    // "Schnm": "",
                    "DepTyp": "",
                    "DepKey": "",

                    "DepOId": "",
                    "DepTxt": "",
                    "Ename": "",
                    "DtBirth": null,
                    "Gender": "",
                    "GenderText": "",
                    "Age": "",
                    "PhyStatus": "",
                    "ConfStatus": "",
                    "DtExpense": null,
                    "ClaimAmt": "",
                    "Comm": ""
                });
                //this.getView().getModel("OtherYearlyLocalMDL>/HeadSelfNav/results").setData(Model);
                oTableModel.setProperty("/", oTableData);
                oTableModel.refresh(true);

            },

            onDeleteItem: function (oEvent) {
                debugger;
                // var selectedItem = this.getView().byId("idOtherYearlyTable").getSelectedItem().getBindingContext("OtherYearlyLocalMDL").getPath().split("/")[1];
                // var oModel = this.getView().getModel("OtherYearlyLocalMDL");
                // var oData = oModel.getData();
                // oData.splice(selectedItem, 1);
                // this.getView().getModel("OtherYearlyLocalMDL").setData(oData);

                var oTableModel = this.getView().getModel("schemeTableModel"),
                    oTableData = oTableModel.getProperty("/"),
                    oSelectedIndex = this.getView().byId("idOtherYearlyTable").getSelectedItem().getBindingContext("schemeTableModel").getPath().split("/")[1];
                oTableData.splice(oSelectedIndex, 1);
                oTableModel.setProperty("/", oTableData);
                oTableModel.refresh(true);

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
                        oModelData.Attachment.push(xfdata);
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
                var iLength = oModelData.Attachment.length;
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
                    // this.slug = oModelData.Pernr + "," + oModelData.SelectedAddressKey + "," + oModelData.OtherPernr + "," + oModelData.Attachment[k].FileContent.name;
                    this.slug = sPernr + "|" + oModelData.Attachment[k].FileContent.name + "|" + sReqId;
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
                        data: oModelData.Attachment[k].FileContent,
                        async: true,
                        success: function (e) {
                            p++;
                            // if (iLength === p) {
                            sap.ui.core.BusyIndicator.hide();
                            oModelData.Attachment = [];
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

            //AMC new deduction - file length exceeds
            onFilenameLengthExceed: function () {
                MessageToast.show("Maximum characters of length 50 is allowed for file name");
            },

            onFileDeleted: function (oEvent) {
                MessageToast.show("Event fileDeleted triggered");
            },
            fnValidateError: function () {
                var oMesg = "";
                if (this.getView().byId("idcheck").getSelected() === false) {
                    oMesg = oMesg + "Please check the CheckBox to Confirm" + "\n";

                }
                // if (this.getView().byId("UploadCollection").getItems().length <= 0) {
                //     oMesg = oMesg + "please upload Atachment" + "\n";

                // }
                return oMesg;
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
                } else {
                    return ValidateFlag = false;
                }



                this.getView().getModel("OtherYearlyLocalMDL").setProperty("/ValidateFlag", ValidateFlag);

            },



            resetPageData: function () {
                sReqId = "";

                var oBackEndModel = this.getOwnerComponent().getModel("oOtherYearlyData");
                sap.ui.core.BusyIndicator.show();

                if (sOthersPernr !== "") {
                    //OtherPerrn case

                    oBackEndModel.read("/HeaderSet(ReqId='',Pernr='" + sPernr + "',OtherPernr='" + sOthersPernr + "',Schty='')", {
                        urlParameters: {
                            "$expand": "HeadSelfNav,AttachNav,SchemeNav,HistoryNav"
                        },
                        success: (this._fGetHeaderSuccess),
                        error: (this._fBackEndInvocationError)
                    });

                } else {
                    //Pernr case


                    oBackEndModel.read("/HeaderSet(ReqId='',Pernr='" + sPernr + "',OtherPernr='" + sOthersPernr + "',Schty='')", {
                        urlParameters: {
                            "$expand": "HeadSelfNav,AttachNav,SchemeNav,HistoryNav"
                        },
                        success: (this._fGetHeaderSuccess),
                        error: (this._fBackEndInvocationError)
                    });
                }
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

            //Switch sections
            onChangeSection: function (oEvent) {
                var SelText = oEvent.getParameters().section.getTitle();
                if (SelText === "CLAIM HISTORY") {
                    this.getView().getModel("oVisibleMdl").setProperty("/SubmitVisible", false);
                    var oBackEndModel = this.getOwnerComponent().getModel("oOtherYearlyData");
                    // sap.ui.core.BusyIndicator.show();

                    oBackEndModel.read("/HeaderSet(ReqId='',Pernr='" + sPernr + "',OtherPernr='" + sOthersPernr + "',Schty='')", {
                        urlParameters: {
                            "$expand": "HeadSelfNav,AttachNav,SchemeNav,HistoryNav"
                        },
                        success: (this._fGetHeaderSuccess),
                        error: (this._fBackEndInvocationError)
                    });
                } else {
                    this.getView().getModel("oVisibleMdl").setProperty("/SubmitVisible", true);

                }
            },


            //AMC new deduction - file length exceeds
            onFilenameLengthExceed: function () {
                MessageToast.show("Maximum characters of length 50 is allowed for file name");
            },


            onChangeBox: function (oEvent) {
                debugger;
                if (oEvent.getSource().getSelected() === true) {
                    that.getView().byId("idcheck").setValueState("None");
                } else {
                    that.getView().byId("idcheck").setValueState("Error");
                }


            },

            onchangenumber: function (oEvent) {
                var value = oEvent.getSource().getValue();
                if (value) {
                    if (isNaN(value)) {
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                        oEvent.getSource().setValueState("Error");
                        var sMessage = this.oResourceBundle.getText("Please Enter a valid Amount");
                        sap.m.MessageBox.error(
                            sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        });
                    } else {
                        oEvent.getSource().setValueState("None");
                    }
                }
                var oTable = this.getView().getModel("schemeTableModel");
                //var rowSet = oTable.getData();
                var rowSet = oTable.getProperty("/")
                var totamt = 0;
                if (rowSet.length > 0) {
                    for (var i = 0; i < rowSet.length; i++) {
                        totamt = totamt + Number(rowSet[i].ClaimAmt);
                    }
                    var Advamt = totamt.toString();
                    this.getView().getModel("OtherYearlyLocalMDL").setProperty("/TotClAmt", parseFloat(Advamt).toFixed(2));
                }
                else {
                    this.getView().getModel("OtherYearlyLocalMDL").setProperty("/TotClAmt", "");
                }
                var eligibleAmount = Math.trunc(parseFloat(this.getView().byId("eligibleamt").getValue()).toFixed(2));
                var totalamt = Math.trunc(parseFloat(this.getView().byId("totalsum").getValue()).toFixed(2));
                if (totalamt > eligibleAmount) {
                    sap.m.MessageBox.show("Claim amount should not exceed than eligible amount");
                    oEvent.getSource().setValueState("Error");
                    that.getView().byId("idSubmit").setEnabled(false);
                } else if (totalamt === 0.00) {
                    sap.m.MessageBox.show("Sum of Claim amount should not be 0");
                    oEvent.getSource().setValueState("Error");
                    that.getView().byId("idSubmit").setEnabled(false);

                } else {
                    oEvent.getSource().setValueState("None");
                    that.getView().byId("idSubmit").setEnabled(true);
                }

            },
            //Submit Button
            onPressSubmit: function () {
                //Req ID
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);

                if (sOthersPernr) { //otherPernr
                    sReqId = "OY" + oDatTime + sOthersPernr;
                    //  oOtherYearlyData.Pernr = sOthersPernr;


                } else { //pernr
                    sReqId = "OY" + oDatTime + sPernr;
                    //  oOtherYearlyData.Pernr = sPernr;

                }


                var oValid = this.fnValidateError();
                if (oValid !== "") {
                    MessageBox.error(oValid);
                    return false;
                }

                var oOtherYearlyData = this.getView().getModel("OtherYearlyLocalMDL").getProperty("/"),
                    oSTableData = this.getView().getModel("schemeTableModel").getProperty("/");



                for (let i = 0; i < oSTableData.length; i++) {
                    var TableRow = oSTableData[i];
                    // oSTableData[i].Schnm = oSchemename;
                    // oSTableData[i].Schty = oschemetype;
                    oSTableData[i].ReqId = sReqId;
                    if (TableRow.DtExpense == null ||
                        TableRow.ClaimAmt == '' ||
                        TableRow.DepOId == '') {
                        var sMessage = "Please enter mandatory fields.";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        return;
                    }

                }

                // //Header Data
                oOtherYearlyData.ReqId = sReqId;
                oOtherYearlyData.ClaimDt = new Date();

                // validate Create Request form
                //this.onCreateReqValidate();

                // if (this.getView().getModel("OtherYearlyLocalMDL").getProperty("/ValidateFlag")) {
                //     // that.getView().getModel("OtherYearlyLocalMDL").setProperty("/SubmitEnable", true);
                //     return;
                // }



                //Attachment
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";
                //Remove deleted Attachment
                var UI_items = oUploadCollection.getItems();
                var oModelData = this.getView().getModel("ProjectData").getData();
                if (oModelData.Attachment.length > 0) {
                    for (var i = 0; i < oModelData.Attachment.length; i++) {
                        var attachFound = false;
                        var oModelData_fileName = oModelData.Attachment[i].Fname;
                        for (var j = 0; j < UI_items.length; j++) {
                            if (oModelData.Attachment[i].Fname == UI_items[j].getFileName()) {
                                attachFound = true;
                            }
                        }
                        if (attachFound == false) {
                            oModelData.Attachment.splice(i, 1);
                        }
                    }
                }

                //final attachment list - to be pushed with payload
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var aFinalAttachArray = [];
                //  var oOtherYearlyData = {};
                for (var k = 0; k < oModelData.Attachment.length; k++) {

                    var aAttachObj = {
                        // Pernr: sPernr,
                        ReqId: sReqId,
                        // CreateDate: oDate.toString(),
                        // CreateTime: oTime.toString(),
                        // Schnm: oModelData.Attachment[k].Fname,
                        FileName: oModelData.Attachment[k].Fname,
                        Value: oModelData.Attachment[k].Fdata,
                        MimeType: oModelData.Attachment[k].Ftype,
                        // Priority: "",
                        // Slart: ""
                    };
                    aFinalAttachArray.push(aAttachObj);
                }

                oOtherYearlyData.AttachNav = aFinalAttachArray;
                oOtherYearlyData.HeadSelfNav = oSTableData;
                //  oOtherYearlyData.DepListNav = [];
                oOtherYearlyData.SchemeNav = [];
                oOtherYearlyData.HistoryNav = [];


                var oBackEndModel = this.getOwnerComponent().getModel("oOtherYearlyData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/HeaderSet", oOtherYearlyData, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });
            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                // that.getView().getModel("OtherYearlyLocalMDL").setProperty("/SubmitEnable", true);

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

                this.getView().getModel("OtherYearlyLocalMDL").setProperty("/Schnm", "");

                this.getView().byId("idOtherYearlyTable").removeAllItems();
                this.getView().byId("idcheck").setSelected(false);
                this.getView().byId("totalsum").setValue("");


                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                oModelData.Attachment = [];


            },



        });
    });