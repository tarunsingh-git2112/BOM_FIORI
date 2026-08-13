sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/DateFormat",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, DateFormat, MessageBox, MessageToast, Dialog, Label, Text, TextArea, Button, MobileLibrary) {
        "use strict";
        var that, OtherYearlyLocalMDL, schemeTableModel, oServiceModel;
        return Controller.extend("zwelfareapr.controller.OtherYearly", {
            onInit: function () {
                // IOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idOFooterToolbar");
                    if (oToolbar) {
                        oToolbar.removeAllContent();
                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button({
                                    text: "Approve",
                                    type: "Accept",
                                    visible: true,
                                    id: "idOBtnApprove",
                                    press: this.onPressApprove.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject",
                                    type: "Reject",
                                    id: "idOBtnReject",
                                    visible: true,
                                    press: this.onPressReject.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute('OtherYearly').attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },

            _onObjectMatched: function (oEvent) {
                that = this;

                //Local Model
                OtherYearlyLocalMDL = new JSONModel([]);
                this.getView().setModel(OtherYearlyLocalMDL, "OtherYearlyLocalMDL");
                OtherYearlyLocalMDL.setSizeLimit("10000");

                schemeTableModel = new JSONModel([]);
                this.getView().setModel(schemeTableModel, "schemeTableModel");
                schemeTableModel.setSizeLimit("10000");

                //Attachment
                var AttachModel = new sap.ui.model.json.JSONModel([]);
                AttachModel.setData([]);
                this.Headerdata = [];
                this.getView().setModel(AttachModel, "AttachModel");
                //Attachment for 3rd approver
                var obj = {
                    "Attachments": []
                };

                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel("OYOData");

                this.ReqId = oEvent.getParameter('arguments').RequestId;
                var Pernr = oEvent.getParameter('arguments').PfNo;

                var oBackEndModel = this.getOwnerComponent().getModel("OYOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(ReqId='" + this.ReqId + "',Pernr='" + Pernr + "',OtherPernr='',Schty='')", {
                    urlParameters: {
                        "$expand": "HeadSelfNav,AttachNav,SchemeNav,HistoryNav"
                    },
                    success: (that._fGetOtherYearlyItemSetSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },


            _fGetOtherYearlyItemSetSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("OtherYearlyLocalMDL").setData(oData);
                that.Headerdata.push(oData);

                that.getView().getModel("AttachModel").setData(oData.AttachNav.results);
                that.getView().getModel("AttachModel").updateBindings();
                that.getView().getModel("schemeTableModel").setData(oData.HeadSelfNav.results);
                that.getView().getModel("schemeTableModel").updateBindings();

                //Attachment
                that.getView().getModel("AttachModel").setData(oData.AttachNav.results);
                that.getView().getModel("AttachModel").updateBindings();

                that.getView().getModel("OtherYearlyLocalMDL").setProperty("/UploadVisible", false);
                that._getUploadDoc();


                if (oData.CurrAppLvl === "3") {
                    that.getView().getModel("OtherYearlyLocalMDL").setProperty("/ApproverAttachment", true);
                } else {
                    that.getView().getModel("OtherYearlyLocalMDL").setProperty("/ApproverAttachment", false);
                }
            },

            _getUploadDoc: function () {
                var olevel = this.getView().getModel("OtherYearlyLocalMDL").getProperty("/CurrAppLvl");
                if (olevel == 3) {
                    this.getView().getModel("OtherYearlyLocalMDL").setProperty("/UploadVisible", true);
                    this.getView().byId("idSan").setVisible(true);

                }
                else {
                    this.getView().getModel("OtherYearlyLocalMDL").setProperty("/UploadVisible", false);
                    this.getView().byId("idSan").setVisible(false);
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
            //Attachment
            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.Uri);

            },

            // Attachment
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
                    var i = this.getView().getModel();
                    var c = new sap.m.UploadCollectionParameter({
                        name: "x-csrf-token",
                        value: i.getSecurityToken()
                    });
                    this.token = c.getProperty("value");
                    // this.slug = oModelData.Pernr + "," + oModelData.SelectedAddressKey + "," + oModelData.OtherPernr + "," + oModelData.Attachments[k].FileContent.name;
                    var oPf_No = this.getView().getModel("OtherYearlyLocalMDL").getProperty("/Pernr");
                    // this.slug = oPf_No + "|" + ReqId + "|" + oModelData.Attachments[k].FileContent.name + "|" + "Distress";
                    this.slug = this.ReqId + "|" + oModelData.Attachments[k].FileContent.name;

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


            //Approve Button
            onPressApprove: function () {
                var value = "A";
                this.onUpdateApprdata(value);
            },

            //Approve post/update call
            onUpdateApprdata: function (value) {
                this.getView().byId("idOBtnApprove").setEnabled(false);

                var oDSHeadData = {};

                //Header Data
                oDSHeadData.ReqId = this.Headerdata[0].ReqId;
                oDSHeadData.Pernr = this.Headerdata[0].Pernr;
                oDSHeadData.OtherPernr = "";
                oDSHeadData.Schty = this.Headerdata[0].Schty;
                oDSHeadData.Ename = this.Headerdata[0].Ename;
                oDSHeadData.CadreText = this.Headerdata[0].CadreText;
                oDSHeadData.Cadre = this.Headerdata[0].Cadre;
                oDSHeadData.Zzone = this.Headerdata[0].Zzone;
                oDSHeadData.ZzoneText = this.Headerdata[0].ZzoneText;
                oDSHeadData.AccNo = this.Headerdata[0].AccNo;
                oDSHeadData.AccTy = this.Headerdata[0].AccTy;
                oDSHeadData.Branch = this.Headerdata[0].Branch;
                oDSHeadData.BranchText = this.Headerdata[0].BranchText;
                oDSHeadData.Schnm = this.Headerdata[0].Schnm;
                oDSHeadData.TotClAmt = this.Headerdata[0].TotClAmt;
                oDSHeadData.EligAmt = this.Headerdata[0].EligAmt;
                oDSHeadData.SanAppPer = this.Headerdata[0].SanAppPer;
                oDSHeadData.ActionTy = "";
                oDSHeadData.ReqStText = "";
                oDSHeadData.ActionText = "";
                //  oDSHeadData.HistoryNav = [];

                oDSHeadData.ReqStCode = value;
                oDSHeadData.RejReason = "";


                var oBackEndModel = this.getOwnerComponent().getModel("OYOData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/HeaderSet(ReqId='" + this.Headerdata[0].ReqId + "',Pernr='" + this.Headerdata[0].Pernr + "',OtherPernr='',Schty='" + this.Headerdata[0].Schty + "')", oDSHeadData, {
                    success: jQuery.proxy(this._fupdateApprSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError1, this)
                });

            },

            _fupdateApprSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "204") {
                    that.onStartUpload(); // upload doc

                    that.getView().byId("idOBtnApprove").setEnabled(true);
                    sap.m.MessageBox.success("Request has been Approved", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getOwnerComponent().getRouter().navTo("RouteView1");
                            }
                        }
                    });

                } else {
                    var sMsg = "Error occured at backend: unable to update";
                    sap.m.MessageBox.error(sMsg, {
                        title: "Error"
                    });
                }
            },

            _fBackEndInvocationError1: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idOBtnApprove").setEnabled(true);
                sap.m.MessageToast.show("Error");
                var sMsg;
                if (JSON.parse(oData.responseText)) {
                    sMsg = JSON.parse(oData.responseText).error.message.value;
                } else {
                    sMsg = oData.responseText;
                }

                sap.m.MessageBox.error(sMsg, {
                    title: "Error",
                    actions: [MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.getOwnerComponent().getRouter().navTo("RouteView1");
                        }
                    }
                });

            },


            onPressReject: function () {
                var that = this;
                var oView = that.getView();
                var oDialog = new sap.m.Dialog({
                    title: 'Reject OtherYearly Relief',
                    type: 'Message',
                    content: [
                        new sap.m.Label({
                            text: 'Reject OtherYearly Relief',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new sap.m.TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 180,
                            showExceededText: true
                        })
                    ],
                    beginButton: new sap.m.Button({
                        type: MobileLibrary.ButtonType.Reject,
                        text: 'Reject',
                        press: function () {
                            that._sAprComments = sap.ui.getCore().byId('rejectDialogTextarea').getValue();
                            if (that._sAprComments.trim() === "") {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("Error");
                            } else {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("None");
                                oDialog.close();
                                that.onReject(that._sAprComments);
                            }
                        }
                    }),
                    endButton: new sap.m.Button({
                        text: 'Cancel',
                        press: function () {
                            oDialog.close();
                        }
                    }),
                    afterClose: function () {
                        oDialog.destroy();
                    }
                });

                oDialog.open();
            },

            onReject: function (rejecttxt) {

                var oDSHeadData_Rej = {};

                //Header Data
                oDSHeadData_Rej.ReqId = this.Headerdata[0].ReqId;
                oDSHeadData_Rej.Pernr = this.Headerdata[0].Pernr;
                oDSHeadData_Rej.OtherPernr = "";
                oDSHeadData_Rej.Schty = this.Headerdata[0].Schty;
                oDSHeadData_Rej.Ename = this.Headerdata[0].Ename;
                oDSHeadData_Rej.CadreText = this.Headerdata[0].CadreText;
                oDSHeadData_Rej.Cadre = this.Headerdata[0].Cadre;
                oDSHeadData_Rej.Zzone = this.Headerdata[0].Zzone;
                oDSHeadData_Rej.ZzoneText = this.Headerdata[0].ZzoneText;
                oDSHeadData_Rej.AccNo = this.Headerdata[0].AccNo;
                oDSHeadData_Rej.AccTy = this.Headerdata[0].AccTy;
                oDSHeadData_Rej.Branch = this.Headerdata[0].Branch;
                oDSHeadData_Rej.BranchText = this.Headerdata[0].BranchText;
                oDSHeadData_Rej.Schnm = this.Headerdata[0].Schnm;
                oDSHeadData_Rej.TotClAmt = this.Headerdata[0].TotClAmt;
                oDSHeadData_Rej.EligAmt = this.Headerdata[0].EligAmt;
                oDSHeadData_Rej.SanAppPer = this.Headerdata[0].SanAppPer;
                oDSHeadData_Rej.ActionTy = "";
                oDSHeadData_Rej.ReqStText = "";
                oDSHeadData_Rej.ActionText = "";
                // oDSHeadData_Rej.HeadSelfNav = this.Headerdata[0].HeadSelfNav;

                oDSHeadData_Rej.ReqStCode = "R";
                oDSHeadData_Rej.RejReason = rejecttxt;

                var oBackEndModel = this.getOwnerComponent().getModel("OYOData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/HeaderSet(ReqId='',Pernr='" + this.Headerdata[0].Pernr + "',OtherPernr='',Schty='')", oDSHeadData_Rej, {
                    success: jQuery.proxy(this._fupdateRejSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError1, this)
                });
            },

            _fupdateRejSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                sap.m.MessageBox.success("Request has been Rejected", {
                    title: "Information",
                    actions: [MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.getOwnerComponent().getRouter().navTo("RouteView1");
                        }
                    }
                });

            }
        });
    });