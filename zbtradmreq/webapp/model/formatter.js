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
        zoneslice: function (oVal) {
            if (!!oVal) {
                return oVal.split("(")[1].slice(0, -1);

            }
        },
        makeEmpty: function (oZero) {
            if (parseInt(oZero) === 0) {
                return '';
            } else {
                return oZero;
            }

        },
        eCode: function (oCode) {
            if (oCode === "Z") {
                return "Zone Code";
            } 
            else if (oCode === "B") {
                return "Branch Code";
            }
            else if (oCode === "AR") {
                return "Branch Code";
            } else {
                return "Department Code";
            }
        },
        eCodeVisible: function (oCode) {
            if (oCode === "Z" || oCode === "B") {
                return true;
            } else {
                return false;
            }
        },

        forAward: function (sValue) {
            if (sValue === "SU" || sValue === "SP" || sValue === "CL" || sValue === "PT") {
                return true;
            } else {
                return false;
            }
        },

        forOfficer: function (sValue) {
            if (sValue === "G1" || sValue === "G2" || sValue === "G3" || sValue === "G4" || sValue === "G5") {
                return true;
            } else {
                return false;
            }
        },

        forVZone: function (sValue) {
            if (sValue === "G1" || sValue === "G2" || sValue === "G3") {
                return true;
            } else {
                return false;
            }
        },
        oWidth: function (sValue) {
            if (sValue == "B") {
                return false;
            }
            else {
                return true;
            }
        },
        forVCluster: function (sValue) {
            if (sValue === "G4" || sValue === "G5") {
                return true;
            } else {
                return false;
            }
        },


        eDescription: function (ovall) {
            if (ovall === "Z") {
                return "Zone Description";
            } else if (ovall === "B") {
                return "Branch Description";

            } else if (ovall === "C") {
                return "Cluster Description";

            } else if (ovall === "AR") {
                return "Branch Description";
            }
            else {
                return "Reason Text";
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

        removeLeadingZeros: function (oVal) {
            if (!!oVal) {
                return oVal.replace(/^0+/, "")
            }

        },

        // Status: function (sValue) {
        //     if (sValue === "A1" || sValue === "A2") {
        //         return "Pending for approval";
        //     } else if (sValue === "A3" || sValue === "TO" || sValue === "HO") {
        //         return "Sent to HO";
        //     } else if (sValue === "R") {
        //         return "Cancelled";
        //     } else {
        //         return "Completed";

        //     }
        // },
        Status: function (sValue) {
            if (sValue === "A2") {
                return "Pending for approval";
            } else if (sValue === "A1" || sValue === "A3" || sValue === "TO" || sValue === "HO") {
                return "Sent to HO";
            } else if (sValue === "R") {
                return "Cancelled";
            } else {
                return "Completed";

            }
        },

        State: function (sValue) {
            if (sValue === "P") {
                return "Warning";
            } else if (sValue == "A") {
                return "Success";
            } else {
                return "Error";
            }
        }

    };
    return formatter;
}, true);