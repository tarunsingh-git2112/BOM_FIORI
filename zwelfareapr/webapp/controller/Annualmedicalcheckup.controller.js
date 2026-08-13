sap.ui.define(
    [
        "sap/ui/core/mvc/Controller",
        "sap/ui/model/json/JSONModel",
        "sap/ui/core/routing/History",
        "sap/ui/model/Filter",
        "sap/ui/model/FilterOperator",
        "sap/m/Dialog",
        "sap/m/Label",
        "sap/m/Text",
        "sap/m/TextArea",
        "sap/m/Button",
        "sap/m/MessageToast",
        "sap/m/MessageBox",
        "sap/m/library",
        "sap/m/UploadCollectionParameter",
        "sap/ui/comp/valuehelpdialog/ValueHelpDialog"
    ],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, History, Filter, FilterOperator, Dialog, Label, Text, TextArea, Button, MessageToast, MessageBox, MobileLibrary, UploadCollectionParameter) {
        "use strict";
        var that, AnnualmedicalcheckupLocalMDL, sReqId, sPernr, sdummy, sOthersPernr, oServiceModel, oBillsModel;
        return Controller.extend("zwelfareapr.controller.Annualmedicalcheckup", {
            onInit: function () {
                // IOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idAMFooterToolbar");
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
                                    id: "idAMBtnApprove",
                                    press: this.onPressApprove.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject",
                                    type: "Reject",
                                    id: "idAMBtnReject",
                                    visible: true,
                                    press: this.onPressReject.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute('annualmedicalcheckup').attachPatternMatched(this._onObjectMatched, this);
            },
            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },
            _onObjectMatched: function (oEvent) {
                that = this;

                // Local Model
                AnnualmedicalcheckupLocalMDL = new JSONModel([]);
                this.getView().setModel(AnnualmedicalcheckupLocalMDL, "AnnualmedicalcheckupLocalMDL");

                //Attached Bills
                var AttachModel = new sap.ui.model.json.JSONModel([]);
                AttachModel.setData([]);
                this.Headerdata = [];
                this.getView().setModel(AttachModel, "AttachModel");

                //Attachment for 3rd approver
                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "AttachData");
                oServiceModel = this.getOwnerComponent().getModel("AnnualmedicalcheckupOData");


                oBillsModel = new JSONModel([]);
                this.getView().setModel(oBillsModel, "oBillsModel");

                sReqId = oEvent.getParameter('arguments').RequestId,
                    sPernr = oEvent.getParameter('arguments').PfNo;
                sdummy = "";

                // this.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/ApproverAttachment", false);
                this.getView().byId("SAPfNoLbl").setVisible(false);
                this.getView().byId("SAPfNo").setVisible(false);
                this.getView().byId("idMessageupload").setVisible(false);
                this.getView().byId("UploadCollection").setVisible(false);


                // var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                // sPernr = fnGetuser.substring(2, 7);               
                // sPernr = "35572";                
                // sPernr = "23611";
                // sPernr = "25646";
                // sOthersPernr = "";

                var oBackEndModel = this.getOwnerComponent().getModel("AnnualmedicalcheckupOData");
                // sap.ui.core.BusyIndicator.show();

                // oBackEndModel.read("/HeaderSet(ReqId='" + sReqId + "',PfNumber='" + sPernr + "',Year='" + sdummy + "',Otherpernr='')", {
                oBackEndModel.read("/HeaderSet(ReqId='" + sReqId + "',PfNumber='" + sPernr + "',Otherpernr='" + sdummy + "',Year='" + sdummy + "')", {
                    urlParameters: {
                        "$expand": "Bills,Attachment,ClaimHistory"
                    },
                    success: (that._fGetAnnualItemSetSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetAnnualItemSetSuccess: function (oData) {
                // sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AnnualmedicalcheckupLocalMDL").setData(oData);

                that.Headerdata.push(oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("AnnualmedicalcheckupLocalMDL").getProperty("/PfNumber");
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("AnnualmedicalcheckupLocalMDL").setProperty("/PfNumber", HeaderPF);

                //Attachment
                that.getView().getModel("AttachModel").setData(oData.Attachment.results);
                that.getView().getModel("AttachModel").updateBindings();

                that.getView().getModel("oBillsModel").setData(oData.Bills.results);
                that.getView().getModel("oBillsModel").updateBindings();

                if (oData.ApproverLevel === "3") {
                    that.getView().byId("SAPfNoLbl").setVisible(true);
                    that.getView().byId("SAPfNo").setVisible(true);
                    that.getView().byId("idMessageupload").setVisible(true);
                    that.getView().byId("UploadCollection").setVisible(true);
                } else {
                    that.getView().byId("SAPfNoLbl").setVisible(false);
                    that.getView().byId("SAPfNo").setVisible(false);
                    that.getView().byId("idMessageupload").setVisible(false);
                    that.getView().byId("UploadCollection").setVisible(false);
                }



            },

            _fBackEndInvocationError: function (oData, response) {
                // sap.ui.core.BusyIndicator.hide();
                // that.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/SubmitEnable", true);
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            // Bills Attached
            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.Uri);
            },

            // Attachment
            onAttachmentPress: function (oEvent) {
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                // oEvent.getSource().removeAllItems(); //Not allowing multiple file upload

                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
                //  MessageToast.show("Event change triggered");
                var oModel = this.getView().getModel("AttachData");
                var oModelData = oModel.getData();

                //files with same name - not allowed
                // var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                // var uploadedFileNam = fileContent.name;
                // var UI_items = oEvent.getSource().getItems();
                // for (var a = 0; a < UI_items.length; a++) {
                //     if (uploadedFileNam == UI_items[a].getFileName()) {
                //         var msg = "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                //         MessageBox.success(msg, {
                //             title: "Information"
                //         });
                //         oEvent.getSource().removeItem(a);
                //         return;
                //     }
                // }

                var obj = {
                    "FileContent": fileContent,
                    "FileID": Math.floor(Math.random() * 143143)
                };
                // oModelData.Attachments = []; //Not allowing multiple file upload
                oModelData.Attachments.push(obj);
            },
            //     sap.m.MessageToast.show("File Selected");
            //     // For Files to base64 string array-----
            //     //	var j = 0;
            //     //	var filedata = [];
            //     var excelContent = [];
            //     // that = this;
            //     if (window.File && window.FileReader && window.FileList && window.Blob) {
            //         // var viewId = this.getView().getId();
            //         // var b = document.getElementById(viewId + "--UploadCollection");
            //         //	b.addEventListener('change', handleFileSelect, false);
            //         this.handleFileSelect(oEvent);
            //     } else {
            //         //alert('The File APIs are not fully supported in this browser.');
            //     }
            // },

            onFileDeleted: function (oEvent) {
                MessageToast.show("Event fileDeleted triggered");
            },

            //File length exceeds
            onFilenameLengthExceed: function () {
                MessageToast.show("Maximum characters of length 50 is allowed for file name");
            },

            onStartUpload: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";

                var UI_items = oUploadCollection.getItems();
                var oModelData = this.getView().getModel("AttachData").getData();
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
                var oModel = this.getView().getModel("AttachData");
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
                    var oPf_No = this.getView().getModel("AnnualmedicalcheckupLocalMDL").getProperty("/PfNumber");
                    this.slug = oPf_No + "|" + sReqId + "|" + oModelData.Attachments[k].FileContent.name;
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
                            that.getView().getModel("AttachData").refresh(true);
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


            //Approve Button
            onPressApprove: function () {
                var value = "A";
                this.onUpdateApprdata(value);
            },

            //Approve post/update call
            onUpdateApprdata: function (value) {
                this.getView().byId("idAMBtnApprove").setEnabled(false);
                var oAMCHeadData = {};

                //Header Data
                oAMCHeadData.ReqId = this.Headerdata[0].ReqId;
                oAMCHeadData.PfNumber = this.Headerdata[0].PfNumber;
                oAMCHeadData.Otherpernr = this.Headerdata[0].Otherpernr;
                oAMCHeadData.Name = this.Headerdata[0].Name;
                oAMCHeadData.CadreName = this.Headerdata[0].CadreName;
                oAMCHeadData.ZoneName = this.Headerdata[0].ZoneName;
                oAMCHeadData.BranchName = this.Headerdata[0].BranchName;
                oAMCHeadData.AccountNo = this.Headerdata[0].AccountNo;
                oAMCHeadData.BalAmount = this.Headerdata[0].BalAmount;
                oAMCHeadData.ClaimDate = this.Headerdata[0].ClaimDate;
                oAMCHeadData.Eligibilty = this.Headerdata[0].Eligibilty;
                oAMCHeadData.Amount = this.Headerdata[0].Amount;
                oAMCHeadData.ClaimStatus = value;
                oAMCHeadData.RejectReason = "";
                oAMCHeadData.Self = this.Headerdata[0].Self;
                oAMCHeadData.Spouse = this.Headerdata[0].Spouse;
                oAMCHeadData.SelfBillAmt = this.Headerdata[0].SelfBillAmt;
                oAMCHeadData.SpouseBillAmt = this.Headerdata[0].SpouseBillAmt;
                oAMCHeadData.SelfDate = this.Headerdata[0].SelfDate;
                oAMCHeadData.SpouseDate = this.Headerdata[0].SpouseDate;
                oAMCHeadData.ClaimanantName = this.Headerdata[0].ClaimanantName;
                oAMCHeadData.DateOfBills = this.Headerdata[0].DateOfBills;
                oAMCHeadData.Error = this.Headerdata[0].Error;
                oAMCHeadData.ReqStatus = this.Headerdata[0].ReqStatus;
                oAMCHeadData.SelfRemark = this.Headerdata[0].SelfRemark;
                oAMCHeadData.SpouseRemark = this.Headerdata[0].SpouseRemark;
                oAMCHeadData.SanctionedApprover = this.Headerdata[0].SanctionedApprover;


                var odummy = "";

                var oBackEndModel = this.getOwnerComponent().getModel("AnnualmedicalcheckupOData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/HeaderSet(ReqId='" + this.Headerdata[0].ReqId + "',PfNumber='" + this.Headerdata[0].PfNumber + "',Otherpernr='" + odummy + "',Year='" + this.Headerdata[0].Year + "')", oAMCHeadData, {
                    success: (this._fupdateApprSuccess),
                    error: (this._fBackEndInvocationError1)
                });

            },

            _fupdateApprSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "204") {

                    that.onStartUpload(); //upload Attachment

                    that.getView().byId("idAMBtnApprove").setEnabled(true);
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
                that.getView().byId("idAMBtnApprove").setEnabled(true);
                sap.m.MessageToast.show("Error");
                var sMsg;
                if (JSON.parse(oData.responseText)) {
                    // sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                    sMsg = JSON.parse(oData.responseText).error.message.value;
                } else {
                    sMsg = oData.responseText;
                }

                sap.m.MessageBox.error(sMsg, {
                    title: "Error",
                    actions: [sap.m.MessageBox.Action.OK],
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
                    title: 'Reject Annual medical checkup',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Annual medical checkup',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 180,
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
                var oAMCHeadData_Rej = {}, odummy = "";

                //Header Data
                oAMCHeadData_Rej.ReqId = this.Headerdata[0].ReqId;
                oAMCHeadData_Rej.PfNumber = this.Headerdata[0].PfNumber;
                oAMCHeadData_Rej.Otherpernr = this.Headerdata[0].Otherpernr;
                oAMCHeadData_Rej.Name = this.Headerdata[0].Name;
                oAMCHeadData_Rej.CadreName = this.Headerdata[0].CadreName;
                oAMCHeadData_Rej.ZoneName = this.Headerdata[0].ZoneName;
                oAMCHeadData_Rej.BranchName = this.Headerdata[0].BranchName;
                oAMCHeadData_Rej.AccountNo = this.Headerdata[0].AccountNo;
                oAMCHeadData_Rej.BalAmount = this.Headerdata[0].BalAmount;
                oAMCHeadData_Rej.ClaimDate = this.Headerdata[0].ClaimDate;
                oAMCHeadData_Rej.Eligibilty = this.Headerdata[0].Eligibilty;
                oAMCHeadData_Rej.Amount = this.Headerdata[0].Amount;
                oAMCHeadData_Rej.ClaimStatus = "R";
                oAMCHeadData_Rej.RejectReason = rejecttxt;
                oAMCHeadData_Rej.Self = this.Headerdata[0].Self;
                oAMCHeadData_Rej.Spouse = this.Headerdata[0].Spouse;
                oAMCHeadData_Rej.SelfBillAmt = this.Headerdata[0].SelfBillAmt;
                oAMCHeadData_Rej.SpouseBillAmt = this.Headerdata[0].SpouseBillAmt;
                oAMCHeadData_Rej.SelfDate = this.Headerdata[0].SelfDate;
                oAMCHeadData_Rej.SpouseDate = this.Headerdata[0].SpouseDate;
                oAMCHeadData_Rej.ClaimanantName = this.Headerdata[0].ClaimanantName;
                oAMCHeadData_Rej.DateOfBills = this.Headerdata[0].DateOfBills;
                oAMCHeadData_Rej.Error = this.Headerdata[0].Error;
                oAMCHeadData_Rej.ReqStatus = this.Headerdata[0].ReqStatus;
                oAMCHeadData_Rej.SelfRemark = this.Headerdata[0].SelfRemark;
                oAMCHeadData_Rej.SpouseRemark = this.Headerdata[0].SpouseRemark;

                var oBackEndModel = this.getOwnerComponent().getModel("AnnualmedicalcheckupOData");
                oBackEndModel.setUseBatch(false);

                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/HeaderSet(ReqId='" + this.Headerdata[0].ReqId + "',PfNumber='" + this.Headerdata[0].PfNumber + "',Otherpernr='" + odummy + "',Year='" + this.Headerdata[0].Year + "')", oAMCHeadData_Rej, {
                    success: (this._fupdateRejSuccess),
                    error: (this._fBackEndInvocationError)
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