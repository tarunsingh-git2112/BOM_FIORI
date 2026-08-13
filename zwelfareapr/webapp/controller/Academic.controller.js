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
        var that, AcademicLocalMDL;
        return Controller.extend("zwelfareapr.controller.Academic", {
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
                                    text: "Approve",
                                    type: "Accept",
                                    visible: true,
                                    id: "idAcBtnApprove",
                                    press: this.onPressApprove.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject",
                                    type: "Reject",
                                    id: "idAcBtnReject",
                                    visible: true,
                                    press: this.onPressReject.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute('academic').attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },

            _onObjectMatched: function (oEvent) {
                that = this;

                //Local Model
                AcademicLocalMDL = new JSONModel([]);
                this.getView().setModel(AcademicLocalMDL, "AcademicLocalMDL");
                AcademicLocalMDL.setSizeLimit("10000");

                //Attachment
                var AttachModel = new sap.ui.model.json.JSONModel([]);
                AttachModel.setData([]);
                this.Headerdata = [];
                this.getView().setModel(AttachModel, "AttachModel");

                var sReqId = oEvent.getParameter('arguments').RequestId,
                    sPernr = oEvent.getParameter('arguments').PfNo,
                    sdummy = "";

                var oBackEndModel = this.getOwnerComponent().getModel("AcademicOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Reqid='" + sReqId + "',Pernr='" + sdummy + "',Otherpernr='" + sdummy + "')", {
                    urlParameters: {
                        "$expand": "Attachment"
                    },
                    success: (that._fGetAcademicItemSetSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetAcademicItemSetSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AcademicLocalMDL").setData(oData);

                that.Headerdata.push(oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("AcademicLocalMDL").getProperty("/Pernr");
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("AcademicLocalMDL").setProperty("/Pernr", HeaderPF);

                //Pass Marks instead of Percentage to be show in case of Course Exam - "05" and "07" 
                if (oData.CourseExam.includes("05") || oData.CourseExam.includes("07")) {
                    that.getView().byId("idMarks").setVisible(false);
                    that.getView().byId("idPassMarks").setVisible(true);
                    that.getView().getModel("AcademicLocalMDL").setProperty("/PassMarks", "Pass");
                }

                //Attachment
                that.getView().getModel("AttachModel").setData(oData.Attachment.results);
                that.getView().getModel("AttachModel").updateBindings();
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

            //Approve post/update call
            onUpdateApprdata: function (value) {
                this.getView().byId("idAcBtnApprove").setEnabled(false);
                var oACADHeadData = {};

                //Header Data
                oACADHeadData.Reqid = this.Headerdata[0].Reqid;
                oACADHeadData.Pernr = this.Headerdata[0].Pernr;
                oACADHeadData.Otherpernr = this.Headerdata[0].Otherpernr;
                oACADHeadData.Name = this.Headerdata[0].Name;
                oACADHeadData.AccountNo = this.Headerdata[0].AccountNo;
                oACADHeadData.CadreName = this.Headerdata[0].CadreName;
                oACADHeadData.ZoneName = this.Headerdata[0].ZoneName;
                oACADHeadData.BranchName = this.Headerdata[0].BranchName;
                oACADHeadData.Zposition = this.Headerdata[0].Zposition;
                oACADHeadData.ClaimDate = this.Headerdata[0].ClaimDate;
                oACADHeadData.AcademicYear = this.Headerdata[0].AcademicYear;
                oACADHeadData.DateOfPassing = this.Headerdata[0].DateOfPassing;
                oACADHeadData.WardName = this.Headerdata[0].WardName;
                oACADHeadData.WardNo = this.Headerdata[0].WardNo;
                oACADHeadData.CourseExam = this.Headerdata[0].CourseExam;
                oACADHeadData.NameOfStream = this.Headerdata[0].NameOfStream;
                oACADHeadData.Percentage = this.Headerdata[0].Percentage;
                oACADHeadData.EligibleAmt = this.Headerdata[0].EligibleAmt;
                oACADHeadData.SanctionedAmt = this.Headerdata[0].SanctionedAmt;
                oACADHeadData.ClaimStatus = value;
                oACADHeadData.RejectReason = "";

                var odummy = "";

                var oBackEndModel = this.getOwnerComponent().getModel("AcademicOData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/HeaderSet(Reqid='" + this.Headerdata[0].Reqid + "',Pernr='" + odummy + "',Otherpernr='" + odummy + "')", oACADHeadData, {
                    success: jQuery.proxy(this._fupdateApprSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError1, this)
                });

            },

            _fupdateApprSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "204") {
                    that.getView().byId("idAcBtnApprove").setEnabled(true);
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
                that.getView().byId("idAcBtnApprove").setEnabled(true);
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
                    title: 'Reject College Fees',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject College Fees',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 150,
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
                var oACADHeadData_Rej = {}, odummy = "";

                //Header Data
                oACADHeadData_Rej.Reqid = this.Headerdata[0].Reqid;
                oACADHeadData_Rej.Pernr = this.Headerdata[0].Pernr;
                oACADHeadData_Rej.Otherpernr = this.Headerdata[0].Otherpernr;
                oACADHeadData_Rej.Name = this.Headerdata[0].Name;
                oACADHeadData_Rej.AccountNo = this.Headerdata[0].AccountNo;
                oACADHeadData_Rej.CadreName = this.Headerdata[0].CadreName;
                oACADHeadData_Rej.ZoneName = this.Headerdata[0].ZoneName;
                oACADHeadData_Rej.BranchName = this.Headerdata[0].BranchName;
                oACADHeadData_Rej.Zposition = this.Headerdata[0].Zposition;
                oACADHeadData_Rej.ClaimDate = this.Headerdata[0].ClaimDate;
                oACADHeadData_Rej.AcademicYear = this.Headerdata[0].AcademicYear;
                oACADHeadData_Rej.DateOfPassing = this.Headerdata[0].DateOfPassing;
                oACADHeadData_Rej.WardName = this.Headerdata[0].WardName;
                oACADHeadData_Rej.WardNo = this.Headerdata[0].WardNo;
                oACADHeadData_Rej.CourseExam = this.Headerdata[0].CourseExam;
                oACADHeadData_Rej.NameOfStream = this.Headerdata[0].NameOfStream;
                oACADHeadData_Rej.Percentage = this.Headerdata[0].Percentage;
                oACADHeadData_Rej.EligibleAmt = this.Headerdata[0].EligibleAmt;
                oACADHeadData_Rej.SanctionedAmt = this.Headerdata[0].SanctionedAmt;
                oACADHeadData_Rej.ClaimStatus = "R";
                oACADHeadData_Rej.RejectReason = rejecttxt;

                var oBackEndModel = this.getOwnerComponent().getModel("AcademicOData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/HeaderSet(Reqid='" + this.Headerdata[0].Reqid + "',Pernr='" + odummy + "',Otherpernr='" + odummy + "')", oACADHeadData_Rej, {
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