sap.ui.define([
    "sap/ui/core/mvc/Controller"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller) {
        "use strict";

        return Controller.extend("zpenincometax.controller.View1", {
            onInit: function () {
                var url = window.location.href.split('#')[0];

                if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                    // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
                    // this.getView().getModel("oGlobalModel").setProperty("/visible", true);
                } else if (sap.ui.Device.system.phone) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "OneColumn"); //initial one column layout for mobile
                    this.getView().getModel("oGlobalModel").setProperty("/visible", false);
                }
                if ((sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    this.getView().getModel("oGlobalModel").setProperty("/visible", false);
                }
            }
        });
    });
