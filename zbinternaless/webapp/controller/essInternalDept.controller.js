sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageBox) {
        "use strict";

        return Controller.extend("zbinternaless.controller.essInternalDept", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("RouteessInternalDept").attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function () {
                debugger;
                // URL Restrictions for out of BOM Network
                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.in")) ||                                         (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                        title: "Error",
                    });

                    return;
                }
                var that = this,
                    oModel = new JSONModel();
                this.getView().setModel(oModel, "oEssMdl");
                this._fnGetCall();
            },

            _fnGetCall: function () {
                var sPernr;
                var that = this;
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    sPernr = fnGetuser.substring(2, 7);
                    //  sPernr="29183";
                    // sPernr="14084";

                } else {
                    // sPernr="25646";
                }
                sap.ui.core.BusyIndicator.show();
                this.getOwnerComponent().getModel().read("/HeaderSet(RequestId='',Pernr='" + sPernr + "')", {
                    urlParameters: {
                        "$expand": 'IntDeputation'
                    },
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("oEssMdl").setProperty("/", oData);
                    },
                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
                        var oMes = "Something went wrong while fecting the Data,Please try again";
                        if (!!oError.response) {
                            if (!!oError.response.body) {
                                oMes = JSON.parse(oError.response.body).error.message.value;
                            }
                        }
                        MessageBox.error(oMes);


                    }
                });
            },
            State: function (sValue) {
                if (sValue === "P") {
                    return "Success";
                }
                else {
                    return "Error";
                }
            },

            onSearchTable: function (oEvent) {
                var that = this;
                var aFilter = [];
                var orFilter = [];
                var sValue = oEvent.getParameters().newValue.trim();
                orFilter.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("RequestType", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("RefRequestId", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("ZdepuZoneName", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("ZdeputedBranchName", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("zreqStatus", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("Zcomment", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("ZdepuStartDt", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("ZdepuEndDt", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("ZdepuOrderIssueDt", sap.ui.model.FilterOperator.Contains, sValue));


                aFilter.push(new sap.ui.model.Filter(orFilter, false));
                this.getView().byId("idClaimHistoryTable").getBinding("rows").filter(aFilter);
            },

        });
    });
