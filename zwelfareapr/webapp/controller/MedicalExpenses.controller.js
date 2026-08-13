sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/routing/History",
    "sap/ui/core/format/DateFormat",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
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
    function (Controller, JSONModel, History, DateFormat, Filter, FilterOperator, MessageBox, MessageToast, Dialog, Label, Text, TextArea, Button, MobileLibrary) {
        "use strict";
        var that, MedicalExpensesLocalMDL, sflag, sReqId, sPernr, oServiceModel, Zyflag, ApprPFNo;
        return Controller.extend("zwelfareapr.controller.MedicalExpenses", {
            onInit: function () {
                // IOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idMEFooterToolbar");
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
                                    id: "idMEBtnApprove",
                                    press: this.onPressApprove.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject",
                                    type: "Reject",
                                    id: "idMEBtnReject",
                                    visible: true,
                                    press: this.onPressReject.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute('MedicalExpenses').attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },

            _onObjectMatched: function (oEvent) {
                that = this;

                //Local Model
                MedicalExpensesLocalMDL = new JSONModel([]);
                this.getView().setModel(MedicalExpensesLocalMDL, "MedicalExpensesLocalMDL");
                MedicalExpensesLocalMDL.setSizeLimit("10000");


                //Attachment Bills
                var AttachModel = new sap.ui.model.json.JSONModel([]);
                //    AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

                //Attachment for 3rd approver
                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel("MEOData");

                sReqId = oEvent.getParameter('arguments').RequestId;
                sPernr = oEvent.getParameter('arguments').PfNo;
                ApprPFNo = oEvent.getParameter('arguments').ApprPFNo;

                sflag = "A";


                this.Headerdata = [];

                this.getView().getModel("MedicalExpensesLocalMDL").setProperty("/ApproverAttachment", false);

                var oBackEndModel = this.getOwnerComponent().getModel("MEOData");
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.read("/HeaderSet(RequestId='" + sReqId + "',Pernr='',Zflag='" + sflag + "',OtherPernr='" + ApprPFNo + "',MajorTreatment='',SelfDependent='')", {
                    urlParameters: {
                        "$expand": "Navi_HeaderAttach"
                    },
                    success: (that._fGetMedicalExpensesItemSetSuccess),
                    error: (that._fBackEndInvocationError)
                });


            },


            _fGetMedicalExpensesItemSetSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("MedicalExpensesLocalMDL").setData(oData);

                that.Headerdata.push(oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("MedicalExpensesLocalMDL").getProperty("/Pernr");
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("MedicalExpensesLocalMDL").setProperty("/Pernr", HeaderPF);

                that.getView().getModel("AttachModel").setData(oData.Navi_HeaderAttach.results);
                that.getView().getModel("AttachModel").updateBindings();

                that.getView().getModel("MedicalExpensesLocalMDL").setProperty("/UploadVisible", false);
                that._getUploadDoc();


                if (oData.ApprovalLevel == "3") {
                    that.getView().getModel("MedicalExpensesLocalMDL").setProperty("/ApproverAttachment", true);
                    that.getView().byId("idSan").setVisible(true);

                } else {
                    that.getView().getModel("MedicalExpensesLocalMDL").setProperty("/ApproverAttachment", false);
                    that.getView().byId("idSan").setVisible(false);

                }
                if (oData.Zyflag == "") {
                    that.getView().byId("idAccntnumlbl").setVisible(false);
                    that.getView().byId("idAccntnum").setVisible(false);
                }
                else {
                    that.getView().byId("idAccntnumlbl").setVisible(true);
                    that.getView().byId("idAccntnum").setVisible(true);
                }
            },

            onChangeAccNo: function (oEvent) {
                debugger;
                var regex = /^[0-9]{11,11}$/;
                // sVal = oEvent.getSource();
                if (regex.test(this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/ZdebAccno"))) {
                    // this.getView().getModel("MedicalExpensesLocalMDL").setProperty("/ZdebAccnoVs", "None");
                } else {
                    // this.getView().getModel("MedicalExpensesLocalMDL").setProperty("/ZdebAccnoVs", "Error");
                    sap.m.MessageBox.warning("Invalid Entry for Account No");
                }
            },
            _getUploadDoc: function () {
                var olevel = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/LevelsOfApproval");
                if (olevel == 3) {
                    this.getView().getModel("MedicalExpensesLocalMDL").setProperty("/UploadVisible", true);

                }
                else {
                    this.getView().getModel("MedicalExpensesLocalMDL").setProperty("/UploadVisible", false);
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

            //Bills Attachment
            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.Uri);

            },

            // onCreateAppvalidate: function () {
            //     var flag = false;

            //     ["idAccntnum"].every(function (item) {
            //         if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == "") {
            //             that.getView().byId(item).setValueState("Error");
            //             var sMessage = that.oResourceBundle.getText("Enter Account before submit");
            //             var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
            //             sap.m.MessageBox.error(
            //                 sMessage, {
            //                 styleClass: bCompact ? "sapUiSizeCompact" : ""
            //             });
            //             flag = true;
            //             return false;
            //         } else {
            //             return true;
            //         }
            //     })
            //     if (!flag) {
            //         return true;
            //     }
            // },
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
                    var oPf_No = this.getView().getModel("MedicalExpensesLocalMDL").getProperty("/Pernr");
                    this.slug = oPf_No + "|" + sReqId + "|" + oModelData.Attachments[k].FileContent.name;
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
                // var value = "Progress";
                var value = "APPROVE";
                this.onUpdateApprdata(value);
            },

            //Approve post/update call
            onUpdateApprdata: function (value) {
                this.getView().byId("idMEBtnApprove").setEnabled(false);

                var oMEHeadData = {};
                if ((this.getView().byId("idAccntnum").getValue().length < 11 || this.getView().byId("idAccntnum").getValue().length > 11) && this.getView().byId("idAccntnum").getVisible()) {
                    sap.m.MessageBox.error("Please check the Account Number while Approving the request");
                    this.getView().byId("idMEBtnApprove").setEnabled(true);
                }
                else {
                    //Header Data
                    oMEHeadData.RequestId = this.Headerdata[0].RequestId;
                    oMEHeadData.Pernr = this.Headerdata[0].Pernr;
                    oMEHeadData.OtherPernr = this.Headerdata[0].OtherPernr;
                    oMEHeadData.Plans = this.Headerdata[0].Plans;
                    oMEHeadData.Ename = this.Headerdata[0].Ename;
                    oMEHeadData.ZcadreText = this.Headerdata[0].ZcadreText;
                    oMEHeadData.ZzoneText = this.Headerdata[0].ZzoneText;
                    oMEHeadData.ZbranchText = this.Headerdata[0].ZbranchText;
                    oMEHeadData.Plans = this.Headerdata[0].Plans;
                    oMEHeadData.Accountno = this.Headerdata[0].Accountno;
                    oMEHeadData.Eligibleamount = this.Headerdata[0].Eligibleamount;
                    oMEHeadData.ClaimDate = this.Headerdata[0].ClaimDate;
                    oMEHeadData.BillsDate = this.Headerdata[0].BillsDate;
                    oMEHeadData.TotalExpenditure = this.Headerdata[0].TotalExpenditure;
                    oMEHeadData.ClaimAmt = this.Headerdata[0].ClaimAmt;
                    oMEHeadData.Remarks = this.Headerdata[0].Remarks;
                    oMEHeadData.SanctionedApproverPf = this.getView().byId("idSan").getValue();
                    oMEHeadData.ZdebAccno = this.getView().byId("idAccntnum").getValue();
                    oMEHeadData.SanctionAmt = this.getView().byId("idSanAmt").getValue();

                    oMEHeadData.ClaimStatus = value;
                    oMEHeadData.RejectionReason = "";

                    var oBackEndModel = this.getOwnerComponent().getModel("MEOData");
                    oBackEndModel.setUseBatch(false);
                    sap.ui.core.BusyIndicator.show(0);

                    oBackEndModel.update(
                        "/HeaderSet(RequestId='" + this.Headerdata[0].RequestId + "',Pernr='" + this.Headerdata[0].Pernr + "',OtherPernr='',Zflag='A',MajorTreatment='',SelfDependent='')", oMEHeadData, {
                        success: jQuery.proxy(this._fupdateApprSuccess, this),
                        error: jQuery.proxy(this._fBackEndInvocationError1, this)
                    });
                }

            },

            _fupdateApprSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "204") {

                    that.onStartUpload(); // upload doc

                    that.getView().byId("idMEBtnApprove").setEnabled(true);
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
                that.getView().byId("idMEBtnApprove").setEnabled(true);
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
                var that = this;
                var oView = that.getView();
                var oDialog = new sap.m.Dialog({
                    title: 'Reject Medical Expenses',
                    type: 'Message',
                    content: [
                        new sap.m.Label({
                            text: 'Reject Medical Expenses',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new sap.m.TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 250,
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

                var oMEHeadData_Rej = {}, odummy = "";

                //Header Data

                oMEHeadData_Rej.RequestId = this.Headerdata[0].RequestId;
                oMEHeadData_Rej.Pernr = this.Headerdata[0].Pernr;
                oMEHeadData_Rej.OtherPernr = this.Headerdata[0].OtherPernr;
                oMEHeadData_Rej.Ename = this.Headerdata[0].Ename;
                oMEHeadData_Rej.ZcadreText = this.Headerdata[0].ZcadreText;
                oMEHeadData_Rej.ZzoneText = this.Headerdata[0].ZzoneText;
                oMEHeadData_Rej.ZbranchText = this.Headerdata[0].ZbranchText;
                oMEHeadData_Rej.Plans = this.Headerdata[0].Plans;
                oMEHeadData_Rej.Accountno = this.Headerdata[0].Accountno;
                oMEHeadData_Rej.Eligibleamount = this.Headerdata[0].Eligibleamount;
                oMEHeadData_Rej.ClaimDate = this.Headerdata[0].ClaimDate;
                oMEHeadData_Rej.BillsDate = this.Headerdata[0].BillsDate;
                oMEHeadData_Rej.TotalExpenditure = this.Headerdata[0].TotalExpenditure;
                oMEHeadData_Rej.ClaimAmt = this.Headerdata[0].ClaimAmt;
                oMEHeadData_Rej.Remarks = this.Headerdata[0].Remarks;
                oMEHeadData_Rej.SanctionedApproverPf = this.getView().byId("idSan").getValue();
                oMEHeadData_Rej.ZdebAccno = this.getView().byId("idAccntnum").getValue();
                oMEHeadData_Rej.SanctionAmt = this.getView().byId("idSanAmt").getValue();

                oMEHeadData_Rej.ClaimStatus = "Rejected";
                oMEHeadData_Rej.RejectionReason = rejecttxt;

                var oBackEndModel = this.getOwnerComponent().getModel("MEOData");
                oBackEndModel.setUseBatch(false);

                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/HeaderSet(RequestId='" + this.Headerdata[0].RequestId + "',Pernr='" + this.Headerdata[0].Pernr + "',OtherPernr='" + odummy + "',Zflag='A',MajorTreatment='',SelfDependent='')", oMEHeadData_Rej, {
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