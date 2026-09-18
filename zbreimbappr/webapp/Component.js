sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel",
    "zbreimbappr/model/models"
], function (UIComponent, JSONModel, models) {
    "use strict";

    return UIComponent.extend("zbreimbappr.Component", {

        metadata: {
            manifest: "json"
        },

        init: function () {

            UIComponent.prototype.init.apply(this, arguments);

            if (models && models.createDeviceModel) {
                this.setModel(models.createDeviceModel(), "device");
            }

            var oProjectData = new JSONModel({
                HeaderDetails: {},
                PendingItemsList: [],
                PendingItemsListLength: 0,
                oSelectedRow: {}
            });

            sap.ui.getCore().setModel(oProjectData, "ProjectData");

            this.getRouter().initialize();
        }
    });
});