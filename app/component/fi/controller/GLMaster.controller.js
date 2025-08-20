 sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (Controller, Filter, FilterOperator) {
    "usestrict";
    return Controller.extend("project1.component.fi.controller.GLMaster", {

        onInit: function() {
            this.getOwnerComponent().getRouter()
                .getRoute("GLMaster") // ← GLMasterTable 있는 라우트명
                .attachPatternMatched(this.onRefreshGLMaster, this);
        },

        onRefreshGLMaster: function() {
            this.byId("GLMasterTable").getBinding("rows").refresh();
        },

        onFiHome: function() {
            this.getOwnerComponent().getRouter().navTo("Fi_home");
            console.log("here")
        },
        onReset: function() {
            this.onClear();
            this.onSearch();

        },
        onClear: function () {
            var oView = this.getView();
            oView.byId("glId").setValue("");
            oView.byId("description").setValue("");
            oView.byId("chartOfAccounts").setSelectedKey("");
            oView.byId("accountType").setSelectedKey("");
        },
        onSearch: function () {
            var glId            = this.byId("glId").getValue().trim();
            var description     = this.byId("description").getValue().trim();
            var chartOfAccounts = this.byId("chartOfAccounts").getSelectedKey(); // Select
            var accountType     = this.byId("accountType").getSelectedKey();     // Select
            var searchField     = this.byId("searchField").getValue();

            var aFilter = [];
            aFilter.push(new Filter("glId", FilterOperator.Contains, glId));
            aFilter.push(new Filter("description", FilterOperator.Contains, description));
            aFilter.push(new Filter("chartOfAccounts", FilterOperator.Contains, chartOfAccounts));
            aFilter.push(new Filter("accountType", FilterOperator.Contains, accountType));
            aFilter.push(new Filter("glId", FilterOperator.contains, searchField)); // 

            console.log(aFilter)

            this.byId("GLMasterTable").getBinding("rows").filter(aFilter);
        },
        onNavToDetail: function (oEvent) {
            let glid = oEvent.getParameter("row").getBindingContext().getProperty("glId");
            console.log(glid)
            this.getOwnerComponent().getRouter().navTo("GLMasterDetail", {num: glid});

        },
        onCreateGLMaster: function () {
            this.getOwnerComponent().getRouter().navTo("CreateGLMaster");
        }

    });
 });