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
    "sap/m/library",
    "sap/m/UploadCollectionParameter",
    "sap/m/upload/Uploader"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, DateFormat, MessageBox, MessageToast, Dialog, Label, Text, TextArea, Button, MobileLibrary, UploadCollectionParameter, Uploader) {
        "use strict";
        var that, FarewellHeaderApprMDL, FarewellDetailsApprMDL, FarewellCreateApprMDL, AttachModel, oServiceModel, sReqId, sPernr;
        return Controller.extend("zwelfareapr.controller.Farewell", {
            onInit: function () {
                // IOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idFFooterToolbar");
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
                                    id: "idFApproveBtn",
                                    press: this.onPressApprove.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject",
                                    type: "Reject",
                                    id: "idFRejectBtn",
                                    visible: true,
                                    press: this.onPressReject.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute('farewell').attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },

            _onObjectMatched: function (oEvent) {
                that = this;

                FarewellHeaderApprMDL = new JSONModel([]);
                this.getView().setModel(FarewellHeaderApprMDL, "FarewellHeaderApprMDL");

                FarewellDetailsApprMDL = new JSONModel([]);
                this.getView().setModel(FarewellDetailsApprMDL, "FarewellDetailsApprMDL");

                FarewellCreateApprMDL = new JSONModel([]);
                this.getView().setModel(FarewellCreateApprMDL, "FarewellCreateApprMDL");

                AttachModel = new sap.ui.model.json.JSONModel([]);
                // AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

                // upload doc
                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel("FarewellApprOData");

                sReqId = oEvent.getParameter('arguments').RequestId,
                    sPernr = oEvent.getParameter('arguments').PfNo;

                // var sReqId ="FWL2022072113193612144";
                // var sPernr ="12144";

                this.Headerdata = [];

                var oBackEndModel = this.getOwnerComponent().getModel("FarewellApprOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/headerSet(Pernr='" + sPernr + "')", {
                    success: (that._fGetFarewellHeaderApprSuccess),
                    error: (that._fBackEndInvocationError)
                });

                oBackEndModel.read("/FarewellSet(Reqid='" + sReqId + "',Pernr='" + sPernr + "',ztype='A',Other_Pernr='')", {
                    success: (that._fGetFarewellDetailsApprSuccess),
                    error: (that._fBackEndInvocationError)
                });

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("ReqId", sap.ui.model.FilterOperator.EQ, sReqId));

                oBackEndModel.read("/AttachSet()", {
                    filters: aFilters,
                    success: (that._fGetFarewellAttachApprSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // this.getView().getModel("FarewellHeaderApprMDL").setProperty("/UploadVisible", false);

            },

            _fGetFarewellHeaderApprSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("FarewellHeaderApprMDL").setData(oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("FarewellHeaderApprMDL").getProperty("/Pernr");
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("FarewellHeaderApprMDL").setProperty("/Pernr", HeaderPF);

            },

            _fGetFarewellDetailsApprSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("FarewellDetailsApprMDL").setData(oData);

                that.Headerdata.push(oData);
                that.getView().getModel("FarewellHeaderApprMDL").setProperty("/UploadVisible", false);
                that._getUploadDoc();
            },

            //Attachment
            _fGetFarewellAttachApprSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AttachModel").setData(oData.results);
                that.getView().getModel("AttachModel").updateBindings();

            },

            _getUploadDoc: function () {
                var olevel = this.getView().getModel("FarewellDetailsApprMDL").getProperty("/LevelsOfApproval");
                if (olevel == 3) {
                    this.getView().getModel("FarewellHeaderApprMDL").setProperty("/UploadVisible", true);
                }
                else {
                    this.getView().getModel("FarewellHeaderApprMDL").setProperty("/UploadVisible", false);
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

            onActionFinalPFNo: function (oEvt) {
                var regex = /^[0-9]{8}$/,
                    sVal = oEvt.getSource();
                if (regex.test(this.getView().getModel("FarewellCreateApprMDL").getProperty("/FINAL_APPROVER_PF"))) {
                    this.getView().getModel("FarewellCreateApprMDL").setProperty("/FINAL_APPROVER_PFVs", "None");
                } else {
                    this.getView().getModel("FarewellCreateApprMDL").setProperty("/FINAL_APPROVER_PFVs", "Error");
                    sap.m.MessageBox.warning("Invalid Entry for PF Number", {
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

            //Attachment
            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.Uri);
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
                    var oPf_No = this.getView().getModel("FarewellHeaderApprMDL").getProperty("/Pernr");
                    this.slug = oPf_No + "|" + sReqId + "|" + oModelData.Attachments[k].FileContent.name + "|" + "Farewell";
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

            //Approve Button
            onPressApprove: function () {
                var value = "PROGRESS";
                this.onUpdateApprdata(value);
            },

            // onCreateReqValidate: function () {
            //     var ValidateFlag = false;

            //     if (this.getView().getModel("FarewellCreateApprMDL").getProperty("/FINAL_APPROVER_PF")) {
            //         this.getView().getModel("FarewellCreateApprMDL").setProperty("/FINAL_APPROVER_PFVs", "None");
            //     } else {
            //         ValidateFlag = true;
            //         this.getView().getModel("FarewellCreateApprMDL").setProperty("/FINAL_APPROVER_PFVs", "Error");
            //     }
            //     this.getView().getModel("FarewellCreateApprMDL").setProperty("/ValidateFlag", ValidateFlag);
            // },

            //Approve post/update call
            onUpdateApprdata: function (value) {

                this.getView().byId("idFApproveBtn").setEnabled(false);
                var oFarewellApprData = {};

                oFarewellApprData.Reqid = this.Headerdata[0].Reqid;
                oFarewellApprData.Pernr = this.Headerdata[0].Pernr;
                oFarewellApprData.ClaimType = this.Headerdata[0].ClaimType;
                oFarewellApprData.Name = this.Headerdata[0].Name;
                oFarewellApprData.AccountNo = this.Headerdata[0].AccountNo;
                oFarewellApprData.CadreName = this.Headerdata[0].CadreName;
                oFarewellApprData.ZoneName = this.Headerdata[0].ZoneName;
                oFarewellApprData.BranchName = this.Headerdata[0].BranchName;
                oFarewellApprData.Zposition = this.Headerdata[0].Zposition;
                oFarewellApprData.ZClaimdate = this.Headerdata[0].ZClaimdate;
                oFarewellApprData.ZretirementDate = this.Headerdata[0].ZretirementDate;
                oFarewellApprData.EligibleAmt = this.Headerdata[0].EligibleAmt;
                oFarewellApprData.Zdesc = this.Headerdata[0].Zdesc;
                oFarewellApprData.ZbillAmt = this.Headerdata[0].ZbillAmt;
                oFarewellApprData.ZbillDate = this.Headerdata[0].ZbillDate;
                oFarewellApprData.ZpayAccNo = this.Headerdata[0].ZpayAccNo;
                oFarewellApprData.ZuploadDoc = this.Headerdata[0].ZuploadDoc;
                oFarewellApprData.Zdeclaration = this.Headerdata[0].Zdeclaration;
                oFarewellApprData.ZsanctionAmt = this.Headerdata[0].ZsanctionAmt;
                oFarewellApprData.FinalApproverPf = this.getView().getModel("FarewellCreateApprMDL").getProperty("/FINAL_APPROVER_PF");
                oFarewellApprData.ClaimStatus = value;
                oFarewellApprData.RejectReason = "";

                // this.onCreateReqValidate();
                // if (this.getView().getModel("FarewellCreateApprMDL").getProperty("/ValidateFlag")) {
                //     this.getView().byId("idFApproveBtn").setEnabled(false);
                // 	return;
                // }

                var oBackEndModel = this.getOwnerComponent().getModel("FarewellApprOData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/FarewellSet(Reqid='" + this.Headerdata[0].Reqid + "',Pernr='" + this.Headerdata[0].Pernr + "',ztype='A',Other_Pernr='')", oFarewellApprData, {
                    success: jQuery.proxy(this._fupdateApprSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError1, this)
                });


            },

            _fupdateApprSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "204") {
                    sap.ui.core.BusyIndicator.hide();

                    that.onStartUpload(); // upload doc

                    that.getView().byId("idFApproveBtn").setEnabled(true);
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
                that.getView().byId("idFApproveBtn").setEnabled(true);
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

            //Reject Button
            onPressReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Reject Farewell',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Farewell',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 100,
                            showExceededText: true
                        })
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Reject,
                        text: 'Reject',
                        press: function () {
                            self._sAprComments = sap.ui.getCore().byId('rejectDialogTextarea').getValue();

                            if (self._sAprComments.trim() === "") {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("Error");
                            } else {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("None");
                                oDialog.close();
                                self.onPressRejectcall(self._sAprComments);
                            }
                        }
                    }),
                    endButton: new Button({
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

            onPressRejectcall: function (rejecttxt) {

                var oFarewellApprData_Rej = {};

                oFarewellApprData_Rej.Reqid = this.Headerdata[0].Reqid;
                oFarewellApprData_Rej.Pernr = this.Headerdata[0].Pernr;
                oFarewellApprData_Rej.ClaimType = this.Headerdata[0].ClaimType;
                oFarewellApprData_Rej.Name = this.Headerdata[0].Name;
                oFarewellApprData_Rej.AccountNo = this.Headerdata[0].AccountNo;
                oFarewellApprData_Rej.CadreName = this.Headerdata[0].CadreName;
                oFarewellApprData_Rej.ZoneName = this.Headerdata[0].ZoneName;
                oFarewellApprData_Rej.BranchName = this.Headerdata[0].BranchName;
                oFarewellApprData_Rej.Zposition = this.Headerdata[0].Zposition;
                oFarewellApprData_Rej.ZClaimdate = this.Headerdata[0].ZClaimdate;
                oFarewellApprData_Rej.ZretirementDate = this.Headerdata[0].ZretirementDate;
                oFarewellApprData_Rej.EligibleAmt = this.Headerdata[0].EligibleAmt;
                oFarewellApprData_Rej.Zdesc = this.Headerdata[0].Zdesc;
                oFarewellApprData_Rej.ZbillAmt = this.Headerdata[0].ZbillAmt;
                oFarewellApprData_Rej.ZbillDate = this.Headerdata[0].ZbillDate;
                oFarewellApprData_Rej.ZpayAccNo = this.Headerdata[0].ZpayAccNo;
                oFarewellApprData_Rej.ZuploadDoc = this.Headerdata[0].ZuploadDoc;
                oFarewellApprData_Rej.Zdeclaration = this.Headerdata[0].Zdeclaration;
                oFarewellApprData_Rej.ZsanctionAmt = this.Headerdata[0].ZsanctionAmt;
                oFarewellApprData_Rej.FinalApproverPf = this.getView().getModel("FarewellCreateApprMDL").getProperty("/FINAL_APPROVER_PF");
                oFarewellApprData_Rej.ClaimStatus = "REJECT";
                oFarewellApprData_Rej.RejectReason = rejecttxt;

                // this.onCreateReqValidate();
                // if (this.getView().getModel("FarewellCreateApprMDL").getProperty("/ValidateFlag")) {
                //     this.getView().byId("idFApproveBtn").setEnabled(false);
                // 	return;
                // }

                var oBackEndModel = this.getOwnerComponent().getModel("FarewellApprOData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/FarewellSet(Reqid='" + this.Headerdata[0].Reqid + "',Pernr='',ztype='A',Other_Pernr='')", oFarewellApprData_Rej, {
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