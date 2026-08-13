sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "zwelfarerequest/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/DateFormat",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "zwelfarerequest/model/formatter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, DateFormat, MessageBox, MessageToast, UploadCollectionParameter, formatter) {
        "use strict";

        var that, CreateLocalMDL, DistressHistoryModel, sPernr, sLPernr, sOthersPerrn, sRequestId, oAcadYear, oWardNameSetModel, oServiceModel;

        return BaseController.extend("zwelfarerequest.controller.DistressRelief", {
            formatter: formatter,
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
                                    text: "Submit",
                                    type: "Accept",
                                    id: "idBtnSubmit",
                                    visible: true,
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Reject",
                                    id: "idBtnCancel",
                                    visible: true,
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this._oDataModel = this.getOwnerComponent().getModel();
                this.getOwnerComponent().getRouter().getRoute("DistressRelief").attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function () {
                var that = this;
                var HeaderMDL = new JSONModel([]);
                this.getView().setModel(HeaderMDL, "HeaderMDL");
                HeaderMDL.setSizeLimit("10000");

                var oDepModel = new JSONModel();
                this.getView().setModel(oDepModel, "oDepModel");

                var oLeaveModel = new JSONModel();
                this.getView().setModel(oLeaveModel, "oLeaveModel");


                //Create Model
                CreateLocalMDL = new JSONModel([]);
                this.getView().setModel(CreateLocalMDL, "CreateLocalMDL");
                CreateLocalMDL.setSizeLimit("10000");

                //Attachment
                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel();
                var oEMaxDate = new Date();
                this.getView().getModel("CreateLocalMDL").setProperty("/oMaxDate", oEMaxDate);
                this.getView().getModel("CreateLocalMDL").setProperty("/oEDMaxDate", oEMaxDate);

                //Claim History
                var sEmptyUC = [];
                DistressHistoryModel = new JSONModel([]);
                DistressHistoryModel.setData(sEmptyUC);
                this.getView().setModel(DistressHistoryModel, "DistressHistoryModel");
                this._fnAPICall("");
                this.DependentCall("");
                this.LeavesCall("");
                this.fnHistory("");

            },
            DependentCall: function (sParam) {
                var sPernr,
                    otherPernr = "";
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    sPernr = fnGetuser.substring(2, 7);

                } else {
                    //  sPernr = "00022924";
                    sPernr = "33343";
                }
                if (sParam !== "") {
                    sPernr = sParam;

                }
                // var sPernr=16987;  
                // var sPernr=this.getView().getModel("HeaderMDL").getProperty("/Pernr");              

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                this.getView().setBusy(true);
                this.getOwnerComponent().getModel("DistressRelief").read("/DependentSet", {
                    filters: aFilters,
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        this.getView().getModel("oDepModel").setProperty("/", oData);


                    }.bind(this),
                    error: function (error, response) {
                        this.getView().setBusy(false);
                        this.getView().getModel("oDepModel").setProperty("/", []);
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }
                        MessageBox.error(oMes);
                    }.bind(this)
                });

            },
            _fnAPICall: function (sParam) {
                var that = this;
                var sPernr,
                    otherPernr = "";
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    sPernr = fnGetuser.substring(2, 7);
                    //sPernr = "00022924";
                    // sPernr = "16987";
                    // sPernr="32990";
                    //sPernr = "21886";
                    // sPernr ="16652";

                } else {
                    //  sPernr = "00022924";
                }
                if (sParam !== "") {
                    otherPernr = sParam;

                }
                sLPernr = sPernr;

                this.getView().setBusy(true);
                this.getOwnerComponent().getModel("DistressRelief").read("/HeaderSet(Pernr='" + sPernr + "',Reqid='',OtherPernr='" + otherPernr + "')", {
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        if (!!oData) {
                            this.getView().getModel("HeaderMDL").setProperty("/", oData);
                            // this.getView().byId("idBtnSubmit").setVisible(true);
                            // this.getView().byId("idBtnCancel").setVisible(true); 
                            this.getView().getModel("CreateLocalMDL").setProperty("/Enable", true);

                        }
                        // this.getView().getModel("HeaderMDL").refresh(true);

                    }.bind(this),
                    error: function (error, response) {
                        this.getView().setBusy(false);
                        // this.getView().byId("idBtnSubmit").setVisible(false);
                        // this.getView().byId("idBtnCancel").setVisible(false); 
                        this.getView().getModel("CreateLocalMDL").setProperty("/Enable", false);

                        this.getView().getModel("HeaderMDL").setProperty("/", []);
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }
                        //new code start
                        // sap.m.MessageBox.error(
                        //     oMes, {
                        //     title: "Information",
                        //     actions: [sap.m.MessageBox.Action.OK],
                        //     onClose: function (oAction) {
                        //         if (oAction === "OK") {
                        //             that._fnAPICall("");

                        //         }
                        //     }
                        // });
                        // end new code
                        MessageBox.error(oMes);
                    }.bind(this)
                });

            },

            LeavesCall: function (sParam) {
                var sPernr,
                    otherPernr = "";
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    sPernr = fnGetuser.substring(2, 7);
                    //sPernr = "00022924";
                    //sPernr = "16987";
                    // sPernr="32990";
                    //sPernr = "21886";
                    //sPernr ="16652";

                } else {
                    //  sPernr = "00022924";
                }
                if (sParam !== "") {
                    sPernr = sParam;

                }
                //var sPernr=16987;  
                // var sPernr=this.getView().getModel("HeaderMDL").getProperty("/Pernr");              

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                this.getView().setBusy(true);
                this.getOwnerComponent().getModel("DistressRelief").read("/LeaveSet", {
                    filters: aFilters,
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        this.getView().getModel("oLeaveModel").setProperty("/", oData);


                    }.bind(this),
                    error: function (error, response) {
                        this.getView().setBusy(false);
                        this.getView().getModel("oLeaveModel").setProperty("/", []);
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }
                        MessageBox.error(oMes);
                    }.bind(this)
                });

            },
            _fnDisplayOtherPernr: function (otherUser) {
                this._fnAPICall(otherUser);
                this.DependentCall(otherUser);
                this.LeavesCall(otherUser);
                this.fnHistory(otherUser);


            },

            // status: function (oVal) {
            //     if (oVal === "P") {
            //         return 'Pending';
            //     } else if (oVal === "A") {
            //         return 'Approved';

            //     } else {
            //         return 'Rejected';

            //     }
            // },

            status: function (oVal) {
                if (oVal === "P") {
                    return 'Pending';
                }
                else if (oVal === "A") {
                    return 'Approved';
                }
                else if (oVal === "C") {
                    return 'Cancelled';
                }
                else {
                    return 'Rejected';
                }
            },

            fnState: function (sValue) {
                if (sValue === "P") {
                    return "Warning";
                } else if (sValue == "A") {
                    return "Success";
                } else {
                    return "Error";
                }
            },

            onPressSelfUser: function () {
                this._fnAPICall("");
                this.DependentCall("");
                this.LeavesCall("");
                this.fnHistory("");

            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },
            onDateChange: function (oEvent, sKey) {
                var dateValid = oEvent.getParameter('valid');
                if (!dateValid) {
                    oEvent.getSource().setValueState("Error");
                    if (sKey === "S") {
                        oEvent.getSource().setValueStateText("Enter the Start Date in format dd/MM/yyyy ");
                    } else {
                        oEvent.getSource().setValueStateText("Enter the End Date in format dd/MM/yyyy ");
                    }
                    return false;
                } else {
                    oEvent.getSource().setValueState("None");
                }
                if (sKey === 'S') {
                    this.getView().byId("idEndDate").setDateValue(null);
                    var eDate = this.getView().byId("idEndDate").getDateValue();
                    var sDate = oEvent.getSource().getDateValue();
                    var oEMaxDate = new Date();
                    var oMaxDate = new Date(sDate.getFullYear(), sDate.getMonth() + 1, 0, 5, 30);
                    if (oEMaxDate.getMonth() === sDate.getMonth() && oEMaxDate.getFullYear() === sDate.getFullYear()) {
                        this.getView().getModel("CreateLocalMDL").setProperty("/oEDMaxDate", oEMaxDate);
                    } else {
                        this.getView().getModel("CreateLocalMDL").setProperty("/oEDMaxDate", oMaxDate);
                    }
                    //var oMaxdate= add_months(sDate.getMonth(),6);
                    this.getView().getModel("CreateLocalMDL").setProperty("/oEDMinDate", sDate);
                    if (eDate !== null && sDate !== null) {
                        if (eDate.getTime() < sDate.getTime()) {
                            oEvent.getSource().setValueState("Error");
                            oEvent.getSource().setValueStateText(" start Date should not be greater than  End Date");
                        } else {
                            oEvent.getSource().setValueState("None");
                            this.getView().byId("idEndDate").setValueState("None");

                        }

                    }
                }
                else {
                    var sDate = this.getView().byId("idStartDate").getDateValue();
                    var eDate = oEvent.getSource().getDateValue();
                    var oMinDate = new Date(eDate.getFullYear(), eDate.getMonth() + 1, 0, 5, 30);
                    this.getView().getModel("CreateLocalMDL").setProperty("/oMinDate", oMinDate);

                    //var oMaxdate= sDate.setMonth(sDate.getMonth() + 6);
                    // var oMaxdate= add_months(sDate.getMonth(),6);
                    if (eDate !== null && sDate !== null) {
                        if (eDate.getTime() < sDate.getTime()) {
                            oEvent.getSource().setValueState("Error");
                            oEvent.getSource().setValueStateText(" End Date should not be less than  start Date");
                        } else {
                            oEvent.getSource().setValueState("None");
                            this.getView().byId("idStartDate").setValueState("None");
                        }


                    }
                }

            },

            onChangeDependant: function (oEvent) {

                var oSelectedItem = this.getView().byId("idComboBox").getSelectedItem();
                // oSelectedItem.getKey();
                var text = oSelectedItem.getText();
                //  oSelectedItem.getAdditionalText();
                var relationship = oSelectedItem.getAdditionalText();
                this.getView().getModel("HeaderMDL").setProperty("/Relationship", relationship);

                if (text == "Self") {
                    this.getView().byId("idrelation").setVisible(false);
                } else {
                    this.getView().byId("idrelation").setVisible(true);
                }
            },
            _fnValidateError: function () {
                var oMsg = "",
                    eDate = this.getView().byId("idEndDate"),
                    sDate = this.getView().byId("idStartDate"),
                    sUpload = this.getView().byId("UploadCollection"),
                    oLastDrawn = this.getView().byId("idLastDrawn").getValue(),
                    oStartDate = sDate.getDateValue(),
                    oEndDate = eDate.getDateValue(),
                    oComboBox = this.getView().byId("idComboBox").getSelectedKey();
                if (oComboBox === "") {
                    oMsg = oMsg + "please select the Requester/Self/dependent" + "\n";
                }
                if (eDate.getValue() === "") {
                    oMsg = oMsg + "End Date is Mandatory" + "\n";

                }
                if (Math.round(oLastDrawn) == 0) {
                    oMsg = oMsg + "Last Drawn Salary should not be zero" + "\n";

                }
                if (sDate.getValue() === "") {
                    oMsg = oMsg + "Start Date is Mandatory" + "\n";

                }
                if (sDate.getValueState() === "Error") {
                    oMsg = oMsg + "Start Date should be filled with correct value" + "\n";

                }
                if (eDate.getValueState() === "Error") {
                    oMsg = oMsg + "End Date should be filled with correct value" + "\n";

                }
                if (sUpload.getItems().length <= 0) {
                    oMsg = oMsg + "Attachment is Mandatory" + "\n";

                }
                if (oStartDate != null && oEndDate != null) {
                    if (oStartDate.getFullYear() !== oEndDate.getFullYear() || oStartDate.getMonth() !== oEndDate.getMonth()) {
                        oMsg = oMsg + " Please select the Same Month and Year in Start Date and End Date" + "\n";
                    }
                }
                return oMsg;
            },
            onPressCancel: function () {
                this.getView().byId("idEndDate").setDateValue(null);
                this.getView().byId("idStartDate").setDateValue(null);
                this.getView().byId("idComboBox").setSelectedKey("");
                this.getView().byId("UploadCollection").removeAllItems();
                this.getView().byId("idrelation").setValue("");

            },
            onPressSubmit: function () {
                var that = this;
                var oValid = this._fnValidateError();
                if (oValid !== "") {
                    MessageBox.error(oValid);
                    return false;
                }

                var oUpload = this.getView().byId('UploadCollection');
                var oModel = this.getView().getModel("HeaderMDL");
                //var oPayload = {};
                var oPayload = oModel.getProperty("/");
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);
                var sprnr = formatter.removeLeadingZeros(oModel.getProperty("/Pernr"));
                var sReqId = "RID" + oDatTime + sprnr;
                var sPernr = JSON.parse(JSON.stringify(oModel.getProperty("/Pernr")));
                //Reference of ReqId in Model for Attachment
                this.getView().getModel("CreateLocalMDL").setProperty("/RequestId", sReqId);
                oPayload.Reqid = sReqId;
                oPayload.Pernr = sPernr;
                oPayload.Attachment = [];
                oPayload.StaffName = JSON.parse(JSON.stringify(oModel.getProperty("/StaffName")));
                oPayload.BranchName = JSON.parse(JSON.stringify(oModel.getProperty("/BranchName")));
                oPayload.CadreName = JSON.parse(JSON.stringify(oModel.getProperty("/CadreName")));
                oPayload.ZoneName = JSON.parse(JSON.stringify(oModel.getProperty("/ZoneName")));
                oPayload.AccountNo = JSON.parse(JSON.stringify(oModel.getProperty("/AccountNo")));
                // if (oUpload.getItems().length > 0) {
                //     MessageToast.show("Uploading Attachment");

                //     this._uploadAttachments(sReqId, sPernr);
                // }
                sap.ui.core.BusyIndicator.show();
                this.getOwnerComponent().getModel("DistressRelief").create("/HeaderSet", oPayload, {
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        if (oUpload.getItems().length > 0) {
                            //MessageToast.show("Uploading Attachment");

                            that._uploadAttachments(sReqId, sprnr);
                        } else {
                            that.onPressCancel();
                            // MessageBox.success("Request: " + sReqId + " submitted and sent for approval ");
                            sap.m.MessageBox.success(
                                "Request: " + sReqId + " submitted and sent for approval ", {
                                title: "Information",
                                actions: [sap.m.MessageBox.Action.OK],
                                onClose: function (oAction) {
                                    if (oAction === "OK") {
                                        // that._fnAPICall(oData.Pernr);  
                                        if (sLPernr === sprnr) {
                                            that._fnAPICall("");

                                        } else {
                                            that._fnAPICall(sprnr);

                                        }
                                        //that._fnAPICall(sprnr);
                                        that.fnHistory(sprnr);
                                        that.LeavesCall(sprnr);
                                        that.DependentCall(sprnr);

                                    }
                                }
                            });
                        }
                        // that._fnAPICall("");
                        // that.onPressCancel();
                        // that.DependentCall(sprnr);
                        //that.LeavesCall(sprnr);


                    },
                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
                        var oMes = "Something went wrong while submiting the Data, Please try again";
                        if (!!oError.response) {
                            if (!!oError.response.body) {
                                oMes = JSON.parse(oError.response.body).error.message.value;
                            }
                        }
                        if (!!oError.responseText) {
                            oMes = JSON.parse(oError.responseText).error.message.value;
                        }
                        MessageBox.error(oMes);
                    }

                });

            },
            /*************************Upload Collection*********************************************** */
            onBeforeUploadStarts: function (oEvent) {

                var oModel = this.getView().getModel("HeaderMDL");
                var sPernr = oModel.getProperty("/Pernr");
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);

                var oCustomHeaderToken, oCustomHeaderString,
                    sCSRFToken = this.getOwnerComponent().getModel("DistressRelief").getSecurityToken(),
                    oFileName = oEvent.getParameter("fileName");

                oCustomHeaderToken = new UploadCollectionParameter({
                    name: "X-CSRF-Token",
                    value: sCSRFToken
                });
                oCustomHeaderString = new UploadCollectionParameter({
                    name: "slug",
                    value: sPernr + "|" + this.getView().getModel("CreateLocalMDL").getProperty("/RequestId") + "|" + oFileName
                });
                oEvent.getParameters().addHeaderParameter(oCustomHeaderString);
                oEvent.getParameters().addHeaderParameter(oCustomHeaderToken);

            },
            _uploadAttachments: function (sReqID, sprnr) {
                var that = this,
                    oFlag = 0,
                    sID = this.getView().byId('UploadCollection');
                //sID.setUploadUrl();

                // sap.ui.core.BusyIndicator.show();
                sID.attachUploadComplete(function (data) {
                    oFlag++;
                    // sap.ui.core.BusyIndicator.hide();                    
                    if (oFlag === 1) {
                        if (data.mParameters.files[0].status >= 400) {
                            MessageBox.success("Request: " + sReqID + " submitted and sent for approval without attachment");
                        } else {
                            MessageBox.success("Request: " + sReqID + " submitted and sent for approval with attachment");
                        }
                        //sID.setItems([]);

                        if (sLPernr === sprnr) {
                            that._fnAPICall("");

                        } else {
                            that._fnAPICall(sprnr);

                        }
                        that.onPressCancel();
                        that.fnHistory(sprnr);
                        that.LeavesCall(sprnr);
                        that.DependentCall(sprnr);

                    }

                });
                sID.upload();

            },


            onChangeSection: function (oEvt) {
                var oTitle = oEvt.getSource().getSelectedSection();
                var spernr = this.getView().getModel("HeaderMDL").getProperty("/Pernr");
                if (oTitle.split("--")[oTitle.split("--").length - 1] === "ObjectPageSection1") {
                    this.getView().byId("idBtnSubmit").setVisible(false);
                    this.getView().byId("idBtnCancel").setVisible(false);
                    this.getView().byId("idFooterToolbar").setVisible(false);
                } else {
                    this.getView().byId("idBtnSubmit").setVisible(true);
                    this.getView().byId("idBtnCancel").setVisible(true);
                    this.getView().byId("idFooterToolbar").setVisible(true);
                    this.getView().byId("idClaimHistoryTable").removeSelections(true);
                    this.getView().byId("idReqCancel").setVisible(false);
                }
            },

            // onChangeSection: function (oEvt) {
            //     var oTitle = oEvt.getSource().getSelectedSection();
            //     var spernr = this.getView().getModel("HeaderMDL").getProperty("/Pernr");
            //     if (oTitle.split("--")[oTitle.split("--").length - 1] === "ObjectPageSection1") {
            //         this.getView().byId("idBtnSubmit").setVisible(false);
            //         this.getView().byId("idBtnCancel").setVisible(false);

            //     } else {
            //         this.getView().byId("idBtnSubmit").setVisible(true);
            //         this.getView().byId("idBtnCancel").setVisible(true);

            //     }
            // },



            // history Call
            fnHistory: function (sParam) {
                var sPernr,
                    otherPernr = "";
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    sPernr = fnGetuser.substring(2, 7);
                    //sPernr = "21886";
                    //sPernr = "16987";
                    // sPernr="32990";
                    //sPernr = "16652";

                } else {
                    //  sPernr = "00022924";
                }
                if (sParam !== "") {
                    sPernr = sParam;

                }
                // var sPernr="32990";  
                // var sPernr=this.getView().getModel("HeaderMDL").getProperty("/Pernr");              

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                this.getView().setBusy(true);
                this.getOwnerComponent().getModel("DistressRelief").read("/ClaimHistorySet", {
                    filters: aFilters,
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        this.getView().getModel("DistressHistoryModel").setProperty("/", oData);


                    }.bind(this),
                    error: function (error, response) {
                        this.getView().setBusy(false);
                        this.getView().getModel("DistressHistoryModel").setProperty("/", []);
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }
                        MessageBox.error(oMes);
                    }.bind(this)
                });


            },

            onRowSelection: function (oEvent) {
                var oSelectedObj = oEvent.getSource().getSelectedItem().getBindingContext('DistressHistoryModel').getObject();
                var oReqStatus = oSelectedObj.ClaimStatus;
                var oModel = this.getView().getModel("HeaderMDL");
                var oPayload = oModel.getProperty("/");
                if (oReqStatus == "P") {
                    this.getView().byId("idReqCancel").setVisible(true);

                } else {
                    this.getView().byId("idReqCancel").setVisible(false);
                }
            },

            onRequestCancel: function () {
                var that = this;
                var oSelectedObject = this.getView().byId("idClaimHistoryTable").getSelectedItem().getBindingContext('DistressHistoryModel').getObject();
                var sprnr = oSelectedObject.Pernr;
                var oModel = this.getView().getModel("HeaderMDL");
                var oPayload = oModel.getProperty("/");
                var sReqId = oSelectedObject.Reqid;
                oPayload.ClaimStatus = "C";
                oPayload.Reqid = sReqId;
                oPayload.ReliefSdate = oSelectedObject.ReliefSdate;
                oPayload.ReliefEdate = oSelectedObject.ReliefEdate;
                oPayload.ClaimDate = oSelectedObject.ClaimDate;
                oPayload.RejectionReason = "Cancelled by user";
                oPayload.StaffName = JSON.parse(JSON.stringify(oModel.getProperty("/StaffName")));
                oPayload.BranchName = JSON.parse(JSON.stringify(oModel.getProperty("/BranchName")));
                oPayload.CadreName = JSON.parse(JSON.stringify(oModel.getProperty("/CadreName")));
                oPayload.ZoneName = JSON.parse(JSON.stringify(oModel.getProperty("/ZoneName")));
                oPayload.AccountNo = JSON.parse(JSON.stringify(oModel.getProperty("/AccountNo")));
                oPayload.Attachment = [];
                sap.ui.core.BusyIndicator.show();
                this.getOwnerComponent().getModel("DistressRelief").create("/HeaderSet", oPayload, {
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        var oMsggg = "Request: " + sReqId + " has been Cancelled by you";
                        sap.m.MessageBox.success(
                            oMsggg, {
                            title: "Information",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    that.getView().byId("idClaimHistoryTable").removeSelections(true);
                                    that.getView().byId("idReqCancel").setVisible(false);
                                    that.fnHistory(sprnr);

                                }
                            }
                        });

                    },
                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
                        var oMes = "Something went wrong while submiting the Data,Please try again";
                        if (!!oError.response) {
                            if (!!oError.response.body) {
                                oMes = JSON.parse(oError.response.body).error.message.value;
                            }
                        }
                        if (!!oError.responseText) {
                            oMes = JSON.parse(oError.responseText).error.message.value;
                        }
                        MessageBox.error(oMes);
                    }

                });

            }




        });
    });
