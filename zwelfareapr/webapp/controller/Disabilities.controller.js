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
        "sap/m/upload/Uploader",
    ],

    /**
    * @param {typeof sap.ui.core.mvc.Controller} Controller
    */

    function (Controller, JSONModel, History, Filter, FilterOperator, Dialog, Label, Text, TextArea, Button, MessageToast, MessageBox, MobileLibrary, UploadCollectionParameter, Uploader) {
        "use strict";
        var that, DisabilitiesLocalMDL, sReqId, sPernr, oServiceModel, oBillsModel;
        return Controller.extend("zwelfareapr.controller.Disabilities", {
            onInit: function () {
                // IOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idDiFooterToolbar");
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
                                    id: "idDiBtnApprove",
                                    press: this.onPressApprove.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject",
                                    type: "Reject",
                                    id: "idDiBtnReject",
                                    visible: true,
                                    press: this.onPressReject.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute('disabilities').attachPatternMatched(this._onObjectMatched, this);
            },
            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },
            _onObjectMatched: function (oEvent) {
                that = this;

                // Local Model
                DisabilitiesLocalMDL = new JSONModel([]);
                this.getView().setModel(DisabilitiesLocalMDL, "DisabilitiesLocalMDL");

                //Attached Bills
                var AttachModel = new sap.ui.model.json.JSONModel([]);
                // AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

                //Attachment for 3rd approver
                var obj = {
                    "Attachments": []
                };

                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "AttachData");
                oServiceModel = this.getOwnerComponent().getModel("DisabilitiesOData");

                oBillsModel = new JSONModel([]);
                this.getView().setModel(oBillsModel, "oBillsModel");

                sReqId = oEvent.getParameter('arguments').RequestId,
                    sPernr = oEvent.getParameter('arguments').PfNo;

                this.Headerdata = [];

                this.getView().getModel("DisabilitiesLocalMDL").setProperty("/ApproverAttachment", false);

                var oBackEndModel = this.getOwnerComponent().getModel("DisabilitiesOData");
                sap.ui.core.BusyIndicator.show();
                oBackEndModel.read("/HEADERSet(ReqId='" + sReqId + "',PfNumber='" + sPernr + "',Otherpernr='')", {
                    urlParameters: {
                        "$expand": "BillsSet,ATTACHMENTSet,ClaimHistorySet"
                    },
                    success: (this._fGetDisabilitiesItemSetSuccess),
                    error: (this._fBackEndInvocationError)
                });
            },

            _fGetDisabilitiesItemSetSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("DisabilitiesLocalMDL").setData(oData);

                that.Headerdata.push(oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("DisabilitiesLocalMDL").getProperty("/PfNumber");
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("DisabilitiesLocalMDL").setProperty("/PfNumber", HeaderPF);

                //Attachment
                that.getView().getModel("AttachModel").setData(oData.ATTACHMENTSet.results);
                that.getView().getModel("AttachModel").updateBindings();

                that.getView().getModel("oBillsModel").setData(oData.BillsSet.results);
                that.getView().getModel("oBillsModel").updateBindings();

                that.getView().getModel("DisabilitiesLocalMDL").setProperty("/UploadVisible", false);
                that._getUploadDoc();

                if (oData.CurrentApprovalLevel === "3") {
                    that.getView().getModel("DisabilitiesLocalMDL").setProperty("/ApproverAttachment", true);
                    that.getView().byId("idSan").setVisible(true);
                } else {
                    that.getView().getModel("DisabilitiesLocalMDL").setProperty("/ApproverAttachment", false);
                    that.getView().byId("idSan").setVisible(false);
                }

                if (oData.SanctionedApproverPf == "00000000") {
                    that.getView().getModel("DisabilitiesLocalMDL").setProperty("/SanctionedApproverPf", "");
                } else {
                    that.getView().getModel("DisabilitiesLocalMDL").setProperty("/SanctionedApproverPf", oData.SanctionedApproverPf);
                }


            },

            _getUploadDoc: function () {
                var olevel = this.getView().getModel("DisabilitiesLocalMDL").getProperty("/CurrentApprovalLevel");
                if (olevel == 3) {
                    this.getView().getModel("DisabilitiesLocalMDL").setProperty("/UploadVisible", true);

                }
                else {
                    this.getView().getModel("DisabilitiesLocalMDL").setProperty("/UploadVisible", false);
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

                var obj = {
                    "FileContent": fileContent,
                    "FileID": Math.floor(Math.random() * 143143)
                };
                // oModelData.Attachments = []; //Not allowing multiple file upload
                oModelData.Attachments.push(obj);
            },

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
                    var oPf_No = this.getView().getModel("DisabilitiesLocalMDL").getProperty("/Pernr");
                    this.slug = oPf_No + "|" + sReqId + "|" + oModelData.Attachments[k].FileContent.name + "|" + "Disabilities";
                    var e = {
                        "x-csrf-token": this.token,
                        slug: this.slug
                    };
                    sap.ui.core.BusyIndicator.show(0);
                    jQuery.ajax({
                        type: "POST",
                        url: oServiceModel.sServiceUrl + "/ATTACHMENTSet",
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
                this.getView().byId("idDiBtnApprove").setEnabled(false);
                var oDISHeadData = {};

                // Header Data
                oDISHeadData.ReqId = this.Headerdata[0].ReqId;
                oDISHeadData.PfNumber = this.Headerdata[0].PfNumber;
                oDISHeadData.Otherpernr = this.Headerdata[0].Otherpernr;
                oDISHeadData.Name = this.Headerdata[0].Name;
                oDISHeadData.CadreName = this.Headerdata[0].CadreName;
                oDISHeadData.ZoneName = this.Headerdata[0].ZoneName;
                oDISHeadData.BranchName = this.Headerdata[0].BranchName;
                oDISHeadData.AccountNo = this.Headerdata[0].AccountNo;
                oDISHeadData.SanctionDate3 = this.Headerdata[0].SanctionDate3;
                oDISHeadData.Eligibilty = this.Headerdata[0].Eligibilty;
                oDISHeadData.DisabilityStatus = this.Headerdata[0].DisabilityStatus;
                oDISHeadData.SanctionedAmt = this.Headerdata[0].SanctionedAmt;
                oDISHeadData.Remark = this.getView().getModel("DisabilitiesLocalMDL").getProperty("/Remark");


                //    oDISHeadData.BillsSet = this.Headerdata[0].BillsSet;

                oDISHeadData.INSTRUMENT = this.Headerdata[0].INSTRUMENT;
                oDISHeadData.InstrumentName = this.Headerdata[0].InstrumentName;
                oDISHeadData.BILLNO = this.Headerdata[0].BILLNO;
                oDISHeadData.BillDate = this.Headerdata[0].BillDate;
                oDISHeadData.Amount = this.Headerdata[0].Amount;
                oDISHeadData.SanctionedApproverPf = this.Headerdata[0].SanctionedApproverPf;


                oDISHeadData.ClaimStatus = value;
                oDISHeadData.RejectReason = "";

                var odummy = "";

                var oBackEndModel = this.getOwnerComponent().getModel("DisabilitiesOData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/HEADERSet(ReqId='" + this.Headerdata[0].ReqId + "',PfNumber='" + this.Headerdata[0].PfNumber + "',Otherpernr='" + odummy + "')", oDISHeadData, {
                    success: (this._fupdateApprSuccess),
                    error: (this._fBackEndInvocationError1)
                });
            },

            _fupdateApprSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "204") {

                    that.onStartUpload(); //upload Attachment

                    that.getView().byId("idDiBtnApprove").setEnabled(true);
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
                that.getView().byId("idDiBtnApprove").setEnabled(true);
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
                    title: 'Reject Aid to Employees with Disabilities',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Aid to Employees with Disabilities',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 250,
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
                var oDISHeadData_Rej = {}, odummy = "";

                // Header Data
                oDISHeadData_Rej.ReqId = this.Headerdata[0].ReqId;
                oDISHeadData_Rej.PfNumber = this.Headerdata[0].PfNumber;
                oDISHeadData_Rej.Otherpernr = this.Headerdata[0].Otherpernr;
                oDISHeadData_Rej.Name = this.Headerdata[0].Name;
                oDISHeadData_Rej.CadreName = this.Headerdata[0].CadreName;
                oDISHeadData_Rej.ZoneName = this.Headerdata[0].ZoneName;
                oDISHeadData_Rej.BranchName = this.Headerdata[0].BranchName;
                oDISHeadData_Rej.AccountNo = this.Headerdata[0].AccountNo;
                oDISHeadData_Rej.SanctionDate3 = this.Headerdata[0].SanctionDate3;
                oDISHeadData_Rej.Eligibilty = this.Headerdata[0].Eligibilty;
                oDISHeadData_Rej.DisabilityStatus = this.Headerdata[0].DisabilityStatus;
                oDISHeadData_Rej.SanctionedAmt = this.Headerdata[0].SanctionedAmt;


                // oDISHeadData_Rej.BillsSet = this.Headerdata[0].BillsSet;

                oDISHeadData_Rej.INSTRUMENT = this.Headerdata[0].INSTRUMENT;
                oDISHeadData_Rej.InstrumentName = this.Headerdata[0].InstrumentName;
                oDISHeadData_Rej.BILLNO = this.Headerdata[0].BILLNO;
                oDISHeadData_Rej.BillDate = this.Headerdata[0].BillDate;
                oDISHeadData_Rej.Amount = this.Headerdata[0].Amount;
                oDISHeadData_Rej.Remark = this.Headerdata[0].Remark;

                oDISHeadData_Rej.ClaimStatus = "R";
                oDISHeadData_Rej.RejectReason = rejecttxt;

                var oBackEndModel = this.getOwnerComponent().getModel("DisabilitiesOData");
                oBackEndModel.setUseBatch(false);

                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/HEADERSet(ReqId='" + this.Headerdata[0].ReqId + "',PfNumber='" + this.Headerdata[0].PfNumber + "',Otherpernr='" + odummy + "')", oDISHeadData_Rej, {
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
    }
);