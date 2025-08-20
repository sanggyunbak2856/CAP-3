 sap.ui.define([
    "sap/ui/core/mvc/Controller",
], function (Controller) {
    "usestrict";
    return Controller.extend("project1.component.fi.controller.Fi_home", {

        onGLMaster: function() {
            this.getOwnerComponent().getRouter().navTo("GLMaster");
        },

        onPosting: function() {
            this.getOwnerComponent().getRouter().navTo("Posting");
        }

    });
 });