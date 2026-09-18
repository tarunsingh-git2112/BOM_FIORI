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

        removeLeadingZeros:function(oVal) {
            if(!!oVal){
                return oVal.replace(/^0+/, "") 
            }

        },

        trimPernr: function (oPernr) {
            if (oPernr !== "") {
                var trimmedPernr = oPernr.substring(3, 8);
                return trimmedPernr;
            } else {
                return oPernr;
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

        fnClaimStatus: function (oValue) {
            if (oValue === "APPROVE") {
                return "APPROVED";
              } else if (oValue === "REJECT") {
                return "REJECTED";
              } else if (oValue === "PROGRESS") {
                return "PROGRESS";
              } else {
                return "";
              }
        },

        fnStatusDis: function (oValue) {
            if (oValue === "A") {
                return "APPROVED";
              } else if (oValue === "R") {
                return "REJECTED";
              } else if (oValue === "P") {
                return "PROGRESS";
              } else {
                return "";
              }
        },

        fnStatusDisCBS: function (oValue) {
            if (oValue === "S") {
                return "SUCCESS";
              } else if (oValue === "N") {
                return "REJECTED";
              } else {
                return "";
              }
        },

        fnStatus: function (oValue) {
            if (oValue === "A") {
              return "Approved";
            } else if (oValue === "R") {
              return "Rejected";
            } else if (oValue === "P") {
              return "Pending";
            } else if (oValue === "C") {
              return "Cancelled";
            } else if (oValue === "S") {
                return "Success";
            } else if (oValue === "E") {
                return "Error";
            } else {
                return "";
            }
        }

    };
    return formatter;
}, true);