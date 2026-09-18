sap.ui.define(["sap/ui/core/format/DateFormat"], function (DateFormat) {
	"use strict";
	var formatter = {

        typeFontChange: function (oText) {
            if (oText !== "") {
                this.addStyleClass("ClassFontChange");
            } else {
                return oText;
            }
            return oText;
        },

        trimPernr: function (oPernr) {
            if (oPernr == "" || oPernr == null || oPernr == undefined) {
                return oPernr;
            } else {
                var trimmedPernr = oPernr.substring(3, 8);
                return trimmedPernr;
            }
        },

        status: function (sValue) {
            if (sValue == "P") {
                var sStatus = "Pending";
                return sStatus;
            }
            if (sValue == "A") {
                var sStatus = "Approved";
                return sStatus;
            }
        },

        formatDate: function (oDate) {
            var oFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
                pattern: "dd.MM.yyyy"
            });
            if (oDate) {
                return oFormat.format(oDate);
            } else {
                return oDate;
            }
        },

    };
    return formatter;
}, true);