sap.ui.define([
    "sap/ui/core/UIComponent",
    "zbreimbursement7in1/model/models",
    "sap/ui/model/json/JSONModel"
], (UIComponent, models, JSONModel) => {

    "use strict";

    return UIComponent.extend("zbreimbursement7in1.Component", {

        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init() {

            // Call base component init
            UIComponent.prototype.init.apply(this, arguments);

            // Device model
            this.setModel(models.createDeviceModel(), "device");

            // Global model
            this.setModel(
                new JSONModel({
                    Layout: "OneColumn",
                    visible: true
                }),
                "oGlobalModel"
            );

            // Enable routing
            this.getRouter().initialize();
        }
    });
});