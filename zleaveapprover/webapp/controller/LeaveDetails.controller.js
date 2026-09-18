sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/PDFViewer"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Dialog, Label, Text, TextArea, Button, MobileLibrary, JSONModel, MessageBox, PDFViewer) {
        "use strict";
        var that, leaveDetailsLocalMDL, DateModel, EntitlementTableMDL, oFormatDate, sLeaveDays;
        return Controller.extend("zleaveapprover.controller.LeaveDetails", {
            onInit: function () {
                // iOS-specific customization added on 25.9.2025 (Adi)
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("footerToolbar");
                    if (oToolbar) {
                        oToolbar.removeAllContent();

                        var oLeaveModel = this.getView().getModel("leaveDetailsLocalMDL");
                        var oI18nModel = this.getView().getModel("i18n");

                        var sApproveText = "Approve";
                        var sRejectText = "Reject";

                        if (oLeaveModel) {
                            sApproveText = oLeaveModel.getProperty("/ApproveBtnLabel") || sApproveText;
                        }

                        if (oI18nModel && oI18nModel.getResourceBundle()) {
                            sRejectText = oI18nModel.getResourceBundle().getText("Reject");
                        }

                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button({
                                    text: sApproveText,
                                    type: "Accept",
                                    icon: "sap-icon://sys-enter-2",
                                    press: this.onAcceptPress.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                                    class: "sapUiSizeCompact"
                                }),
                                new sap.m.Button({
                                    text: sRejectText,
                                    type: "Reject",
                                    icon: "sap-icon://decline",
                                    press: this.onRejectPress.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                                    class: "sapUiSizeCozy"
                                })
                            ]
                        });

                        oToolbar.addContent(new sap.m.ToolbarSpacer());
                        oToolbar.addContent(oHBox);
                    }
                }

                this.getOwnerComponent().getRouter().getRoute('LeaveDetails').attachPatternMatched(this._onObjectMatched, this);

                var sEmptyUC = [];
                EntitlementTableMDL = new JSONModel([]);
                EntitlementTableMDL.setData(sEmptyUC);
                EntitlementTableMDL.setSizeLimit("10000");
                this.getView().setModel(EntitlementTableMDL, "EntitlementTableMDL");
                sap.ui.getCore().setModel(EntitlementTableMDL, "EntitlementTableMDL")
            },
            onPressNavbutton: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("LeaveApprover");
            },
            _onObjectMatched: function (oEvent) {
                that = this;
                leaveDetailsLocalMDL = new JSONModel([]);
                this.getView().setModel(leaveDetailsLocalMDL, "leaveDetailsLocalMDL");
                leaveDetailsLocalMDL.setSizeLimit("10000");

                DateModel = new JSONModel();
                this.getView().setModel(DateModel, "DateModel");
                DateModel.setSizeLimit("10000");

                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var sPernr = fnGetuser.substring(2, 7);
                }
                else {
                    // var sPernr = "16848";
                    //    var sPernr = "13825";
                    // var sPernr = "24595";
                }
                // sPernr = "24555";
                // var sPernr = "13825";
                // var sPernr = "16415";


                var ReqId = oEvent.getParameter('arguments').ReqId;
                var PerId = Number(oEvent.getParameter('arguments').EMPID).toString();
                sap.ui.core.BusyIndicator.show();
                this.getView().getModel().read("/ApproverSet(ReqId='" + ReqId + "',Pernr='" + PerId + "')", {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();

                        this.array = [];
                        this.array.push(oData);
                        if (oData.LeaveSubText === "") {
                            this.getView().byId("idLeavesubtype").setVisible(false);
                        }
                        else {
                            this.getView().byId("idLeavesubtype").setVisible(true);
                        }
                        if (oData.AdoptionDate === "") {
                            this.getView().byId("idAdoptionDate").setVisible(false);
                        } else {
                            this.getView().byId("idAdoptionDate").setVisible(true);
                        }
                        if (oData.DeliveryDate === "") {
                            this.getView().byId("idDelivery").setVisible(false);
                        } else {
                            this.getView().byId("idDelivery").setVisible(true);
                        }
                        this.getView().byId("idCadre").setText(oData.CadreText + "(" + oData.CadreCode + ")");
                        this.getView().byId("idMobNo").setText(oData.MobileNo);
                        this.getView().byId("idEmail").setText(oData.EmailId);
                        this.getView().byId("idAddress").setText(oData.Address);
                        this.getView().byId("idAdoptionDate").setText(oData.AdoptionDate);
                        this.getView().byId("idLeavetype").setText(oData.LeaveText);
                        this.getView().byId("idLeavesubtype").setText(oData.LeaveSubText);
                        this.getView().byId("idNamedetailse").setText(oData.Name);
                        this.getView().byId("idBankJoining").setText(oData.JoinDate);
                        this.getView().byId("idYearOfService").setText(oData.YearOfService);
                        this.getView().byId("idDelivery").setText(oData.DeliveryDate);
                        this.getView().byId("idempdetails").setText(Number(oData.Pernr).toString());
                        this.getView().byId("idNoOfDays").setText(oData.LeaveCount);
                        this.getView().byId("idPurpose").setText(oData.LeavePurpose);
                        this.getView().byId("idLeavingHQOn").setText(oData.LeavingHqDate);
                        this.getView().byId("idResumingDutyOn").setText(oData.ResumeDate);
                        this.getView().byId("idLeavestart").setVisible(false);
                        this.getView().byId("idLeaveEnd").setVisible(false);
                        this.getView().byId("idLeavestart").setEditable(false);
                        this.getView().byId("idLeaveEnd").setEditable(false);
                        this.getView().byId("idLeavestart").setValue(oData.StartDate);
                        this.getView().byId("idLeaveEnd").setValue(oData.EndDate);

                        if (oData.LeaveType === "BMCL" || oData.LeaveType === "CL") {
                            this.getView().byId("idLeaveDays").setVisible(true);
                            this.getView().byId("idLeavestartdate").setVisible(false);
                            this.getView().byId("idleaveEnddate").setVisible(false);
                            this.getView().byId("idLeaveDays").setText(oData.ClDate1 + ", " + oData.ClDate2 + ", " + oData.ClDate3 + ", " + oData.ClDate4);
                            this.getView().byId("idLeavestartdate").setText(oData.StartDate);
                            this.getView().byId("idleaveEnddate").setText(oData.EndDate);
                        } else {
                            this.getView().byId("idLeaveDays").setVisible(false);
                            this.getView().byId("idLeavestartdate").setVisible(true);
                            this.getView().byId("idleaveEnddate").setVisible(true);
                            this.getView().byId("idLeavestartdate").setText(oData.StartDate);
                            this.getView().byId("idleaveEnddate").setText(oData.EndDate);
                        }
                        this.getView().byId("idtypeofvisit").setText(oData.VisitType);
                        this.getView().byId("iddesc").setText(oData.ReqComments);
                        // if (oData.LfcTaken === "X") {
                        //     this.getView().byId("idlfctaken").setSelected(true);
                        // } else {
                        //     this.getView().byId("idlfctaken").setSelected(false);
                        // }
                        // this.getView().byId("idLeaveEncas").setText(oData.LeaveEncashDays);
                        // this.getView().byId("idLeavePlanned").setText(oData.ResumeDate);

                        that.getView().getModel("leaveDetailsLocalMDL").setProperty("/ApproveBtnLabel", "Approve");
                        that.getView().getModel("leaveDetailsLocalMDL").setProperty("/NoteBtnVisible", false);
                        that.getView().getModel("leaveDetailsLocalMDL").setProperty("/SanctionBtnVisible", false);
                        that.getView().getModel("leaveDetailsLocalMDL").setProperty("/RequestId", oData.ReqId);

                        //Sabbatical Leaves
                        if (oData.LeaveType === "BMSB") {
                            if (oData.Status === "W") { //Approver 1
                                that.getView().getModel("leaveDetailsLocalMDL").setProperty("/ApproveBtnLabel", "Forward/Recommended");
                            }

                            if (oData.Status === "A1") { //Approver 2
                                that.getView().getModel("leaveDetailsLocalMDL").setProperty("/ApproveBtnLabel", "Forward/Recommended");
                                that.getView().getModel("leaveDetailsLocalMDL").setProperty("/NoteBtnVisible", true);
                            }

                            if (oData.Status === "A2") { //Approver 3
                                that.getView().getModel("leaveDetailsLocalMDL").setProperty("/NoteBtnVisible", true);
                            }

                            if (oData.Status === "A3") { //Approver 4
                                that.getView().getModel("leaveDetailsLocalMDL").setProperty("/SanctionBtnVisible", true);
                            }
                        }

                        //Officiating Officer Details - Pernr and Name
                        if (oData.OfficiatingPernr && oData.OfficatingName) {
                            this.getView().byId("idOffOfficer").setVisible(true);
                            this.getView().byId("idOffOfficerNam").setVisible(true);
                            this.getView().byId("idOffOfficer").setText(oData.OfficiatingPernr);
                            this.getView().byId("idOffOfficerNam").setText(oData.OfficatingName);
                        } else {
                            this.getView().byId("idOffOfficer").setVisible(false);
                            this.getView().byId("idOffOfficerNam").setVisible(false);
                        }

                        //Cadre - Changing Approve button label to "Forward/Recommended" in case of General Managers 
                        if (oData.CadreCode === "0441" || oData.CadreCode === "0333") { //"0333" added for TR S4DK907334
                            if (oData.Status === "W") { //Approver 1
                                that.getView().getModel("leaveDetailsLocalMDL").setProperty("/ApproveBtnLabel", "Forward/Recommended");
                            }
                        }

                        //Approver 1 and Remarks from them is to be displayed for Approver 2 in case of General Managers
                        this.getView().byId("idappr1").setVisible(false);
                        this.getView().byId("idappr1_comments").setVisible(false);
                        if (oData.CadreCode === "0441" || oData.CadreCode === "0333") { //"0333" added for TR S4DK907334
                            this.getView().byId("idappr1").setVisible(true);
                            this.getView().byId("idappr1_comments").setVisible(true);
                            this.getView().byId("idappr1").setText(oData.ApproverName1);
                            this.getView().byId("idappr1_comments").setText(oData.ApprComments);
                        }

                        if ((oData.LeaveType == "BMSB") && (oData.Status == "A2" || oData.Status == "A1")) {
                            // this.getView().getModel("DateModel").setData(oData);
                            // this.getView().byId("idLeavestart").setValue(oData.StartDate);
                            // this.getView().byId("idLeaveEnd").setValue(oData.EndDate);
                            this.getView().byId("idLeavestartdate").setVisible(false);
                            this.getView().byId("idleaveEnddate").setVisible(false);
                            this.getView().byId("idLeavestart").setVisible(true);
                            this.getView().byId("idLeaveEnd").setVisible(true);
                            this.getView().byId("idLeavestart").setEditable(true);
                            this.getView().byId("idLeaveEnd").setEditable(true);
                        }
                        else {
                            this.getView().byId("idLeavestart").setVisible(false);
                            this.getView().byId("idLeaveEnd").setVisible(false);
                            this.getView().byId("idLeavestart").setEditable(false);
                            this.getView().byId("idLeaveEnd").setEditable(false);
                        }
                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
                    }.bind(this)

                });
                var sFileName = '';
                this.getView().getModel().read("/LeaveAttachmentSet(Pernr='" + PerId + "',ReqId='" + ReqId + "',FileName='" + sFileName + "')", {

                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        this.getView().getModel("AttachModel").setData({ oData });
                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
                        debugger;
                    }.bind(this)

                });

                // var value = "16848"
                var value = Number(sPernr).toString();
                this.getView().getModel().read("/AppHeaderSet(Pernr='" + value + "')", {

                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        debugger;
                        this.getView().byId("idEmptext").setText("Name :" + oData.Ename);
                        this.getView().byId("idEmpApptextsnapped").setText(oData.Ename);
                        this.getView().byId("idempId").setText(Number(oData.Pernr).toString());
                        // this.getView().byId("idZonalBranch").setText(oData.Zzone);
                        this.getView().byId("idBankBranchCode").setText(oData.ZbranchText + " (" + oData.Zbranch + ")");
                        this.getView().byId("idDesignation").setText(oData.CadreDesignation + " (" + oData.Zcadre + ")");

                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
                    }.bind(this)

                });

                var aFilters = [];
                var oBackEndModel = this.getOwnerComponent().getModel("LeaveRequesterOdata");
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, PerId));

                //Entitlement Table - Read call
                oBackEndModel.read("/LeaveQuotasSet()", {
                    filters: aFilters,
                    success: (this._fGetEntitlementTSuccess),
                    error: (this._fBackEndInvocationError)
                });
            },

            dateForSap: function (inDate) {
                var tdDt = new Date(inDate);
                var outDate = tdDt;
                return outDate;
            },

            // Visible in Sabbatical Leave for date(03.09.24) 
            onchangeStartDate: function (oEvent) {
                var startDate = oEvent.mParameters.value;

                if (this.getView().byId("idLeaveEnd").getValue()) {
                    var EndDate = this.getView().byId("idLeaveEnd").getValue();
                    if (startDate >= EndDate) {
                        this.getView().getModel("LeaveReqCreateLocalMDL").setProperty("/BegdaVs", "Error");
                        var msg = "Leave Start Date should not exceed End Date";
                        ValidateFlag = true;
                        sap.m.MessageBox.warning(msg, {
                            title: "Information"
                        });
                    }
                }

                //calculate Number of Leaves
                var startDate = this.dateForSap(this.getView().byId("idLeavestart").getDateValue());
                var EndDate = this.dateForSap(this.getView().byId("idLeaveEnd").getDateValue());
                if (startDate && EndDate) {
                    var sLeaveDays1 = EndDate - startDate;
                    sLeaveDays = Math.floor(sLeaveDays1 / (1000 * 60 * 60 * 24));
                    this.getView().byId("idNoOfDays").setText(sLeaveDays);
                }
            },

            onChangeEndDate: function () {

                //calculate Number of Leaves
                var startDate = this.dateForSap(this.getView().byId("idLeavestart").getDateValue());
                var EndDate = this.dateForSap(this.getView().byId("idLeaveEnd").getDateValue());
                if (startDate && EndDate) {
                    var sLeaveDays1 = EndDate - startDate;
                    sLeaveDays = Math.floor(sLeaveDays1 / (1000 * 60 * 60 * 24));
                    this.getView().byId("idNoOfDays").setText(parseFloat(sLeaveDays).toFixed(2));
                }
                if (sLeaveDays < "90") {
                    var msg = "Leave Start Date and Leave End Date should be greater than 90 days";
                    sap.m.MessageBox.warning(msg, {
                        title: "Information"
                    });
                }
            },

            _fGetEntitlementTSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var sLength = oData.results.length;
                EntitlementTableMDL.oData = oData.results;
                EntitlementTableMDL.updateBindings();
                // this.getView().getModel("EntitlementTableMDL").setData(oData.results);
                // this.getView().getModel("EntitlementTableMDL").updateBindings();
                // that.getView().getModel("ReqOverviewTLocalMDL").setProperty("/EntitlementTCount", sLength);
            },
            handleLinkPress: function (oEvent) {
                // var opdfViewer = new PDFViewer();
                // this.getView().addDependent(opdfViewer);

                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                var per = Number(obj.Pernr).toString();
                var req = obj.ReqId;
                var sFileName = obj.FileName;
                var odataLoadModel = this.getView().getModel();
                var oUploadURL = odataLoadModel.sServiceUrl + "/LeaveAttachmentSet(Pernr='" + per + "',ReqId='" + req + "',FileName='" + sFileName + "')" + "/$value";

                window.open(oUploadURL);

                // opdfViewer.setSource(oUploadURL);
                // opdfViewer.setTitle("Attachment");
                // opdfViewer.open();
            },


            //Note-Form Attachment
            handleNoteFormPress: function () {
                var opdfViewer = new PDFViewer();
                this.getView().addDependent(opdfViewer);

                var sPernr = this.getView().byId('idempdetails').getText(),
                    sApprover = this.getView().byId('idempId').getText(),
                    sFormType = "NOTE_FORM",
                    sRequestId = this.getView().getModel("leaveDetailsLocalMDL").getProperty("/RequestId"),
                    sdataLoadModel = this.getView().getModel(),
                    sUploadURL = sdataLoadModel.sServiceUrl + "/NoteFormSet(FormType='" + sFormType + "',RequestId='" + sRequestId + "',Pernr='" + sPernr + "',Approver='" + sApprover + "')" + "/$value";

                opdfViewer.setSource(sUploadURL);
                opdfViewer.setTitle("NOTE_FORM");
                opdfViewer.open();
                // window.open(sUploadURL, true);
            },

            //Sanction-Form Attachment
            handleSanctionFormPress: function () {
                var opdfViewer = new PDFViewer();
                this.getView().addDependent(opdfViewer);

                var sPernr = this.getView().byId('idempdetails').getText(),
                    sApprover = this.getView().byId('idempId').getText(),
                    sFormType = "SANCTION_FORM",
                    sRequestId = this.getView().getModel("leaveDetailsLocalMDL").getProperty("/RequestId"),
                    sdataLoadModel = this.getView().getModel(),
                    sUploadURL = sdataLoadModel.sServiceUrl + "/SanctionFormSet(FormType='" + sFormType + "',RequestId='" + sRequestId + "',Pernr='" + sPernr + "',Approver='" + sApprover + "')" + "/$value";

                opdfViewer.setSource(sUploadURL);
                opdfViewer.setTitle("SANCTION_FORM");
                opdfViewer.open();
                // window.open(sUploadURL);
            },

            onRejectPress: function () {
                var self = this;
                var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                var oView = self.getView();
                //var emp = this.getView().byId("idEmptext").getText();
                var oDialog = new Dialog({
                    title: oResourceBundle.getText("rejecttheLeaveRequest"),
                    type: 'Message',
                    content: [
                        new Label({
                            text: oResourceBundle.getText("rejectConfirmationMessage"),
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: oResourceBundle.getText("requiredNote"),
                            maxLength: 250,
                            showExceededText: true
                        })
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Reject,
                        text: oResourceBundle.getText("reject"),
                        press: function () {
                            self._sAprComments = sap.ui.getCore().byId('rejectDialogTextarea').getValue();

                            if (self._sAprComments.trim() === "") {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("Error");
                            } else {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("None");
                                oDialog.close();
                                self.array[0].ApprDecision = "0";
                                self.array[0].ApprComments = self._sAprComments;
                                var Start = that.getView().byId("idLeavestart").getDateValue();
                                var End = that.getView().byId("idLeaveEnd").getDateValue();
                                //format Date
                                oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                                    pattern: "dd.MM.yyyy",
                                });
                                var StartDate = oFormatDate.format(Start);
                                var EndDate = oFormatDate.format(End);
                                self.array[0].StartDate = StartDate;
                                self.array[0].EndDate = EndDate;
                                self.array[0].LeaveCount = that.getView().byId("idNoOfDays").getText();

                                self.getView().getModel().create("/ApproverSet", self.array[0], {

                                    success: function (oData, response) {
                                        sap.m.MessageBox.success("Request has been Rejected");

                                    }.bind(self),

                                    error: function (error) {
                                        debugger;
                                        sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                                    }.bind(self)

                                });
                                var oRouter = sap.ui.core.UIComponent.getRouterFor(self);
                                oRouter.navTo("LeaveApprover");
                            }
                        }
                    }),
                    endButton: new Button({
                        text: oResourceBundle.getText("cancel"),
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

            onAcceptPress: function () {
                var self = this;
                var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                var oView = self.getView();
                //var emp = this.getView().byId("idEmptext").getText();
                var oDialog = new Dialog({
                    title: oResourceBundle.getText("ApproveLeaveRequest"),
                    type: 'Message',
                    content: [
                        new Label({
                            text: oResourceBundle.getText("approveConfirmationMessage"),
                            labelFor: 'approveDialogTextarea'
                        }),
                        new TextArea('approveDialogTextarea', {
                            width: '100%',
                            placeholder: oResourceBundle.getText("optionalNote"),
                            maxLength: 250,
                            showExceededText: true
                        })
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Accept,
                        text: oResourceBundle.getText("approve"),
                        press: function () {
                            self._Comments = sap.ui.getCore().byId('approveDialogTextarea').getValue();
                            oDialog.close();
                            self.array[0].ApprDecision = "1";
                            self.array[0].ApprComments = self._Comments;
                            var Start = that.getView().byId("idLeavestart").getDateValue();
                            var End = that.getView().byId("idLeaveEnd").getDateValue();
                            //format Date
                            oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                                pattern: "dd.MM.yyyy",
                            });
                            var StartDate = oFormatDate.format(Start);
                            var EndDate = oFormatDate.format(End);
                            self.array[0].StartDate = StartDate;
                            self.array[0].EndDate = EndDate;
                            if (self.array[0].Status == "A2") {
                                self.array[0].LeaveCount = that.getView().byId("idNoOfDays").getText();
                                if (sLeaveDays < "90") {
                                    var msg = "Leave Start Date and Leave End Date should be greater than 90 days";
                                    sap.m.MessageBox.warning(msg, {
                                        title: "Information"
                                    });
                                    return;
                                }
                            }
                            self.getView().getModel().create("/ApproverSet", self.array[0], {

                                success: function (oData, response) {
                                    var sval = that.getView().getModel("leaveDetailsLocalMDL").getProperty("/ApproveBtnLabel");
                                    if (sval == "Forward/Recommended") {
                                        sap.m.MessageBox.success("Request has been Forward/Recommended", {
                                            title: "Success",
                                            actions: [sap.m.MessageBox.Action.OK],
                                            emphasizedAction: sap.m.MessageBox.Action.OK,
                                            onClose: function (oAction) {
                                                if (oAction === "OK") {
                                                    that.getOwnerComponent().getRouter().navTo("LeaveApprover", null, true);
                                                    // location.reload(true);
                                                }
                                            }
                                        });
                                        // sap.m.MessageToast.show("Request has been Forward/Recommended");
                                    } else {
                                        if (response.statusCode == "201") {
                                            sap.m.MessageBox.success("Request has been Approved", {
                                                title: "Success",
                                                actions: [sap.m.MessageBox.Action.OK],
                                                emphasizedAction: sap.m.MessageBox.Action.OK,
                                                onClose: function (oAction) {
                                                    if (oAction === "OK") {
                                                        that.getOwnerComponent().getRouter().navTo("LeaveApprover", null, true);
                                                    }
                                                }
                                            });
                                        } else {
                                            var sMsg = "Error occured at backend: unable to update";
                                            sap.m.MessageBox.error(sMsg, {
                                                title: "Error"
                                            });
                                        }
                                        //     // sap.m.MessageToast.show("Request has been Approved");
                                        //     sap.m.MessageBox.show("Request has been Approved", {
                                        //         title: "Success",
                                        //         actions: [sap.m.MessageBox.Action.OK],
                                        //         emphasizedAction: sap.m.MessageBox.Action.OK,
                                        //         onClose: function (oAction) {
                                        //             if (oAction === "OK") {
                                        //                 var oRouter = sap.ui.core.UIComponent.getRouterFor(self);
                                        //                 oRouter.navTo("LeaveApprover");
                                        //             }
                                        //         }
                                        //     });
                                    }
                                    // var oRouter = sap.ui.core.UIComponent.getRouterFor(self);
                                    // oRouter.navTo("LeaveApprover");

                                }.bind(self),

                                error: function (error) {
                                    // sap.m.MessageToast.show("Error");
                                    sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                                }.bind(self)

                            });
                            // var oRouter = sap.ui.core.UIComponent.getRouterFor(self);
                            // oRouter.navTo("LeaveApprover");
                        }
                    }),
                    endButton: new Button({
                        text: oResourceBundle.getText("cancel"),
                        press: function () {
                            oDialog.close();
                        }
                    }),
                    afterClose: function () {
                        oDialog.destroy();
                    }
                });

                oDialog.open();

            }
        });
    });