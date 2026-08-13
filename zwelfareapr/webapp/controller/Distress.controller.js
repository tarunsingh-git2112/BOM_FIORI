sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/routing/History",
    "sap/ui/core/format/DateFormat",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/UploadCollectionParameter",
    "sap/m/upload/Uploader",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, History, DateFormat, MessageBox, MessageToast, Filter, FilterOperator, Dialog, Label, Text, TextArea, Button, MobileLibrary, UploadCollectionParameter, Uploader) {
        "use strict";
        var that, DistressLocalMDL, Pernr, oServiceModel;
        return Controller.extend("zwelfareapr.controller.Distress", {
            onInit: function () {
                // IOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idDFooterToolbar");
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
                                    id: "idDBtnApprove",
                                    press: this.onPressApprove.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject",
                                    type: "Reject",
                                    id: "idDBtnReject",
                                    visible: true,
                                    press: this.onPressReject.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute('Distress').attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },

            _onObjectMatched: function (oEvent) {
                that = this;

                //Local Model
                DistressLocalMDL = new JSONModel([]);
                this.getView().setModel(DistressLocalMDL, "DistressLocalMDL");
                DistressLocalMDL.setSizeLimit("10000");


                //Attachment 
                var AttachModel = new sap.ui.model.json.JSONModel([]);
                // AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

                //Attachment for 3rd approver
                var obj = {
                    "Attachments": []
                };

                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel("DistressOData");

                this.ReqId = oEvent.getParameter('arguments').RequestId;
                var Pernr = oEvent.getParameter('arguments').PfNo;

                this.Headerdata = [];

                this.getView().getModel("DistressLocalMDL").setProperty("/ApproverAttachment", false);

                var oBackEndModel = this.getOwnerComponent().getModel("DistressOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Reqid='" + this.ReqId + "',Pernr='" + Pernr + "',OtherPernr='')", {
                    urlParameters: {
                        "$expand": "Attachment"
                    },
                    success: (that._fGetDistressItemSetSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },


            _fGetDistressItemSetSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("DistressLocalMDL").setData(oData);
                that.Headerdata.push(oData);
                that.getView().getModel("AttachModel").setData(oData.Attachment.results);
                that.getView().getModel("AttachModel").updateBindings();

                //Attachment
                that.getView().getModel("AttachModel").setData(oData.Attachment.results);
                that.getView().getModel("AttachModel").updateBindings();

                that.getView().getModel("DistressLocalMDL").setProperty("/UploadVisible", false);
                that._getUploadDoc();


                if (oData.CurrentApprLevel === "3") {
                    that.getView().getModel("DistressLocalMDL").setProperty("/ApproverAttachment", true);
                } else {
                    that.getView().getModel("DistressLocalMDL").setProperty("/ApproverAttachment", false);
                }
            },

            _getUploadDoc: function () {
                var olevel = this.getView().getModel("DistressLocalMDL").getProperty("/CurrentApprLevel");
                if (olevel == 3) {
                    this.getView().getModel("DistressLocalMDL").setProperty("/UploadVisible", true);
                    this.getView().byId("idSan").setVisible(true);

                }
                else {
                    this.getView().getModel("DistressLocalMDL").setProperty("/UploadVisible", false);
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

            //Approve Button
            onPressApprove: function () {
                var value = "A";
                this.onUpdateApprdata(value);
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
                    var oPf_No = this.getView().getModel("DistressLocalMDL").getProperty("/Pernr");
                    // this.slug = oPf_No + "|" + ReqId + "|" + oModelData.Attachments[k].FileContent.name + "|" + "Distress";
                    this.slug = oPf_No + "|" + oModelData.Attachments[k].FileContent.name + "|" + this.ReqId;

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

            //Approve post/update call
            onUpdateApprdata: function (value) {
                this.getView().byId("idDBtnApprove").setEnabled(false);

                var oDSHeadData = {};

                //Header Data
                oDSHeadData.Reqid = this.Headerdata[0].Reqid;
                oDSHeadData.Pernr = this.Headerdata[0].Pernr;
                oDSHeadData.OtherPernr = "";
                oDSHeadData.Name = this.Headerdata[0].Name;
                oDSHeadData.CadreText = this.Headerdata[0].CadreText;
                oDSHeadData.ZzoneText = this.Headerdata[0].ZzoneText;
                oDSHeadData.ZbranchText = this.Headerdata[0].ZbranchText;
                oDSHeadData.EmpStatus = this.Headerdata[0].EmpStatus;
                oDSHeadData.DateofApp = this.Headerdata[0].DateofApp;
                oDSHeadData.DateofExpiry = this.Headerdata[0].DateofExpiry;
                // oDSHeadData.DateofApp = this.dateForSap(this.Headerdata[0].DateofApp);
                // oDSHeadData.DateofExpiry = this.dateForSap(this.Headerdata[0].DateofExpiry);
                oDSHeadData.Dependent = this.Headerdata[0].Dependent;
                oDSHeadData.Relationship = this.Headerdata[0].Relationship;
                oDSHeadData.OtherDependent = this.Headerdata[0].OtherDependent;
                oDSHeadData.EligibleAmount = this.Headerdata[0].EligibleAmount;
                oDSHeadData.DependentAccno = this.Headerdata[0].DependentAccno;
                oDSHeadData.Remark = this.Headerdata[0].Remark;
                oDSHeadData.ClaimDate = this.Headerdata[0].ClaimDate;
                oDSHeadData.SanctionPernr = this.Headerdata[0].SanctionPernr;



                oDSHeadData.ClaimStatus = value;
                oDSHeadData.RejectionReason = "";


                var oBackEndModel = this.getOwnerComponent().getModel("DistressOData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/HeaderSet(Reqid='" + this.Headerdata[0].Reqid + "',Pernr='" + this.Headerdata[0].Pernr + "',OtherPernr='')", oDSHeadData, {
                    success: jQuery.proxy(this._fupdateApprSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError1, this)
                });

            },



            _fupdateApprSuccess: function (oData, response) {
                // sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "204") {

                    that.onStartUpload(); // upload doc

                    that.getView().byId("idDBtnApprove").setEnabled(true);
                    sap.m.MessageBox.success("Request has been Approved", {
                        title: "Success",
                        actions: [sap.m.MessageBox.Action.OK],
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
                that.getView().byId("idDBtnApprove").setEnabled(true);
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
                    title: 'Reject Distress Relief',
                    type: 'Message',
                    content: [
                        new sap.m.Label({
                            text: 'Reject Distress Relief',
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
                oDSHeadData_Rej.Reqid = this.Headerdata[0].Reqid;
                oDSHeadData_Rej.Pernr = this.Headerdata[0].Pernr;
                oDSHeadData_Rej.OtherPernr = "";
                oDSHeadData_Rej.Name = this.Headerdata[0].Name;
                oDSHeadData_Rej.CadreText = this.Headerdata[0].CadreText;
                oDSHeadData_Rej.ZzoneText = this.Headerdata[0].ZzoneText;
                oDSHeadData_Rej.ZbranchText = this.Headerdata[0].ZbranchText;
                oDSHeadData_Rej.EmpStatus = this.Headerdata[0].EmpStatus;
                oDSHeadData_Rej.DateofApp = this.Headerdata[0].DateofApp;
                oDSHeadData_Rej.DateofExpiry = this.Headerdata[0].DateofExpiry;
                oDSHeadData_Rej.Dependent = this.Headerdata[0].Dependent;
                oDSHeadData_Rej.Relationship = this.Headerdata[0].Relationship;
                oDSHeadData_Rej.OtherDependent = this.Headerdata[0].OtherDependent;
                oDSHeadData_Rej.EligibleAmount = this.Headerdata[0].EligibleAmount;
                oDSHeadData_Rej.DependentAccno = this.Headerdata[0].DependentAccno;
                oDSHeadData_Rej.Remark = this.Headerdata[0].Remark;
                oDSHeadData_Rej.ClaimStatus = "R";
                oDSHeadData_Rej.RejectionReason = rejecttxt;
                oDSHeadData_Rej.SanctionPernr = this.Headerdata[0].SanctionPernr;


                var oBackEndModel = this.getOwnerComponent().getModel("DistressOData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/HeaderSet(Reqid='" + this.Headerdata[0].Reqid + "',Pernr='" + this.Headerdata[0].Pernr + "',OtherPernr='')", oDSHeadData_Rej, {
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