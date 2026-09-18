sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "zbintdpt/model/formatter",
],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller, JSONModel, formatter) {
    "use strict";
    var MainLocalMDL;
    return Controller.extend("zbintdpt.controller.Family", {
      formatter: formatter,
      onInit: function () {
        this.getOwnerComponent().getRouter().getRoute("Family").attachPatternMatched(this._onObjectMatched, this);
      },

      // To show current selected view (when page is refreshed)
      _onObjectMatched: function (oEvent) {
        var RotationModel = new sap.ui.model.json.JSONModel();
        RotationModel.setData([]);
        this.getView().setModel(RotationModel, "RotationModel");

        var PLocalHistoryMDL = new sap.ui.model.json.JSONModel();
        PLocalHistoryMDL.setData([]);
        this.getView().setModel(PLocalHistoryMDL, "PLocalHistoryMDL");

        if (sap.ushell) {
          var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
          if (fnGetuser !== "DEFAULT_USER") {
            this.pernr = fnGetuser.substring(2, 7);
          }
          else {
            this.pernr = "15440"
          }
        }
        else {
          this.pernr = "15440";

        }
        this.getView()
          .getModel("familyService")
          .read("/HeaderSet(Pernr='" + this.pernr + "')", {
            urlParameters: {
              $expand: "ItemSet",
            },
            success: function (oData, response) {
              debugger;
              if (oData.Error !== "") {
                sap.m.MessageBox.error(oData.Error);
              } else {
                this.getView().getModel("RotationModel").setData(oData);
              }

              // this.getView().getModel("PLocalMDL").setData(oData.JobItemSet.results);
            }.bind(this),
            error: function (oError, response) {
              var bCompact = !!this.getView()
                .$()
                .closest(".sapUiSizeCompact").length;
              var sMessage = JSON.parse(oError.responseText).error
                .message.value;
              sap.m.MessageBox.error(sMessage, {
                styleClass: bCompact ? "sapUiSizeCompact" : "",
              });
            }.bind(this),
          });
      },
      onAfterRendering: function () {

      },
      onPressSwitchUser: function () {
        if (!this._idOpenDialogSwitchUser) {
          this._idOpenDialogSwitchUser = sap.ui.xmlfragment(
            "zbintdpt.Fragment.SwitchUser", this);
          this.getView().addDependent(this._idOpenDialogSwitchUser);
        }
        this._idOpenDialogSwitchUser.open();
      },
      onPressOKSwitchUser: function () {
        this.getView().getModel("oGlobalModel").setProperty("/selfPernr", this.pernr)
        this.pernr = sap.ui.getCore().byId("idOthersPerrn").getValue();
        this.getView()
          .getModel("familyService")
          .read("/HeaderSet(Pernr='" + this.pernr + "')", {
            urlParameters: {
              $expand: "ItemSet",
            },
            success: function (oData, response) {
              debugger;
              if (oData.Error !== "") {
                sap.m.MessageBox.error(oData.Error);
              } else {
                this.getView().getModel("RotationModel").setData(oData);
              }

              this._idOpenDialogSwitchUser.close();

            }.bind(this),
            error: function (oError, response) {
              this._idOpenDialogSwitchUser.close();
              var bCompact = !!this.getView()
                .$()
                .closest(".sapUiSizeCompact").length;
              var sMessage = JSON.parse(oError.responseText).error
                .message.value;
              sap.m.MessageBox.error(sMessage, {
                styleClass: bCompact ? "sapUiSizeCompact" : "",
              });
            }.bind(this),
          });
      },
      onPressCancelSwitchUser: function () {
        sap.ui.getCore().byId("idOthersPerrn").setValue("");
        this._idOpenDialogSwitchUser.close();
      },
      onPressSelfUser: function () {
        this.pernr = this.getView().getModel("oGlobalModel").getProperty("/selfPernr");
        this.getView()
          .getModel("familyService")
          .read("/HeaderSet(Pernr='" + this.pernr + "')", {
            urlParameters: {
              $expand: "ItemSet",
            },
            success: function (oData, response) {
              debugger;
              this.getView().getModel("RotationModel").setData(oData);
              // this.getView().getModel("PLocalMDL").setData(oData.JobItemSet.results);
            }.bind(this),
            error: function (oError, response) {
              var bCompact = !!this.getView()
                .$()
                .closest(".sapUiSizeCompact").length;
              var sMessage = JSON.parse(oError.responseText).error
                .message.value;
              sap.m.MessageBox.error(sMessage, {
                styleClass: bCompact ? "sapUiSizeCompact" : "",
              });
            }.bind(this),
          });
      },
      onPress: function (oEvent) {
        debugger;
        var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
        oRouter.navTo("FamilyDetails", {

          PfNo: this.getView().byId("idPernr").getText(),
          AppType: oEvent.getParameters().rowBindingContext.getProperty("AppType"),

        });
        this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
        this.getView().getModel("oGlobalModel").setProperty("/AppStartDate", oEvent.getParameters().rowBindingContext.getProperty("AppStartDate"));
        this.getView().getModel("oGlobalModel").setProperty("/AppEndDate", oEvent.getParameters().rowBindingContext.getProperty("AppEndDate"));
        this.getView().getModel("oGlobalModel").setProperty("/JobFamAppHead", oEvent.getParameters().rowBindingContext.getProperty("JobFamAppHead"));
        this.getView().getModel("oGlobalModel").setProperty("/Name", this.getView().byId("idEmpApptext").getText());
        this.getView().getModel("oGlobalModel").setProperty("/Designation", this.getView().byId("idDesignation").getText());
        this.getView().getModel("oGlobalModel").setProperty("/Branch", this.getView().byId("idBankBranchCode").getText());
        this.getView().getModel("oGlobalModel").setProperty("/Zone", this.getView().byId("idZone").getText());
        this.getView().getModel("oGlobalModel").setProperty("/Pernr", this.getView().byId("idPernr").getText());

      },
      onNavigate: function (oEvent) {
        var mParameters = {};
        var oFilter = new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, this.pernr);
        mParameters.filters = [oFilter];
        mParameters.success = function (oData, response) {
          sap.ui.core.BusyIndicator.hide();
          //  this.getView().byId("idClaimHistoryTable").setModel(this.getView().getModel("PLocalHistoryMDL"));
          this.getView().getModel("PLocalHistoryMDL").setData(oData.results);
        }.bind(this),
          mParameters.error = function (err) {
            sap.m.MessageBox.error(JSON.parse(err.responseText).error.message.value);
          }
        this.getView().getModel("familyService").read("/HistorySet", mParameters);
      },
      onPressEmployeeList: function () {
        var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
        oRouter.navTo("EmployeeList");
        this.getOwnerComponent().getRouter().navTo("EmployeeList");
        this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
        this.getView().getModel("MainLocalMDL").setProperty("/EmployeeListBtnType", "Emphasized");
        this.getView().getModel("MainLocalMDL").setProperty("/JobAssignmentBtnType", "Transparent");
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
