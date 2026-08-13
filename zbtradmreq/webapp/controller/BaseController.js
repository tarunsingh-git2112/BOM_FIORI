sap.ui.define([
    "sap/ui/core/mvc/Controller"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller) {
        "use strict";

        return Controller.extend("zbtradmreq.controller.BaseController", {
            branch: "N",
            zone: "N",
            _fnBusy: function () {
                return sap.ui.core.BusyIndicator.show(0);
            },

            _fnHide: function () {
                return sap.ui.core.BusyIndicator.hide(0);
            },

            /**
             * Event triggered on click of Switch user link at Header 
             */
            // onPressSwitchUser: function () {
            //     this.getView().byId("idReasonD").setValue("");
            //     if (!this._idOpenDialogSwitchUser) {
            //         this._idOpenDialogSwitchUser = sap.ui.xmlfragment("swicthUser",
            //             "ztransadminreq.Fragment.SwitchUser", this);
            //         this.getView().addDependent(this._idOpenDialogSwitchUser);
            //     }
            //     //this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", "");
            //     this._idOpenDialogSwitchUser.open();
            // },
            onPressSwitchUser:function () {
                debugger;
                if (!this._idOpenDialogSwitchUser) {
                    this._idOpenDialogSwitchUser = sap.ui.xmlfragment("swicthUser",
                        "zbtradmreq.Fragment.SwitchUser", this);
                    this.getView().addDependent(this._idOpenDialogSwitchUser);
                }
                this.getView().getModel("oGlobalModel").setProperty("/sOthersPernr", "");
                this._idOpenDialogSwitchUser.open();
            },

            /**
             * Event triggered on F4 of switch pernr input is selected 
             * @param {*} oEvent 
             */
            onValueHelpWithSuggestionsRequested: function (oEvent) {
                this.oValueHelpModel = this.getOwnerComponent().getModel("ValueHelpData");
                this._oValueHelpDialog = sap.ui.xmlfragment("EmpFrag",
                    "zbtradmreq.Fragment.ValueHelpDialogFilterbarWithSuggestions",
                    this
                );
                this.getView().addDependent(this._oValueHelpDialog);
                this.EmpInput = oEvent.getSource();
                this._oValueHelpDialog.open();
                this.CompanyCode = sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").getValue();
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

            /**
             * Event triggered on Search is utilized in F4 help
             * @param {*} oEvent 
             */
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

            /**
             * Event triggered on cancel/close of F4 Dialog is pressed
             */
            fnCancel: function () {
                this._oValueHelpDialog.destroy();
                this.CompanyCode = "*";
                this.branch = "N";
                this.zone = "N";
            },

            /**
             * Event triggered on "OK" button of f4 help dialog is pressed
             * @param {*} oEvent 
             */
            onConfirm: function (oEvent) {
                sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").setValue(oEvent.getSource().getBindingContext().getProperty("PERNR"));
                this._oValueHelpDialog.destroy();
            },

            /**
             * Event triggered on Branch checkbox is selected
             */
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

            /**
             * Event triggered on Zone checkbox is selected
             */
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
            },


            /**
             *  Event triggered on click on cancel at Switch user Dialog
             */
            onPressCancelSwitchUser: function () {
                this._idOpenDialogSwitchUser.destroy();
                this._idOpenDialogSwitchUser = null;
            },


            /**
             * Event triggered on Switch user Dialog OK button is triggered
             * @param {*} oEvent 
             */
            onPressOKSwitchUser: function (oEvent) {
                var otherUser = sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").getValue();
                if (otherUser) {
                    //Internal method to call the API and display the data.
                    this._fnDisplayOtherPernr(otherUser);
                    //clear the data and destroy the dialog
                    sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").setValue("");
                    this._idOpenDialogSwitchUser.close();
                    this._idOpenDialogSwitchUser.destroy();
                    this._idOpenDialogSwitchUser = null;
                } else {
                    this._idOpenDialogSwitchUser.close();
                }
            },
        });
    });