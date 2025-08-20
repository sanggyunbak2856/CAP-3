sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
], function (Controller, JSONModel) {
        "usestrict";

        let Today, CreateNum;

        return Controller.extend("project1.component.request.controller.CreateOrder",{

            onInit: function() {
                const myRoute = this.getOwnerComponent().getRouter().getRoute("CreateOrder");
                myRoute.attachPatternMatched(this.onMyRoutePatternMatched, this);
            },

            onMyRoutePatternMatched: function() {
                this.onClearField();
                CreateNum = window.location.href.slice(-10);

                let now = new Date();
                Today = now.getFullYear() + "-" + (now.getMonth() + 1).toString().padStart(2, '0') +
                        "-" + now.getDate().toString().padStart(2,'0');
                
                this.getView().byId("CreateReqNum").setValue(CreateNum);
                this.getView().byId("CreateReqDate").setValue(Today);

            },

            onCreate: async function() {
                let temp = new JSONModel(this.temp).oData;
                temp.request_product = this.byId("CreateReqGood").getValue();
                temp.request_quantity = parseInt(this.byId("CreateReqQty").getValue());
                temp.requestor = this.byId("CreateRequester").getValue();
                temp.request_reason = this.byId("CreateReqReason").getValue();
                temp.request_number = parseInt(CreateNum);
                temp.request_state="B";
                temp.request_date = Today;
                temp.request_estimated_price = parseInt(this.byId("CreateReqEstimatedPrice").getValue());

                await fetch("/odata/v4/request/Request", {
                    method: "POST",
                    body: JSON.stringify(temp),
                    headers: {
                        "Content-Type": "application/json;IEEE754Compatible=true"
                    }
                });
                this.onBack();
            },


            onBack: function() {
                this.getOwnerComponent().getRouter().navTo("Request");
            },

            onClearField: function () {
                this.getView().byId("CreateReqGood").setValue("");
                this.getView().byId("CreateReqQty").setValue("");
                this.getView().byId("CreateRequester").setValue("");
                this.getView().byId("CreateReqEstimatedPrice").setValue("");
                this.getView().byId("CreateReqReason").setValue("");
            }
    });
 });