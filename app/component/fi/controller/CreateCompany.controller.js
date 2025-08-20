sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel"
], (Controller, MessageToast, JSONModel) => {
    "use strict";

    return Controller.extend("project1.component.fi.controller.CreateCompany", {
        onInit: function() {
            this.onClear();

            const myRoute = this.getOwnerComponent().getRouter().getRoute("CreateCompany");
            myRoute.attachPatternMatched(this.onMyRoutePatternMatched, this);
        },
        onMyRoutePatternMatched: async function() {

            const glid = window.location.href.slice(-8)
            this.byId("CompanyCompanyGlAccount").setValue(glid);


            const tableData = await $.ajax({
                type: "GET",
                url:"/odata/v4/gl/GLAccountCompany(" +
                    "glAccount_glId='" + glid + ")"
            })
            const tableModel = new JSONModel(tableData);

            this.getView().setModel(tableModel, "tableModel");

        },
        onBack: function () {
            const glid = window.location.href.slice(-8);
            this.onClear();
            this.getOwnerComponent().getRouter().navTo("GLMasterDetail", {num : glid});
        },
        onCreate: async function () {
            const temp = {};
            temp.glAccount_glId     = this.byId("CompanyCompanyGlAccount").getValue();
            temp.companyCode        = this.byId("CompanyCompanyCode").getValue();
            temp.companyName        = this.byId("CompanyCompanyName").getValue();
            temp.controllingArea    = this.byId("CompanyControllingArea").getValue();
            temp.accountCurrency    = this.byId("CompanyAccountCurrency").getValue();
            temp.openItemMgmt       = this.byId("CompanyOpenItemMgmt").getState();
            temp.groupOpenItemMgmt  = this.byId("CompanyGroupOpenItemMgmt").getState();
            temp.autoPostingOnly    = this.byId("CompanyAutoPostingOnly").getState();
            temp.postingBlocked     = this.byId("CompanyPostingBlocked").getState();
            temp.markedForDeletion  = this.byId("CompanyMarkedForDeletion").getState();

            // 검증
            // 필수 값 체크
            if (!temp.glAccount_glId) {
                MessageToast.show("G/L 계정번호를 입력해주세요.");
                return;
            }

            // 키 값 중복 체크
            try {
                const keyUrl =
                    "/odata/v4/gl/GLAccountCompanies(" +
                    "glAccount_glId='" + temp.glAccount_glId + "'," +
                    "companyCode='"    + temp.companyCode + "')";

                // 단건 조회 시도
                await $.ajax({
                    type: "GET",
                    url: keyUrl,
                    dataType: "json",
                    global: false // 전역 ajaxError 핸들러 안타도록
                });

                // 정상 조회일 때는 중복값이 존재하므로 종료 함수
                MessageToast.show("이미 존재하는 G/L 계정-회사 코드 조합입니다.");
                return;

            } catch (xhr) {
                if (xhr && xhr.status === 404) {
                    // 404가 나와야 정상 동작할 수 있으므로 진행함
                } 
            }

            // 필수값 입력 확인
            if (!temp.companyCode) {
                MessageToast.show("회사코드를 입력해주세요.");
                this.byId("CompanyCompanyCode").focus();
                return;
            }
            if (!temp.companyName) {
                MessageToast.show("회사명을 입력해주세요.");
                this.byId("CompanyCompanyName").focus();
                return;
            }
            if (!temp.accountCurrency) {
                MessageToast.show("통화를 입력해주세요.");
                this.byId("CompanyAccountCurrency").focus();
                return;
            }
            if (!temp.controllingArea) {
                MessageToast.show("관리 회계 영역을 입력해주세요.");
                this.byId("CompanyAccountCurrency").focus();
                return;
            }


            // 길이 체크
            if (temp.companyCode.length > 4) {
                MessageToast.show("회사 코드는 최대 4자리입니다.");
                return;
            }
            if (temp.companyName.length > 60) {
                MessageToast.show("회사명은 최대 60자입니다.");
                return;
            }
            if (temp.controllingArea.length > 4) {
                MessageToast.show("관리회계영역은 최대 4자리입니다.");
                return;
            }
            if (temp.accountCurrency.length > 3) {
                MessageToast.show("통화 코드는 최대 3자리입니다.");
                return;
            }

            await $.ajax({
                type: "POST",
                url: "/odata/v4/gl/GLAccountCompanies",
                data: JSON.stringify(temp),
                contentType: "application/json;IEEE754Compatible=true"
            });

            this.onClear();
            this.onBack();
        },
        onClear: function () {
            this.byId("CompanyCompanyGlAccount").setValue("");
            this.byId("CompanyCompanyCode").setValue("");
            this.byId("CompanyCompanyName").setValue("");
            this.byId("CompanyControllingArea").setValue("");
            this.byId("CompanyAccountCurrency").setValue("");
            this.byId("CompanyOpenItemMgmt").setState(false);
            this.byId("CompanyGroupOpenItemMgmt").setState(false);
            this.byId("CompanyAutoPostingOnly").setState(false);
            this.byId("CompanyPostingBlocked").setState(false);
            this.byId("CompanyMarkedForDeletion").setState(false);
        }
    });
});