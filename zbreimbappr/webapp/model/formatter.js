sap.ui.define([], function () {
    "use strict";

    return {
		/**
		 * Rounds the number unit value to 2 digits
		 * @public
		 * @param {string} sValue the number string to be rounded
		 * @returns {string} sValue with 2 digits rounded
		 */
        numberUnit: function (sValue) {
            if (!sValue) {
                return "0.00";
            }
            return parseFloat(sValue).toFixed(2);
        },

        formatPernr: function (sVal) {
            if (Number(sVal) === 0) {
                return ""
            } else {
                return Number(sVal).toString();
            }
        },

        ConcatinateValues: function (sVal1, sVal2) {
            if (sVal1 !== undefined || sVal2 !== undefined) {
                if (sVal1 !== "" && sVal2 !== "") {
                    return sVal1 + " (" + sVal2 + ")";
                } else if (sVal1 !== "" && sVal2 === "") {
                    return sVal1;
                } else if (sVal1 === "" && sVal2 !== "") {
                    return sVal2;
                } else {
                    return "";
                }
            } else {
                return "";
            }
        },

        formatNumber: function (sVal) {
            if (sVal === undefined || sVal === "") {
                return "";
            } else {
                return Number(sVal).toString();
            }
        },

        netPayableSanctionedAmount: function (sVal1, sVal2) {
            if (sVal1 !== undefined && sVal2 !== undefined) {
                if (sVal1 === "") {
                    sVal1 = "0";
                }
                if (sVal2 === "") {
                    sVal2 = "0";
                }
                return (parseFloat(sVal1) - parseFloat(sVal2)).toFixed(2);
            } else {
                return "0.00";
            }
        },

        vehicleType: function (sType) {
            if (sType === "12") {
                return "Four Wheeler";
            } else if (sType === "13") {
                return "Two Wheeler";
            } else {
                return "";
            }
        },

        //Fuel Declaration
        calculateSanctionedAmountDeclaration(sClaimAmount, sSanctionedAmount) {
            if (!sClaimAmount) {
                sClaimAmount = "0.00";
            }
            if (!sSanctionedAmount) {
                sSanctionedAmount = "0.00";
            }
            if (parseFloat(sClaimAmount) > parseFloat(sSanctionedAmount)) {
                return parseFloat(sSanctionedAmount).toFixed(2);
            } else {
                return parseFloat(sClaimAmount).toFixed(2);
            }
        },

        addClaimAmount: function (sVal1, sVal2) {
            if (sVal1 === "" || sVal1 === undefined) {
                sVal1 = "0.00";
            }

            if (sVal2 === "" || sVal2 === undefined) {
                sVal2 = "0.00";
            }
            var t = parseFloat(sVal1) + parseFloat(sVal2);
            return t.toFixed(2);

        }
    };
});