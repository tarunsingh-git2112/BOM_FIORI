var MasterView;
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel) {
        "use strict";
        var MainLocalMDL, Name, that;

        return Controller.extend("zbpenincometax.controller.Master", {
            onInit: function () {
                //  
                MasterView = this;
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.attachRouteMatched(this.routeMatched, this);
                this._oMultiInput = sap.ui.getCore().byId('idPFNo');
                this.branch = "N";
                this.zone = "N";
            },
            onPressForm16: function (oEvent)
            {
                this.getOwnerComponent().getRouter().navTo("Form16");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().byId("btnfm16").setType("Emphasized"); //Emphasized based on id when pressed

                if (oEvent != undefined) {
                    this.fnsetButtonType(oEvent)
                }
            },

            onPressPLEncash: function (oEvent)
            {
                this.getOwnerComponent().getRouter().navTo("PLEncash");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().byId("btnplencash").setType("Emphasized"); //Emphasized based on id when pressed

                if (oEvent != undefined) {
                    this.fnsetButtonType(oEvent)
                }
            },
           
            // To show current selected view (when page is refreshed)
            routeMatched: function (oEvent) {
                var oParameters = oEvent.getParameters();
                var sRouteName = oParameters.name; // Our route name
                this.flag = false;
                if (sRouteName === "PLEncash") {
                    //    this.onPressPLEncash();
                }
                else if (sRouteName === "Form16") {
                    //   this.onPressForm16();
                }
                
            },


            _validateUser: function () {
                if (!this._ValidateDialog) {
                    this._ValidateDialog = sap.ui.xmlfragment(
                        "zbpenincometax.Fragments.ValidateUser",
                        this
                    );
                    this.getView().addDependent(this._ValidateDialog);
                }
                this._ValidateDialog.open();
            },
            onPressCancelpassword: function () {
                this._ValidateDialog.close();
            },

            onPressPassword: function () {
                var Enteredvalue = sap.ui.getCore().byId('idpassword').getValue();
                if (Name === "Form16") {
                    var PW = "Form123";
                    //    this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this.onPressForm16();
                        this._ValidateDialog.close();

                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                    this._ValidateDialog.destroy();
                    this._ValidateDialog = null;

                } else if (Name === "PLEncash") {
                    var PW = "Encash123";
                    // this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this.onPressPLEncash();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                    this._ValidateDialog.destroy();
                    this._ValidateDialog = null;
                }

            },
            fnsetButtonType: function (oEvent) {
                // debugger;
                var btnId = oEvent.getSource().getId(), that = this, btnId1;
                
                btnId1 = btnId.split("-")[8];

                ["btnfm16", "btnplencash"].forEach(function (item) {
                    that.getView().byId(item).setType("Transparent");
                });

                that.getView().byId(oEvent.getSource().getId()).setType("Emphasized");
            },

            //switch user

            onPressSwitchUser: function (oEvent, oSource, oModel) {
                this.oModel = oModel;
                that = oSource;
                if (!this.oSwitchUserDialog) {
                    this.oSwitchUserDialog = sap.ui.xmlfragment(
                        "zbpenincometax.Fragments.SwitchUserDialog", this);
                    this.getView().addDependent(this.oSwitchUserDialog);
                }
                this.oSwitchUserDialog.open();
            },

            onSwitchUserOk: function (oEvent) {
                var otherUser = sap.ui.getCore().byId('idPFNo').getValue();
                if (otherUser) {
                    this.oSwitchUserDialog.close();
                    sap.ui.getCore().byId('idPFNo').setValue("");
                    this.oSwitchUserDialog.destroy();
                    this.oSwitchUserDialog = null;
                    var oUser = that.getView().getModel(this.oModel).getProperty("/Pernr");

                    switch (this.oModel) {
                        case "oForm16MDL":
                                that.getEmployeeDetails(oUser, otherUser);
                                break;
                        case "oPLEncashMDL":
                                that.getEmployeeDetails(oUser, otherUser);
                                break;
                    }
                } else {
                    this.oSwitchUserDialog.close();
                }
            },
            onSwitchUserCancel: function () {
                this.oSwitchUserDialog.destroy();
                this.oSwitchUserDialog = null;
            },

            onSearch: function (oEvent) {
                // var sValue = oEvent.getParameter("value");
                var sValue = oEvent.mParameters.query;
                this.CompanyCode = sValue;
                if (this.CompanyCode === "") {
                    this.CompanyCode = "*";
                }
                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });

            },
            handleValueHelpSelected: function (oEvent) {
                var oSelectedItem = oEvent.getParameter("selectedItem");
                this.EmpInput.setValue(oSelectedItem.getBindingContext().getObject().PERNR);
            },


            onConfirm: function (oEvent) {
                sap.ui.getCore().byId('idPFNo').setValue(oEvent.getSource().getBindingContext().getProperty("PERNR"));
                this._oValueHelpDialog.destroy();
            },

            fnCancel: function () {
                this._oValueHelpDialog.destroy();
                this.CompanyCode = "*";
                this.branch = "N";
                this.zone = "N";
            },

            onValueHelpWithSuggestionsRequested: function (oEvent) {

                this.oValueHelpModel = this.getOwnerComponent().getModel("ValueHelpData");
                this._oValueHelpDialog = sap.ui.xmlfragment("EmpFrag",
                    "zbpenincometax.Fragments.ValueHelpDialogFilterbarWithSuggestions",
                    this
                );
                this.getView("TaxDecl").addDependent(this._oValueHelpDialog);
                this.EmpInput = oEvent.getSource();
                this._oValueHelpDialog.open();
                this.CompanyCode = sap.ui.getCore().byId('idPFNo').getValue();
                sap.ui.core.Fragment.byId("EmpFrag", "idSrchPf").setValue(this.CompanyCode);
                if (this.CompanyCode === "") {
                    this.CompanyCode = "*";
                }
                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });

            },

            fnSelectCheckBox: function () {

                var oSelected = sap.ui.core.Fragment.byId("EmpFrag", "idBranchchk").getSelected();
                if (oSelected === true) {
                    this.branch = "Y";
                } else {
                    this.branch = "N"
                }

                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });
            },

            fnSelectCheckBoxzone: function () {
                var oSelected = sap.ui.core.Fragment.byId("EmpFrag", "idZonechk").getSelected();
                if (oSelected === true) {
                    this.zone = "Y";
                } else {
                    this.zone = "N"
                }

                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });
            }


        });
    });

