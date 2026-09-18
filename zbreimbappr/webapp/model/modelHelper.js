sap.ui.define([
    "sap/ui/model/json/JSONModel",
], function (JSONModel) {
    "use strict";

    return {
        getDataModel: function () {
            var oData = {
                "PendingItemsList": [],
                "PendingItemsListLength": "loading...",
                "ItemSet": []
            }
            return oData;
        }
    };
});