sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller, JSONModel) {
    "use strict";
    var MainLocalMDL;
    return Controller.extend("zbpensiontaxprojection.controller.Master", {
      onInit: function () {
        MainLocalMDL = new JSONModel([]);
        this.getView().setModel(MainLocalMDL, "MainLocalMDL");
        MainLocalMDL.setSizeLimit("10000");
        // var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
        // oRouter.attachRouteMatched(this.routeMatched, this);
      },

      // To show current selected view (when page is refreshed)
      // routeMatched: function (oEvent) {
      //   var oParameters = oEvent.getParameters();
      //   var sRouteName = oParameters.name; // Our route name
      //   if (sRouteName === "TaxProj") {
      //     this.onPressTaxProj();
      //   }
      // },

      onPressTaxProj: function () {
        // var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
        // oRouter.navTo("TaxProj");
        // this.getOwnerComponent().getRouter().navTo("TaxProj");
        this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
        this.getView().getModel("MainLocalMDL").setProperty("/TaxProjBtnType", "Emphasized");
        var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation"); // get a handle on the global X-AppNav service

        var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
          target: {
            semanticObject: "PensionPayroll",
            action: "displayTaxProjection"
          },
        })) || ""; // generate the Hash to display a Action
        oCrossAppNavigator.toExternal({
          target: {
            shellHash: hash
          }
        });
      }
    });
  });
