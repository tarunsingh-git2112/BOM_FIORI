sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "zbtradmreq/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "sap/m/upload/Uploader",
    "zbtradmreq/model/formatter",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, MessageBox, MessageToast, UploadCollectionParameter, Uploader, formatter) {
        "use strict";

        var that,
            sPernr,
            sOthersPernr,
            HeaderMDL,
            ApproverListMDL,
            ClaimListMDL,
            HCancelModel;
        return BaseController.extend("zbtradmreq.controller.ListView", {
            formatter: formatter,
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("ListView").attachPatternMatched(this._onObjectMatched, this);
                that = this;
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
                    // this.getView().byId("idCreateReq").setVisible(false);
                    return;
                }
                HeaderMDL = new JSONModel([]);
                that.getView().setModel(HeaderMDL, "HeaderMDL");

                ApproverListMDL = new JSONModel([]);
                that.getView().setModel(ApproverListMDL, "ApproverListMDL");

                ClaimListMDL = new JSONModel([]);
                that.getView().setModel(ClaimListMDL, "ClaimListMDL");

                HCancelModel = new JSONModel([]);
                this.getView().setModel(HCancelModel, "HCancelModel");

                this._fnAPICall();
            },

            _fnAPICall: function (sParam) {
                if (sParam !== "") {
                    sPernr = sParam;
                }

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "15440";
                // sPernr = "35236";
                oBackEndModel.read("/HEADERSet(RequestId='',Pernr='" + sPernr + "',NewBranch='',AdmReq='X')", {
                    urlParameters: {
                        "$expand": "BranchList,ClaimHistorySet"
                    },
                    success: (this._fGetHeaderSuccess),
                    error: (this._fBackEndInvocationError)
                });
            },

            _fGetHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                that.getView().getModel("HeaderMDL").setData(oData);
                that.getView().getModel("ApproverListMDL").setData(oData.BranchList.results);
                that.getView().getModel("ClaimListMDL").setData(oData.ClaimHistorySet.results);
            },

            onPressNext: function (oEvent) {
                let i = oEvent.getSource().getBindingContext("ApproverListMDL").sPath.slice(1);
                var Obj = oEvent.getSource().getBindingContext("ApproverListMDL").getObject();
                var AppType = Obj.AppType;

                this.getOwnerComponent().getRouter().navTo("Admin", {
                    AppType: AppType,
                });
            },

            onPressNext1: function (oEvent) {
                var Obj = oEvent.getSource().getBindingContext("ClaimListMDL").getObject();
                var RequestId = Obj.RequestId;
                var Pernr = Obj.Pernr;

                this.getOwnerComponent().getRouter().navTo("History", {
                    RequestId: RequestId,
                    Pernr: Pernr,

                });
            },

            _fnDisplayOtherPernr: function (otherUser) {
                this._fnAPICall(otherUser);
            },

            onSearchTable: function (oEvent) {
                var that = this;
                var aFilter = [];
                var orFilter = [];
                var sValue = oEvent.getParameters().newValue.trim();
                orFilter.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("CreateDate", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("RequestStatus", sap.ui.model.FilterOperator.Contains, sValue));
                aFilter.push(new sap.ui.model.Filter(orFilter, false));
                this.getView().byId("idHistory").getBinding("rows").filter(aFilter);
            },

            // Cancel Request
            onPress: function (oEvent) {
                var oSelectedItem = oEvent.getSource().getBindingContext("ClaimListMDL").getObject();
                this.getView().byId("idReqCancel").setVisible(true);
                this.getView().getModel("HCancelModel").setProperty("/", oSelectedItem);

            },

            onReqCancel: function () {
                var that = this, oTableObj;
                var oRows = this.getView().byId("idHistory").getRows();
                if (oRows.length > 0) {
                    oRows.forEach(function (ele) {
                        ele.getCells()[0].setSelected(false);
                    });
                }
                this.getView().byId("idReqCancel").setVisible(false);
                var oModel = this.getView().getModel("HCancelModel");
                var oPayload = oModel.getProperty("/");
                oPayload.RequestStatus = "C";
                var sPernr = oPayload.Pernr;
                sap.ui.core.BusyIndicator.show();
                that.getOwnerComponent().getModel().create("/ClaimHistorySet", oPayload, {
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        sap.m.MessageBox.success(
                            "Request Cancelled", {
                            title: "Success",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    that._fnAPICall();
                                    // that.getOwnerComponent().getRouter().navTo("ListView");

                                }
                            }
                        });
                    },
                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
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

            onChangeSection: function (oEvent) {
                var selectedsection = oEvent.getSource().getSelectedSection();
                if (selectedsection.includes('ObjectPageSectionId1') === true) {
                    this.getView().byId("idReqCancel").setVisible(false);
                } else {
                    this.getView().byId("idReqCancel").setVisible(false);
                    var oRows = this.getView().byId("idHistory").getRows();
                    if (oRows.length > 0) {
                        oRows.forEach(function (ele) {
                            ele.getCells()[0].setSelected(false);
                        });
                    }
                }
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },
        });
    });
