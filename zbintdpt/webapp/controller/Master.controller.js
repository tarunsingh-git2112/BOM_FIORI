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
      return Controller.extend("zbintdpt.controller.Master", {
        onInit: function () {
          MainLocalMDL = new JSONModel([]);
          this.getView().setModel(MainLocalMDL, "MainLocalMDL");
          MainLocalMDL.setSizeLimit("10000");
          var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
          oRouter.attachRouteMatched(this.routeMatched, this);
        },
  
        // To show current selected view (when page is refreshed)
        routeMatched: function (oEvent) {
        //   var oParameters = oEvent.getParameters();
        //   var sRouteName = oParameters.name; // Our route name]
        //   if (sRouteName === "Pension") {
        //     this.onPressPension();
        //   } else if (sRouteName === "PF") {
        //     this.onPressPF();
        //   }
        //   //  else if (sRouteName === "PF") {
        //   //   this.onPressGratuity();
        //   // }
        },
  
        onPressEmployeeList: function () {
            // this.getOwnerComponent().getRouter().navTo("MyJobs");
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("MyJobs");
            this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
            this.getView().getModel("MainLocalMDL").setProperty("/EmployeeListBtnType", "Emphasized");
            this.getView().getModel("MainLocalMDL").setProperty("/JobAssignmentBtnType", "Transparent");
            this.getView().getModel("MainLocalMDL").setProperty("/JobFamilyType", "Transparent");
          
    
          },
          onPressFamily: function () {
            this.getOwnerComponent().getRouter().navTo("Family");
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("Family");
            this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
            this.getView().getModel("MainLocalMDL").setProperty("/EmployeeListBtnType", "Transparent");
            this.getView().getModel("MainLocalMDL").setProperty("/JobAssignmentBtnType", "Transparent");
            this.getView().getModel("MainLocalMDL").setProperty("/JobFamilyType", "Emphasized");
          
    
          },
    
          onPressJobAssignment: function () {
            this.getOwnerComponent().getRouter().navTo("JobAssignment");
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("JobAssignment");
            this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
            this.getView().getModel("MainLocalMDL").setProperty("/EmployeeListBtnType", "Transparent");
            this.getView().getModel("MainLocalMDL").setProperty("/JobAssignmentBtnType", "Emphasized");
          
    
          },
      });
    });
  