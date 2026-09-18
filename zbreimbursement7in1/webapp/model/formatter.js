sap.ui.define(["sap/ui/core/format/DateFormat"], function (DateFormat) {
    "use strict";
    var formatter = {
        fnStatus: function (oValue) {
            if (oValue === "A") {
                return "Approved";
            } else if (oValue === "R") {
                return "Rejected";
            } else if (oValue === "P") {
                return "Pending";
            } else {
                return oValue;
            }
        },
        fnRemoveZero: function (oValue) {

            if (oValue !== null && oValue !== "") {
                if (oValue.startsWith("0") === true) {
                    return oValue.replace(/^0+/, '');
                } else {
                    return oValue;
                }
            }

        },

        fnCbsStatus: function (oValue) {

            if (oValue === "F") {
                return "Failed";
            } else if ((oValue === "A") || (oValue === "S")) {
                return "Approved";
            } else if (oValue === "E") {
                return "Error";
            } else if (oValue === "N") {
                return "No Value";
            } else if (oValue === "") {
                return "";
            }
        },

        formatSanctionAmt: function (sText) {
            if (sText) {
                sText = parseFloat(sText);
                return sText.toFixed(2).toString();
            }
            return sText;
        },

        fnUniType: function (oValue) {
            if (oValue === "Summer") {
                return "S";
            } else if (oValue === "Winter") {
                return "W";
            }
        },
        fnAddItems: function (oValue) {
            if (oValue === "RAIN") {
                return "RAIN COAT";
            } else {
                return oValue;
            }
        },
        typeFontChange: function (oText) {
            if (oText !== "") {
                this.addStyleClass("ClassFontChange");
            } else {
                return oText;
            }
            return oText;
        },

        claimMonth: function (oDate) {
            if (oDate) {
                var sclaimMonth = oDate.split('.')[1];
                var sclaimYear = oDate.split('.')[2];
                var sclaimMonthYear = sclaimMonth + "-" + sclaimYear;
                return sclaimMonthYear;
            }
            return oDate;
        },
        formatCbsStatus: function (oValue) {
            if (oValue === "F") {
                return "Failed";
            } else if ((oValue === "A") || (oValue === "S")) {
                return "Approved";
            } else if (oValue === "E") {
                return "Error";
            } else if ("N") {
                return "";
            } else {
                return "";
            }
        },
        // dateFormat: function (oDate) {
        //     var formattedDate;
        //     if ((oDate === "0000-00-00") || (oDate === "    -  -  ") || (oDate === undefined)) {
        //         formattedDate = "";
        //     } else {
        //         // var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
        //         //   pattern: "dd/MM/yyyy"
        //         // });
        //         var oDateFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
        //             pattern: "YYYYMMdd"
        //         });
        //         var oFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
        //             pattern: "dd/MM/yyyy"
        //         });
        //         formattedDate = oFormat.format(oDateFormat.parse(oDate));
        //     }
        //     return formattedDate;

        //  dateFormat1: function (oDate) {
        //     var formattedDate;
        //     if ((oDate === "0000-00-00") || (oDate === "    -  -  ") || (oDate === undefined)) {
        //         formattedDate = "";
        //     } else {
        //         // var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
        //         //   pattern: "dd/MM/yyyy"
        //         // });
        //         var oDateFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
        //             pattern: "YYYY-MM-dd"
        //         });
        //         var oFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
        //             pattern: "dd/MM/yyyy"
        //         });
        //         formattedDate = oFormat.format(oDateFormat.parse(oDate));
        //     }
        //     return formattedDate;
        // },

        dateFormat: function (oDate) {

    if (!oDate ||
        oDate === "" ||
        oDate === "00000000" ||
        oDate === "0000-00-00" ||
        oDate === "    -  -  ") {
        return "";
    }

    try {

        var oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
            pattern: "yyyyMMdd"
        });

        var oFormat = sap.ui.core.format.DateFormat.getDateInstance({
            pattern: "dd/MM/yyyy"
        });

        var oParsedDate = oDateFormat.parse(oDate);

        if (!oParsedDate) {
            return "";
        }

        return oFormat.format(oParsedDate);

    } catch (e) {
        return "";
    }
},

dateFormat1: function (oDate) {

    if (!oDate ||
        oDate === "" ||
        oDate === "0000-00-00" ||
        oDate === "    -  -  ") {
        return "";
    }

    try {

        var oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
            pattern: "yyyy-MM-dd"
        });

        var oFormat = sap.ui.core.format.DateFormat.getDateInstance({
            pattern: "dd/MM/yyyy"
        });

        var oParsedDate = oDateFormat.parse(oDate);

        if (!oParsedDate) {
            return "";
        }

        return oFormat.format(oParsedDate);

    } catch (e) {
        return "";
    }
},

eligibleAmountFormat: function (oAmount) {

    if (oAmount === undefined ||
        oAmount === null ||
        oAmount === "") {
        return "";
    }

    return parseInt(oAmount, 10).toString();
},
        fnDate: function (t) {
            debugger;
            var e, r = "DD-MM-YYYY",
                a = t;
            if (t !== "") {
                switch (r || (r = "MM/dd/YYYY"),
                r = r.toUpperCase()) {
                    case "DD.MM.YYYY":
                        e = /(\d{2})\.(\d{2})\.(\d{4})/;
                        a = t.replace(e, "$3-$2-$1");
                        break;
                    case "MM.DD.YYYY":
                        e = /(\d{2})\.(\d{2})\.(\d{4})/;
                        a = t.replace(e, "$3-$1-$2");
                        break;
                    case "YYYY.MM.DD":
                        e = /(\d{4})\.(\d{2})\.(\d{2})/;
                        a = t.replace(e, "$1-$2-$3");
                        break;
                    case "DD-MM-YYYY":
                        e = /(\d{2})\-(\d{2})\-(\d{4})/;
                        a = t.replace(e, "$3-$2-$1");
                        break;
                    case "MM/DD/YYYY":
                        e = /(\d{2})\/(\d{2})\/(\d{4})/;
                        a = t.replace(e, "$3-$1-$2");
                        break;
                    case "YYYY/MM/DD":
                        e = /(\d{4})\/(\d{2})\/(\d{2})/;
                        a = t.replace(e, "$1-$2-$3");
                }
                return new Date(a);
            }

        },

        formatCBSStatus: function (oText) {
            if (oText == "A") {
                return "Approved";
            } else if (oText == "F") {
                return "Failed";
            } else if (oText == "P") {
                return "Partial Pass";
            } else {
                return "";
            }
        },
        fnDateFormat: function (oValue) {
            var formattedDate;
            if (oValue !== "") {
                var oFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd-MM-yyyy"
                });
                formattedDate = oFormat.format(oValue);
            }
            return formattedDate;
        },


    };
    return formatter;
}, true);