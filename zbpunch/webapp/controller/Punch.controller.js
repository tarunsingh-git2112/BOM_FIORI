sap.ui.define([
    "zbpunch/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "zbpunch/model/formatter"

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, MessageToast, MessageBox, formatter) {
        "use strict";

        return BaseController.extend("zbpunch.controller.Punch", {
            formatter: formatter,
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('Punch').attachPatternMatched(this._onObjectMatched, this);

            },
            _onObjectMatched: function () {
                // URL Restrictions for out of BOM Network
                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                        title: "Error",
                    });
                    this.getView().byId("idOthersSwitchUserBtn").setVisible(false);
                    this.getView().byId("idSelfSwitchUserBtn").setVisible(false);
                    this.getView().byId("id_BtnSubmit").setVisible(false);
                    return;
                }
                var sPernr,
                    oPModel = new JSONModel([]);
                this.getView().setModel(oPModel, "oPModel");
                var oLocalModel = new JSONModel({
                    "todaysDate": new Date(),
                    "ReasonActions": [
                        {
                            "key": "01",
                            "text": "Transfer to Zone"
                        },
                        {
                            "key": "02",
                            "text": "Transfer to Branch"
                        }
                    ]
                });
                this.getView().setModel(oLocalModel, "oLocalModel");

                var oModel = new sap.ui.model.json.JSONModel();
                this.getView().setModel(oModel, "HistoryModel");

                this._fnAPICall("");
                this._fnHistoryCall("");
            },
            _fnAPICall: function (sParam) {
                var sPernr,
                    otherPernr = "";
                var Flag = "PN";
                var filters = [];
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    sPernr = fnGetuser.substring(2, 7);
                    //sPernr = "00022924";
                    // sPernr = "13596";
                    //sPernr = "26045";
                    //sPernr = "15440";

                } else {
                    //    sPernr = "13596";
                }
                if (sParam !== "") {
                    sPernr = sParam; //comment this.
                    // otherPernr = sParam;

                }
                filters.push(new sap.ui.model.Filter("flag", sap.ui.model.FilterOperator.EQ, "PN"));

                this.getView().setBusy(true);
                this.getOwnerComponent().getModel().read("/HEADERSet(RequestId='',Pernr='" + sPernr + "',TransferType='',flag='" + Flag + "')", {
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        if (!!oData) {
                            if (oData.Error !== "") {
                                MessageBox.error(oData.Error);
                                this.getView().getModel("oPModel").setProperty("/", []);
                                // this.getView().byId('id_BtnSubmit').setEnabled(false);
                            } else {
                                oData.refJoiningDate = new Date(JSON.parse(JSON.stringify(oData.ActJoiningDate)));
                                this.getView().getModel("oPModel").setProperty("/", oData);
                                if (oData.JoiningDate !== null && oData.ActJoiningDate !== null) {
                                    if (oData.ActJoiningDate.getTime() > oData.JoiningDate.getTime()) {
                                        sap.m.MessageBox.information("Actual Joining Date can not be more than Joining Date", {
                                            title: "Information",
                                            actions: [MessageBox.Action.OK],
                                            emphasizedAction: sap.m.MessageBox.Action.OK,
                                            onClose: function (oAction) {
                                                if (oAction === "OK") {
                                                    //this.getView().getModel("oPModel").setProperty("/JoiningDate", "");                                    
                                                }
                                            }
                                        });
                                    }
                                }

                            }
                            this.getView().getModel("oPModel").refresh(true);
                        }
                    }.bind(this),
                    error: function (error, response) {
                        this.getView().setBusy(false);
                        // this.getView().byId('id_BtnSubmit').setEnabled(false);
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
                this._fnHistoryCall(otherUser);
            },
            _fnHistoryCall: function (sParam) {
                var sPernr;
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    sPernr = fnGetuser.substring(2, 7);
                    //sPernr = "15440";

                    // sPernr = "13596";
                } else {
                    //    sPernr = "13596";
                    // "25265";
                }
                if (sParam !== "") {
                    sPernr = sParam;
                    //a="S";
                }
                this.getView().setBusy(true);
                var filters = [];
                filters.push(new sap.ui.model.Filter("pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                this.getOwnerComponent().getModel().read("/HistoryESSSet", {
                    filters: filters,
                    success: function (oData, response) {
                        this.getView().getModel("HistoryModel").setProperty("/", oData.results);
                        //  this.getView().getModel("AttachModel").setData(oData.results);
                        this.getView().getModel("HistoryModel").refresh(true);

                    }.bind(this),
                    error: function (error, response) {

                    }.bind(this)

                });
            },


            onPressSelfUser: function () {
                this._fnAPICall("");
                this._fnHistoryCall("");
            },

            onCheckBoxSelected: function (oEvent) {
                // var oSelected=oEvent.getSource().getSelected();
                // this.getView().getModel("oPModel").setProperty("/selected", oSelected);

            },
            onPressCancel: function () {
                this.getView().byId("id_care").setValue("");
                this.getView().byId("id_House").setValue("");
                this.getView().byId("idPostal").setValue("");
                this.getView().byId("id_Lane").setValue("");
                // this.getView().byId("idReason").setSelectedKey("");

            },
            _fnValidateError: function () {
                var oMes = "",
                    postalCode = this.getView().byId("idPostal"),
                    oJoinDate = this.getView().byId("idDatePicker");
                // oReason = this.getView().byId("idReason");
                if (postalCode.getValue() === "") {
                    oMes = oMes + "Postal Code is Mandatory" + "\n";
                }
                if (postalCode.getValue().length > 0 && postalCode.getValue().length < 6) {
                    oMes = oMes + "Postal Code should contains Exactly 6 digits" + "\n";
                }
                if (postalCode.getValueState() === "Error") {
                    oMes = oMes + "Please enter valid Postal code" + "\n";
                }
                if (oJoinDate.getValue() === "") {
                    oMes = oMes + "Joing date is Mandatory" + "\n";
                }
                if (oJoinDate.getValueState() === "Error") {
                    oMes = oMes + "Joing date should be filled with correct value" + "\n";
                }
                // if (oReason.getSelectedKey() === "") {
                //     oMes = oMes + "Reason For Action is Mandatory" + "\n";
                // }
                return oMes;
            },
            onPostalChange: function (oEvent) {
                var oCode = oEvent.getSource().getValue();
                if (isNaN(oCode) === true) {
                    oEvent.getSource().setValueState("Error");
                    oEvent.getSource().setValueStateText("Postal Code should be a number")
                } else {
                    oEvent.getSource().setValueState("None");

                }

            },
            onDateChange: function (oEvent) {
                var oValidDate = oEvent.getParameter('valid'),
                    oJoinValue = this.getView().getModel("oPModel").getProperty("/JoiningDate"),
                    oActJoinValue = this.getView().getModel("oPModel").getProperty("/ActJoiningDate"),
                    oRefValue = this.getView().getModel("oPModel").getProperty("/refJoiningDate"),
                    oRefDateValue = new Date(oRefValue.setHours(0, 0, 0, 0)),
                    oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "dd/MM/yyyy",
                    });
                if (!oValidDate) {
                    oEvent.getSource().setValueState("Error");
                    oEvent.getSource().setValueStateText("Joining date should be filled in format DD/MM/YYYY and should not be less than " + oFormatDate.format(oRefDateValue));
                } else {
                    oEvent.getSource().setValueState("None");
                }
                if (oJoinValue !== null && oActJoinValue !== null) {
                    if (oActJoinValue.getTime() > oJoinValue.getTime()) {
                        sap.m.MessageBox.information("Actual Joining date is greater than Proposed Joining date, hence, punch leave or Tour details if any", {
                            title: "Information",
                            actions: [MessageBox.Action.OK],
                            emphasizedAction: sap.m.MessageBox.Action.OK,
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    //this.getView().getModel("oPModel").setProperty("/JoiningDate", "");                                    
                                }
                            }
                        });
                    }
                }


            },
            onTextAreaChange: function (oEvent) {
                var oReason = oEvent.getSource().getValue();
                if (oReason.length > 20) {
                    oReason = oReason.slice(0, 20);
                    oEvent.getSource().setValue(oReason);
                }
            },
            onPressSubmit: function () {
                var that = this;
                var oValid = this._fnValidateError();
                if (oValid !== "") {
                    MessageBox.error(oValid);
                    return false;
                }
                var oModel = this.getView().getModel("oPModel");
                var oPayload = JSON.parse(JSON.stringify(oModel.getData()), function (key, value) {
                    if (key.includes("Date") && value) {
                        return new Date(value);
                    }
                    return value;
                });
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);
                var sprnr = formatter.removeLeadingZeros(oModel.getProperty("/Pernr"));
                // var sReqId = "PUNCH" + oDatTime + sprnr;
                var sPernr = JSON.parse(JSON.stringify(oModel.getProperty("/Pernr")));
                //var sReqId = JSON.parse(JSON.stringify(oModel.getProperty("/RequestId")));
                delete oPayload.refJoiningDate;
                //oPayload.RequestId = sReqId;
                oPayload.Pernr = sPernr;
                oPayload.Sname = JSON.parse(JSON.stringify(oModel.getProperty("/Sname")));
                oPayload.Pstlz = this.getView().byId("idPostal").getValue();
                oPayload.Name2 = this.getView().byId("id_care").getValue();
                oPayload.Stras = this.getView().byId("id_House").getValue();
                oPayload.Locat = this.getView().byId("id_Lane").getValue();
                //oPayload.Massn = this.getView().byId("idReason").getSelectedItem().getText();
                oPayload.RequestStatus = "P";
                sap.ui.core.BusyIndicator.show(true);
                this.getOwnerComponent().getModel().create("/HEADERSet", oPayload, {
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        // MessageBox.success("Request submitted and sent for approval successfully ");
                        if (oData.Error.length > 0) {
                            MessageBox.error(oData.Error);
                            return false;
                        }
                        that.onPressCancel();
                        if (oPayload.PlansAfRep === '00000000') {
                            var oDisplayMsg = "Joining is punched in Zone / Dept & further Posting shall be issued by Competent Authority";
                        } else {
                            var oDisplayMsg = "Joining Report Submitted For Approval";
                        }
                        sap.m.MessageBox.success(
                            oDisplayMsg, {
                            title: "Information",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    // that._fnAPICall(oData.Pernr);   
                                    that.onNavDashboard();
                                }
                            }
                        });
                        // that._fnAPICall(oData.Pernr);
                        // this.getView().byId("id_care").setValue("");
                        // this.getView().byId("id_House").setValue("");
                        // this.getView().byId("idPostal").setValue("");
                        // this.getView().byId("id_Lane").setValue("");
                        // this.getView().byId("idReason").setValue("");


                    },
                    error: function (oError) {
                        this.getView().setBusy(false);
                        var oMes = "Something went wrong while submiting the Data,Please try again";
                        // that._fnHide();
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
            Status: function (sValue) {
                if (sValue === "P") {
                    return "Pending";
                } else if (sValue === "A") {
                    return "Approved";
                } else if (sValue === "R") {
                    return "Rejected";
                }
            },
            State: function (sValue) {
                if (sValue === "P") {
                    return "Warning";
                } else if (sValue == "A") {
                    return "Success";
                } else {
                    return "Error";
                }
            },
            onNavDashboard: function () {
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        semanticObject: Transfer,
                        action: manage
                    }
                })) || "";
                oCrossAppNavigator.toExternal({
                    target: {
                        shellHash: hash
                    }
                });
            }
        });
    });
