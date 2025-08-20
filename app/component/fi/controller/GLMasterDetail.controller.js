sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "../formatter"
], (Controller, JSONModel, MessageToast, MessageBox, formatter) => {
    "use strict";

    return Controller.extend("project1.component.fi.controller.GLMasterDetail", {
        formatter: formatter,
        
        onInit: function () {
            const myRoute = this.getOwnerComponent().getRouter().getRoute("GLMasterDetail");
            myRoute.attachPatternMatched(this.onMyRoutePatternMatched, this);

            // editible 모델 설정
            const editModel = new JSONModel({
                edit: false
            })

            this.getView().setModel(editModel, "editModel")
        },
        onMyRoutePatternMatched: async function() {
            const glid = window.location.href.slice(-8); // glid 번호

            const GLMasterDetail = await $.ajax({
                type: "get",
                url: "/odata/v4/gl/GLAccounts?$filter=glId eq " + glid
            });

            let GLMasterDetailModel = new JSONModel(GLMasterDetail.value);
            console.log(GLMasterDetailModel)

            this.getView().setModel(GLMasterDetailModel, "GLMasterDetail")

            const GLMasterDetailCompany = await $.ajax({
                type: "get",
                url: "/odata/v4/gl/GLAccountCompanies?$filter=glAccount_glId eq " + glid
            });

            console.log(GLMasterDetailCompany)

            let GLMasterDetailCompanyModel = new JSONModel(GLMasterDetailCompany.value);
            this.getView().setModel(GLMasterDetailCompanyModel, 'GLMasterDetailCompanyModel');

        },
        onNavBack: function () {
            this.getOwnerComponent().getRouter().navTo("GLMaster");
        },
        onDelete: async function() {

            // 삭제할 G/L id
            const glid = window.location.href.slice(-8)
            console.log(glid)

            // composition 관계이므로 glaccount만 삭제하면 company도 삭제됨
            // 확인 팝업창
            MessageBox.confirm(
                "G/L계정 '" + glid + "'를 삭제하시겠습니까?",
                {
                    actions: [sap.m.MessageBox.Action.OK, sap.m.MessageBox.Action.CANCEL],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (action) {
                        if (action !== sap.m.MessageBox.Action.OK) return;
                        $.ajax({
                            url: "/odata/v4/gl/GLAccounts('" + glid + "')",
                            type: "DELETE",
                            headers: { "Content-Type": "application/json;IEEE754Compatible=true" },
                            success: () => {
                                MessageToast.show("G/L계정 " + glid + "이 삭제되었습니다.");
                                this.onNavBack()
                            },
                            error: () => MessageToast.show("삭제에 실패했습니다.")
                            });
                    }.bind(this)
                }
            );

        },
        onEdit: function() {
            const oModel = this.getView().getModel("editModel");
            oModel.setProperty("/edit", true);
        },
        onCancelEdit: function() {
            const oModel = this.getView().getModel("editModel");
            oModel.setProperty("/edit", false);
        },
        onModify: async function() {

             // 값 읽기 (편집 화면)
            const chartOfAccounts      = this.byId("editChartOfAccounts").getSelectedKey();
            const accountType          = this.byId("editAccountType").getSelectedKey();
            const description          = this.byId("editDescription").getValue().trim();
            const glAccountExplanation = this.byId("editGlAccountExplanation").getValue().trim();

            const createBlocked        = this.byId("editCreateBlocked").getSelected();
            const planningBlocked      = this.byId("editPlanningBlocked").getSelected();
            const postingBlocked       = this.byId("editPostingBlocked").getSelected();
            const markedForDeletion    = this.byId("editMarkedForDeletion").getSelected();

            // 필수 입력값 확인
            if (!chartOfAccounts || !accountType || !description || !glAccountExplanation) {
                MessageToast.show("계정과목표, G/L 계정 유형, 내역, G/L 계정 설명은 필수입니다.");
                return;
            }

            // 길이 확인 (테이블 스키마 기준)
            if (description.length > 120) {
                MessageToast.show("내역은 120자 이내로 입력해 주세요.");
                this.byId("editDescription").focus();
                return;
            }
            if (glAccountExplanation.length > 60) {
                MessageToast.show("G/L 계정 설명은 60자 이내로 입력해 주세요.");
                this.byId("editGlAccountExplanation").focus();
                return;
            }

            // PATCH payload (create 함수 스타일에 맞춰 temp 사용)
            let temp = new JSONModel(this.temp).oData;
            temp.chartOfAccounts      = chartOfAccounts;
            temp.accountType          = accountType;
            temp.description          = description;
            temp.glAccountExplanation = glAccountExplanation;

            temp.createBlocked        = createBlocked;
            temp.planningBlocked      = planningBlocked;
            temp.postingBlocked       = postingBlocked;
            temp.markedForDeletion    = markedForDeletion;

            // URL 키
            const glid = window.location.href.slice(-8);

            await fetch(`/odata/v4/gl/GLAccounts('${glid}')`, {
                method: "PATCH",
                body: JSON.stringify(temp),
                headers: {
                "Content-Type": "application/json;IEEE754Compatible=true",
                }
            });

            // 조회모드로 전환
            this.onCancelEdit();
            this.onMyRoutePatternMatched();
            
        },
        onCreateCompany: function() {
            const glid = window.location.href.slice(-8);
            this.getOwnerComponent().getRouter().navTo("CreateCompany", {num : glid})
        }
    });
});