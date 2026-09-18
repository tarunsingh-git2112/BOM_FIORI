sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel) {
        "use strict";

        return Controller.extend("zbreimbursement7in1.controller.View1", {
            onInit: function () {
                var url = window.location.href.split('#')[0];

                if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                    // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
                    // this.getView().getModel("oGlobalModel").setProperty("/visible", true);
                } else if (sap.ui.Device.system.phone) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "OneColumn"); //initial one column layout for mobile
                    this.getView().getModel("oGlobalModel").setProperty("/visible", false);
                }
                if ((sap.ui.Device.system.desktop) && url.includes("testbomhrms.bankofmaharashtra.bank.in") || (sap.ui.Device.system.desktop) && url.includes("bomstaffhrms.bankofmaharashtra.bank.in")) {
                    this.getView().getModel("oGlobalModel").setProperty("/visible", false);
                }
            }
        });
    });