sap.ui.define([
    "sap/ui/core/format/DateFormat",
    "sap/ui/core/Locale"
], function (DateFormat, Locale) {
     "use strict";

     return {
        createdAtToAMPM: function (v) {
            if (!v) return "";
            var d = new Date(v);
            if (isNaN(d)) return v;

            // AM/PM 영문 표기를 원하면 en 로케일 사용
            var oFmt = DateFormat.getDateTimeInstance({
                pattern: "yyyy. M. d. a h:mm:ss"   // 점 구분 + AM/PM + 시:분:초
            }, new Locale("en"));

            return oFmt.format(d); // 로컬 타임존 기준으로 표시
        }
     }
})