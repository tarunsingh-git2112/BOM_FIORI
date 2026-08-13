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
            if (oPernr !== "") {
                var trimmedPernr = oPernr.substring(3, 8);
                return trimmedPernr;
            } else {
                return oPernr;
            }
        },

        formatDate: function (oDate) {
            if (oDate) {
                var oFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd.MM.yyyy"
                });
                var formattedDate = oFormat.format(oDate);
                return formattedDate;
            } else {
                return oDate;
            }
        },

        removeLeadingZeros:function(oVal) {
            if(!!oVal){
                return oVal.replace(/^0+/, "") 
            }

        },
        fnStatus:function(sValue){
            if(sValue==="P"){ 
                return "Pending";
            }else if(sValue==="A") {
                return "Approved";
            }else {
                return "Cancelled";
            }
        },
        fnState:function(sValue){
          if(sValue === "P"){
              return "Warning";
          }else if(sValue == "A") {
             return "Success";
          }else {
             return "Error";
          }
        }

    };
    return formatter;
}, true);