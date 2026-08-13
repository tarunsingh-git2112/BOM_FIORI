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
        var that, Reimcovid19LocalMDL, sReqid, sPernr, sdummy, oServiceModel;
        return Controller.extend("zwelfareapr.controller.Reimcovid19", {

            onInit() {
                this.getOwnerComponent().getRouter().getRoute('reimcovid19').attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },
            _onObjectMatched: function (oEvent) {
                that = this;

                //Local Model
                Reimcovid19LocalMDL = new JSONModel([]);
                this.getView().setModel(Reimcovid19LocalMDL, "Reimcovid19LocalMDL");


                //Attachment Bills
                var AttachModel = new sap.ui.model.json.JSONModel([]);
                // AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

                //Attachment for 3rd approver
                var obj = {
                    "Attachments": []
                };

                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel("Reimcovid19OData");

                sReqid = oEvent.getParameter('arguments').RequestId,
                    sPernr = oEvent.getParameter('arguments').PfNo,
                    sdummy = "";

                this.Headerdata = [];

                this.getView().getModel("Reimcovid19LocalMDL").setProperty("/ApproverAttachment", false);

                var oBackEndModel = this.getOwnerComponent().getModel("Reimcovid19OData");
                // sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Reqid='" + sReqid + "',Pernr='" + sPernr + "',OtherPernr='" + sdummy + "')", {
                    urlParameters: {
                        "$expand": "Attachment"
                    },
                    success: (that._fGetReimItemSetSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetReimItemSetSuccess: function (oData) {
                // sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("Reimcovid19LocalMDL").setData(oData);

                that.Headerdata.push(oData);

                var dep = that.getView().getModel("Reimcovid19LocalMDL").getProperty("/Dependent");

                if (dep == "Self") {
                    that.getView().byId("idRelShip").setVisible(false);
                }
                else if (dep == "Dependent") {
                    that.getView().byId("idRelShip").setVisible(true);
                }

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("Reimcovid19LocalMDL").getProperty("/Pernr");
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("Reimcovid19LocalMDL").setProperty("/Pernr", HeaderPF);

                //Attachment
                that.getView().getModel("AttachModel").setData(oData.Attachment.results);
                that.getView().getModel("AttachModel").updateBindings();

                that.getView().getModel("Reimcovid19LocalMDL").setProperty("/UploadVisible", false);
                that._getUploadDoc();


                if (oData.ApprovelLevel === "3") {
                    that.getView().getModel("Reimcovid19LocalMDL").setProperty("/ApproverAttachment", true);
                    that.getView().byId("idSan").setVisible(true);

                } else {
                    that.getView().getModel("Reimcovid19LocalMDL").setProperty("/ApproverAttachment", false);
                    that.getView().byId("idSan").setVisible(false);

                }
            },

            _getUploadDoc: function () {
                var olevel = this.getView().getModel("Reimcovid19LocalMDL").getProperty("/LevelsOfApproval");
                if (olevel == 3) {
                    this.getView().getModel("Reimcovid19LocalMDL").setProperty("/UploadVisible", true);

                }
                else {
                    this.getView().getModel("Reimcovid19LocalMDL").setProperty("/UploadVisible", false);
                }
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                // that.getView().getModel("CollegeFeesCreateLocalMDL").setProperty("/SubmitEnable", true);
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
                    var oPf_No = this.getView().getModel("Reimcovid19LocalMDL").getProperty("/Pernr");
                    this.slug = oPf_No + "|" + sReqid + "|" + oModelData.Attachments[k].FileContent.name + "|" + "Reimcovid19";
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

            // onSelectChange: function (oEvent) {
            //     var oUploadCollection = this.getView().byId("UploadCollection");
            //     oUploadCollection.setShowSeparators(oEvent.getParameters().selectedItem.getProperty("key"));
            // },

            //Approve Button
            onPressApprove: function () {
                var value = "A";
                this.onUpdateApprdata(value);
            },

            //Approve post/update call
            onUpdateApprdata: function (value) {
                this.getView().byId("idBtnApprove").setEnabled(false);
                var oRCHeadData = {};

                //Header Data
                oRCHeadData.Reqid = this.Headerdata[0].Reqid;
                oRCHeadData.Pernr = this.Headerdata[0].Pernr;
                oRCHeadData.OtherPernr = this.Headerdata[0].OtherPernr;
                oRCHeadData.StaffName = this.Headerdata[0].StaffName;
                oRCHeadData.CadreName = this.Headerdata[0].CadreName;
                oRCHeadData.BranchName = this.Headerdata[0].BranchName;
                oRCHeadData.ZoneName = this.Headerdata[0].ZoneName;
                oRCHeadData.AccountNo = this.Headerdata[0].AccountNo;
                oRCHeadData.EmployeeStatus = this.Headerdata[0].EmployeeStatus;
                oRCHeadData.EligibleAmount = this.Headerdata[0].EligibleAmount;
                oRCHeadData.BalanceAmount = this.Headerdata[0].BalanceAmount;
                oRCHeadData.PreviousClaims = this.Headerdata[0].PreviousClaims;
                oRCHeadData.ClaimDate = this.Headerdata[0].ClaimDate;
                oRCHeadData.DateOfBill = this.Headerdata[0].DateOfBill;
                oRCHeadData.ClaimAmount = this.Headerdata[0].ClaimAmount;
                oRCHeadData.Dependent = this.Headerdata[0].Dependent;
                oRCHeadData.Relationship = this.Headerdata[0].Relationship;
                oRCHeadData.Remarks = this.Headerdata[0].Remarks;
                oRCHeadData.SanctionedApprover = this.Headerdata[0].SanctionedApprover;

                oRCHeadData.ClaimStatus = value;
                oRCHeadData.RejectionReason = "";

                var odummy = "";

                var oBackEndModel = this.getOwnerComponent().getModel("Reimcovid19OData");
                oBackEndModel.setUseBatch(false);
                // sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/HeaderSet(Reqid='" + this.Headerdata[0].Reqid + "',Pernr='" + this.Headerdata[0].Pernr + "',OtherPernr='" + odummy + "')", oRCHeadData, {
                    success: (this._fupdateApprSuccess),
                    error: (this._fBackEndInvocationError1)
                });

            },

            _fupdateApprSuccess: function (oData, response) {
                // sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "204") {

                    that.onStartUpload(); // upload doc

                    that.getView().byId("idBtnApprove").setEnabled(true);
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
                that.getView().byId("idBtnApprove").setEnabled(true);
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
                    title: 'Reject Reim Covid19',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Reim Covid19',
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
                var oRCHeadData_Rej = {}, odummy = "";

                //Header Data
                oRCHeadData_Rej.Reqid = this.Headerdata[0].Reqid;
                oRCHeadData_Rej.Pernr = this.Headerdata[0].Pernr;
                oRCHeadData_Rej.OtherPernr = this.Headerdata[0].OtherPernr;
                oRCHeadData_Rej.StaffName = this.Headerdata[0].StaffName;
                oRCHeadData_Rej.CadreName = this.Headerdata[0].CadreName;
                oRCHeadData_Rej.BranchName = this.Headerdata[0].BranchName;
                oRCHeadData_Rej.ZoneName = this.Headerdata[0].ZoneName;
                oRCHeadData_Rej.AccountNo = this.Headerdata[0].AccountNo;
                oRCHeadData_Rej.EmployeeStatus = this.Headerdata[0].EmployeeStatus;
                oRCHeadData_Rej.EligibleAmount = this.Headerdata[0].EligibleAmount;
                oRCHeadData_Rej.BalanceAmount = this.Headerdata[0].BalanceAmount;
                oRCHeadData_Rej.PreviousClaims = this.Headerdata[0].PreviousClaims;
                oRCHeadData_Rej.ClaimDate = this.Headerdata[0].ClaimDate;
                oRCHeadData_Rej.DateOfBill = this.Headerdata[0].DateOfBill;
                oRCHeadData_Rej.ClaimAmount = this.Headerdata[0].ClaimAmount;
                oRCHeadData_Rej.Dependent = this.Headerdata[0].Dependent;
                oRCHeadData_Rej.Relationship = this.Headerdata[0].Relationship;
                oRCHeadData_Rej.Remarks = this.Headerdata[0].Remarks;
                oRCHeadData_Rej.ClaimStatus = "R";
                oRCHeadData_Rej.RejectionReason = rejecttxt;

                var oBackEndModel = this.getOwnerComponent().getModel("Reimcovid19OData");
                oBackEndModel.setUseBatch(false);

                // sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/HeaderSet(Reqid='" + this.Headerdata[0].Reqid + "',Pernr='" + this.Headerdata[0].Pernr + "',OtherPernr='" + odummy + "')", oRCHeadData_Rej, {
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