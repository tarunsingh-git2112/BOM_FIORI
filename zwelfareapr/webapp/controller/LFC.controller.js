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
        var that, LfcApprLocalMDL, oServiceModel, sReqId, sPernr, EligibleAmount;
        return Controller.extend("zwelfareapr.controller.LFC", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('lfc').attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },

            _onObjectMatched: function (oEvent) {
                that = this;

                LfcApprLocalMDL = new JSONModel([]);
                this.getView().setModel(LfcApprLocalMDL, "LfcApprLocalMDL");
                LfcApprLocalMDL.setSizeLimit("10000");

                // upload doc
                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel("LfcApprOData");

                sReqId = oEvent.getParameter('arguments').RequestId;
                sPernr = oEvent.getParameter('arguments').PfNo;

                // var sReqId = "LFC2022070815411520529";

                this.Headerdata = [];

                var oBackEndModel = this.getOwnerComponent().getModel("LfcApprOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Reqid='" + sReqId + "',Pernr='',Otherpernr='')", {
                    urlParameters: {
                        "$expand": "ClaimHistory"
                    },
                    success: (that._fGetLfcApprSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetLfcApprSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("LfcApprLocalMDL").setData(oData);

                EligibleAmount = oData.TotEligibleAmt;

                that.Headerdata.push(oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("LfcApprLocalMDL").getProperty("/Pernr");
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("LfcApprLocalMDL").setProperty("Pernr", HeaderPF);

                if (oData.Approver4 == "00000000") {
                    that.getView().byId("idAuthPF3").setValue("");
                }

                //Approver 3 visible Fields
                if (oData.LevelsOfApproval == "3") {
                    that.getView().byId("idAuthPF3").setEditable(true);
                    that.getView().byId("idAuthPF3").setVisible(true);
                    that.getView().byId("UploadCollection").setVisible(true);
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
                // MessageToast.show("Event fileDeleted triggered");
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
                    var oPf_No = this.getView().getModel("LfcApprLocalMDL").getProperty("/Pernr");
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

            // No of Claim
            onChangeDays: function (oEvent) {
                var days;
                var maxDays = Number(that.getView().getModel("LfcApprLocalMDL").getProperty("/MaxEligDays"));
                var totApprDays = Number(that.getView().getModel("LfcApprLocalMDL").getProperty("/TotalAppDays"));
                if (oEvent.getSource().getValue() <= maxDays) {
                    days = oEvent.getSource().getValue();
                }
                // else if (oEvent.getSource().getValue() <= maxDays && oEvent.getSource().getValue() > totApprDays) {
                //     days = totApprDays;
                // }
                else {
                    sap.m.MessageBox.error("No of Days Claimed cannot be greater than Maximum Eligible Days");
                }
                var TotalDep = Number(that.getView().getModel("LfcApprLocalMDL").getProperty("/NoofDep")) + 1;
                var TotEligibleAmount = TotalDep * Number(days) * Number(EligibleAmount);
                that.getView().getModel("LfcApprLocalMDL").setProperty("/TotEligibleAmt", parseFloat(TotEligibleAmount).toFixed(2));
            },

            //Approve Button
            onPressApprove: function () {
                var value = "A";
                this.onUpdateApprdata(value);
            },

            //Approve post/update call
            onUpdateApprdata: function (value) {
                this.getView().byId("idApproveBtn").setEnabled(false);
                var oLFCApprData = {};

                oLFCApprData.Reqid = this.Headerdata[0].Reqid;
                oLFCApprData.Pernr = this.Headerdata[0].Pernr;
                oLFCApprData.OtherPernr = this.Headerdata[0].OtherPernr;
                oLFCApprData.Name = this.Headerdata[0].Name;
                oLFCApprData.AccountNo = this.Headerdata[0].AccountNo;
                oLFCApprData.CadreName = this.Headerdata[0].CadreName;
                oLFCApprData.ZoneName = this.Headerdata[0].ZoneName;
                oLFCApprData.BranchName = this.Headerdata[0].BranchName;
                oLFCApprData.AvailStDt = this.Headerdata[0].AvailStDt;
                oLFCApprData.AvailEndDt = this.Headerdata[0].AvailEndDt;
                oLFCApprData.TotalAppDays = this.Headerdata[0].TotalAppDays;
                oLFCApprData.MaxEligDays = this.Headerdata[0].MaxEligDays;
                oLFCApprData.BlockStdt = this.Headerdata[0].BlockStdt;
                oLFCApprData.BlockEndt = this.Headerdata[0].BlockEndt;
                oLFCApprData.NoofDep = this.Headerdata[0].NoofDep;
                oLFCApprData.DaysClaimed = this.Headerdata[0].DaysClaimed;
                oLFCApprData.TotEligibleAmt = this.Headerdata[0].TotEligibleAmt;
                oLFCApprData.ClaimStatus = value;
                oLFCApprData.RejectReason = "";
                oLFCApprData.Approver4 = this.getView().byId("idAuthPF3").getValue();

                var oBackEndModel = this.getOwnerComponent().getModel("LfcApprOData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/HeaderSet(Reqid='" + this.Headerdata[0].Reqid + "',Pernr='',Otherpernr='')", oLFCApprData, {
                    success: jQuery.proxy(this._fupdateApprSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError1, this)
                });

            },

            _fupdateApprSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "204") {
                    sap.ui.core.BusyIndicator.hide();
                    that.getView().byId("idApproveBtn").setEnabled(true);
                    that.onStartUpload(); // upload doc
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
                that.getView().byId("idApproveBtn").setEnabled(true);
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
                    title: 'Reject LFC',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject LFC',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 30,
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
                var oLFCApprData_Rej = {};

                oLFCApprData_Rej.Reqid = this.Headerdata[0].Reqid;
                oLFCApprData_Rej.Pernr = this.Headerdata[0].Pernr;
                oLFCApprData_Rej.OtherPernr = this.Headerdata[0].OtherPernr;
                oLFCApprData_Rej.Name = this.Headerdata[0].Name;
                oLFCApprData_Rej.AccountNo = this.Headerdata[0].AccountNo;
                oLFCApprData_Rej.CadreName = this.Headerdata[0].CadreName;
                oLFCApprData_Rej.ZoneName = this.Headerdata[0].ZoneName;
                oLFCApprData_Rej.BranchName = this.Headerdata[0].BranchName;
                oLFCApprData_Rej.AvailStDt = this.Headerdata[0].AvailStDt;
                oLFCApprData_Rej.AvailEndDt = this.Headerdata[0].AvailEndDt;
                oLFCApprData_Rej.TotalAppDays = this.Headerdata[0].TotalAppDays;
                oLFCApprData_Rej.MaxEligDays = this.Headerdata[0].MaxEligDays;
                oLFCApprData_Rej.BlockStdt = this.Headerdata[0].BlockStdt;
                oLFCApprData_Rej.BlockEndt = this.Headerdata[0].BlockEndt;
                oLFCApprData_Rej.NoofDep = this.Headerdata[0].NoofDep;
                oLFCApprData_Rej.DaysClaimed = this.Headerdata[0].DaysClaimed;
                oLFCApprData_Rej.TotEligibleAmt = this.Headerdata[0].TotEligibleAmt;
                oLFCApprData_Rej.ClaimStatus = "R";
                oLFCApprData_Rej.RejectReason = rejecttxt;

                var oBackEndModel = this.getOwnerComponent().getModel("LfcApprOData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/HeaderSet(Reqid='" + this.Headerdata[0].Reqid + "',Pernr='',Otherpernr='')", oLFCApprData_Rej, {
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