sap.ui.define([], function () {
     "use strict";

     return {
        toOneDecimal: function (v) {
            if (v == null) return "";
            return parseFloat(v).toFixed(1) + "%";
        }
     }
})