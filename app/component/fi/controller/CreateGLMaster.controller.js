sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], (Controller, MessageToast, JSONModel, Filter, FilterOperator) => {
    "use strict";

    return Controller.extend("project1.component.fi.controller.CreateGLMaster", {
        onInit: function() {
            this.onClearField();
        },
        onMyRoutePatternMatched: function() {
            
        },
        onClearField: function() {
            this.byId("CreateGlId").setValue("");
            this.byId("CreateDescription").setValue("");
            this.byId("CreateAccountGroup").setValue("");
            this.byId("CreateGlAccountExplanation").setValue("");
            this.byId("CreateAffiliateNumber").setValue("");
            this.byId("CreateGroupChartOfAccounts").setValue("");
            this.byId("CreateChartOfAccounts").setSelectedKey("CACN");
            this.byId("CreateAccountType").setSelectedKey("Balance Sheet Account");
            this.byId("CreateCreateBlocked").setState(false);
            this.byId("CreatePlanningBlocked").setState(false);
            this.byId("CreatePostingBlocked").setState(false);
            this.byId("CreateMarkedForDeletion").setState(false);
        },
        onBack: function() {
            this.onClearField()
            this.getOwnerComponent().getRouter().navTo("GLMaster");
        },
        onCreate: async function() {

            // 데이터 읽기
            const CreateGlId = this.byId("CreateGlId").getValue();
            const CreateDescription = this.byId("CreateDescription").getValue();
            const CreateAccountGroup = this.byId("CreateAccountGroup").getValue();
            const CreateGlAccountExplanation = this.byId("CreateGlAccountExplanation").getValue();
            const CreateAffiliateNumber = this.byId("CreateAffiliateNumber").getValue();
            const CreateGroupChartOfAccounts = this.byId("CreateGroupChartOfAccounts").getValue();
            const CreateChartOfAccounts = this.byId("CreateChartOfAccounts").getSelectedKey();
            const CreateAccountType = this.byId("CreateAccountType").getSelectedKey();
            const CreateCreateBlocked = this.byId("CreateCreateBlocked").getState();
            const CreatePlanningBlocked = this.byId("CreatePlanningBlocked").getState();
            const CreatePostingBlocked = this.byId("CreatePostingBlocked").getState();
            const CreateMarkedForDeletion = this.byId("CreateMarkedForDeletion").getState();

            // 필수 입력값 확인
            if (!CreateGlId) {
                MessageToast.show("G/L 계정번호를 입력해 주세요.");
                this.byId("CreateGlid").focus();
                return;
            }

            if (!CreateDescription || !CreateDescription.trim()) {
                MessageToast.show("내역을 입력해 주세요.");
                this.byId("CreateDescription").focus();
                return;
            }

            if (!CreateGlAccountExplanation) {
                MessageToast.show("G/L 계정 설명을 입력해 주세요.");
                this.byId("CreateGlAccountExplanation").focus();
                return;
            }

            // GL Account 번호 확인
            const oModel = this.getView().getModel(); // OData V4 model
            const oBinding = oModel.bindList("/GLAccounts", null, null,
                [ new Filter("glId", FilterOperator.EQ, CreateGlId) ]
            );

            // 첫 1개만 확인
            const aCtx = await oBinding.requestContexts(0, 1);
            if (aCtx.length > 0) {
                MessageToast.show("이미 존재하는 계정번호입니다. 다른 계정번호를 입력해 주세요.");
                return;
            }

            // 길이 확인 (DB 설정값대)
            if ((CreateDescription || "").trim().length > 120) {
                MessageToast.show("내역은 120자 이내로 입력해 주세요.");
                this.byId("CreateDescription").focus();
                return;
            }

            if ((CreateAccountGroup || "").trim().length > 10) {
                MessageToast.show("계정 그룹은 최대 10자까지 입력해 주세요.");
                this.byId("CreateAccountGroup").focus();
                return;
            }

            if ((CreateGlAccountExplanation || "").trim().length > 60) {
                MessageToast.show("G/L 계정 설명은 60자 이내로 입력해 주세요.");
                this.byId("CreateGlAccountExplanation").focus();
                return;
            }

            if ((CreateAffiliateNumber || "").trim().length > 20) {
                MessageToast.show("관계사 번호는 최대 20자까지 입력할 수 있어요.");
                this.byId("CreateAffiliateNumber").focus();
                return;
            }

            if ((CreateGroupChartOfAccounts || "").trim().length > 10) {
                MessageToast.show("그룹 계정과목표는 최대 10자까지 입력해 주세요.");
                this.byId("CreateGroupChartOfAccounts").focus();
                return;
            }

            // validation 통과
            // JSONModel에 담기
            let temp = new JSONModel(this.temp).oData;
            temp.glId                 = CreateGlId;
            temp.description          = CreateDescription;
            temp.chartOfAccounts      = CreateChartOfAccounts;
            temp.accountType          = CreateAccountType;

            temp.accountGroup         = CreateAccountGroup;
            temp.glAccountExplanation = CreateGlAccountExplanation;
            temp.affiliateNumber      = CreateAffiliateNumber;
            temp.groupChartOfAccounts = CreateGroupChartOfAccounts;

            temp.createBlocked        = CreateCreateBlocked;
            temp.planningBlocked      = CreatePlanningBlocked;
            temp.postingBlocked       = CreatePostingBlocked;
            temp.markedForDeletion    = CreateMarkedForDeletion;

            temp.companies = [];

            console.log("here")

            await fetch("/odata/v4/gl/GLAccounts", {
                    method: "POST",
                    body: JSON.stringify(temp),
                    headers: {
                        "Content-Type": "application/json;IEEE754Compatible=true"
                    }
                });

            this.onClearField();
            this.onBack();
                        
        },
    });
});