sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
], function (Controller, JSONModel) {
    "use strict";

    return Controller.extend("zbreimbursement7in1.controller.View1", {

        onInit: function () {

            var url = window.location.href.split("#")[0];
            var oGlobalModel = this.getOwnerComponent().getModel("oGlobalModel");

            console.log("oGlobalModel =", oGlobalModel);
            console.log("URL =", url);

            if (!oGlobalModel) {
                console.error("oGlobalModel not found");
                return;
            }

            if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {

                oGlobalModel.setProperty("/Layout", "TwoColumnsMidExpanded");
                oGlobalModel.setProperty("/visible", true);

            } else if (sap.ui.Device.system.phone) {

                oGlobalModel.setProperty("/Layout", "OneColumn");
                oGlobalModel.setProperty("/visible", false);
            }

            if (
                (sap.ui.Device.system.desktop &&
                    url.includes("testbomhrms.bankofmaharashtra.bank.in")) ||
                (sap.ui.Device.system.desktop &&
                    url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))
            ) {

                oGlobalModel.setProperty("/visible", false);
            }
        }

    });
});