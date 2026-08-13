sap.ui.define([
    "sap/ui/core/mvc/Controller"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller) {
        "use strict";

        return Controller.extend("zbtrdas.controller.View1", {
            onInit: function () {

                var action = (window.location.href).split('#')[1].split('-')[1];
                if (action === "display") {
                    this.getView().byId("idessFlex").setVisible(false);
                    this.getView().byId("idmssFlex").setVisible(true);
                    this.getView().byId("idFlexMob").setVisible(false);
                } else if (action === "manage") {
                    this.getView().byId("idessFlex").setVisible(true);
                    this.getView().byId("idmssFlex").setVisible(false);
                    this.getView().byId("idFlexMob").setVisible(false);
                }
                // Visible of Mobileapps and URL's of BOM
                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) || (sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    this.getView().byId("idessFlex").setVisible(false);
                    this.getView().byId("idmssFlex").setVisible(false);
                    this.getView().byId("idFlexMob").setVisible(true);
                }
            },

            onTilePress: function (oEvent) {

                var oTilePress = oEvent.getSource().mProperties.header;
                this.oSelectedObject = oEvent.getSource().getBindingContext("DashboardModel").getObject();
                if (oTilePress === "Punch Joining Date") {
                    this.getOwnerComponent().getModel().read("/CheckSet(Screen='E')", {
                        success: function (oData, response) {

                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);
                            } else {
                                this.onNavEssscreen();
                            }

                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                } else if (oTilePress === "Display Forms") {
                    this.getOwnerComponent().getModel().read("/CheckSet(Screen='E')", {
                        success: function (oData, response) {

                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);
                            } else {
                                this.onNavEssscreen();
                            }
                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                }
                else if (oTilePress === "Transfer Request") {
                    // this.getOwnerComponent().getModel().read("/CheckSet(Screen='U')" , {
                    this.getOwnerComponent().getModel().read("/CheckSet(Screen='Z')", {
                        success: function (oData, response) {

                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);
                            } else {
                                this.onNavEssscreen();
                            }
                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                }
                else if (oTilePress === "Represent ESS") {
                    this.getOwnerComponent().getModel().read("/CheckSet(Screen='X')", {
                        success: function (oData, response) {

                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);
                            } else {
                                this.onNavEssscreen();
                            }
                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                }
                else if (oTilePress === "New Branch Request") {
                    this.getOwnerComponent().getModel().read("/CheckSet(Screen='X')", {
                        success: function (oData, response) {

                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);
                            } else {
                                this.onNavEssscreen();
                            }
                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                }
                else if (oTilePress === "Transfer Admin Request") {
                    this.getOwnerComponent().getModel().read("/CheckSet(Screen='U')", {
                        success: function (oData, response) {

                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);
                            } else {
                                this.onNavEssscreen();
                            }
                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                }
            },
            onTileDataMob: function (oEvent) {
                var oTilePress = oEvent.getSource().mProperties.header;
                this.oSelectedObject = oEvent.getSource().getBindingContext("DashboardModelMob").getObject();
                if (oTilePress === "Display Forms") {
                    this.getOwnerComponent().getModel().read("/CheckSet(Screen='E')", {
                        success: function (oData, response) {

                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);
                            } else {
                                this.onNavEssscreen();
                            }
                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                }
                else if (oTilePress === "Transfer Request") {
                    // this.getOwnerComponent().getModel().read("/CheckSet(Screen='U')" , {
                    this.getOwnerComponent().getModel().read("/CheckSet(Screen='Z')", {
                        success: function (oData, response) {

                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);
                            } else {
                                this.onNavEssscreen();
                            }
                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                }
                else if (oTilePress === "Represent ESS") {
                    this.getOwnerComponent().getModel().read("/CheckSet(Screen='X')", {
                        success: function (oData, response) {

                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);
                            } else {
                                this.onNavEssscreen();
                            }
                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                }
            },

            onNavEssscreen: function (oEvent) {

                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        semanticObject: this.oSelectedObject.Semantic,
                        action: this.oSelectedObject.Action
                    }
                })) || "";
                oCrossAppNavigator.toExternal({
                    target: {
                        shellHash: hash
                    }
                });
            },

            onNavMssscreen: function (oEvent) {

                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        semanticObject: this.oSelectedObject.Semantic,
                        action: this.oSelectedObject.Action
                    }
                })) || "";
                oCrossAppNavigator.toExternal({
                    target: {
                        shellHash: hash
                    }
                });
            },

            onMssTilePress: function (oEvent) {
                var oTilePress = oEvent.getSource().mProperties.header;
                this.oSelectedObject = oEvent.getSource().getBindingContext("DashboardmssModel").getObject();
                if (oTilePress === "Punch Joining Date Approver") {
                    this.getOwnerComponent().getModel().read("/CheckSet(Screen='F')", {
                        success: function (oData, response) {

                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);

                            } else {
                                this.onNavMssscreen();
                            }

                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                }
                else if (oTilePress === "Relieving Order") {
                    this.getOwnerComponent().getModel().read("/CheckSet(Screen='R')", {
                        success: function (oData, response) {

                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);
                            } else {
                                this.onNavMssscreen();
                            }
                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                } else if (oTilePress === "HO Transfer") {
                    this.getOwnerComponent().getModel().read("/CheckSet(Screen='H')", {
                        success: function (oData, response) {

                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);
                            } else {
                                this.onNavMssscreen();
                            }
                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                } else if (oTilePress === "Intra Zone Transfer") {
                    this.getOwnerComponent().getModel().read("/CheckSet(Screen='M')", {
                        success: function (oData, response) {

                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);
                            } else {
                                this.onNavMssscreen();
                            }
                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                } else if (oTilePress === "Transfer Eligibility Report") {
                    this.getOwnerComponent().getModel().read("/CheckSet(Screen='T')", {
                        success: function (oData, response) {

                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);
                            } else {
                                this.onNavMssscreen();
                            }
                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                } else if (oTilePress === "Change Approvers") {
                    this.getOwnerComponent().getModel().read("/CheckSet(Screen='C')", {
                        success: function (oData, response) {

                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);
                            } else {
                                this.onNavMssscreen();
                            }
                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                }
                else if (oTilePress === "Forward Transfer Request") {
                    this.getOwnerComponent().getModel().read("/CheckSet(Screen='A')", {
                        success: function (oData, response) {

                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);
                            } else {
                                this.onNavMssscreen();
                            }
                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                }
                else if (oTilePress === "Report for Transfer Requests") {
                    this.getOwnerComponent().getModel().read("/CheckSet(Screen='T')", {
                        success: function (oData, response) {

                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);
                            } else {
                                this.onNavMssscreen();
                            }
                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                }
                else if (oTilePress === "Allowance carrying Post") {
                    this.getOwnerComponent().getModel().read("/CheckSet(Screen='T')", {
                        success: function (oData, response) {

                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);
                            } else {
                                this.onNavMssscreen();
                            }
                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                }

                else if (oTilePress === "Transfer Represent MSS") {
                    this.getOwnerComponent().getModel().read("/CheckSet(Screen='T')", {
                        success: function (oData, response) {

                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);
                            } else {
                                this.onNavMssscreen();
                            }
                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                }

            },


            /**
             ** Event triggered on Search liveChange
             *
             */
            onSearchChange: function (oEvt) {
                var oVal = oEvt.getSource().getValue(),
                    aFilters = [],
                    oBinding = this.getView().byId("idFlex").getBinding("items");
                if (oVal.length > 0) {
                    aFilters.push(new Filter("header", FilterOperator.Contains, oVal));
                }
                oBinding.filter(aFilters);
            }
        });
    });

// {
//     "header":"Report for Transfer Requests",
//     "icon":"sap-icon://clinical-tast-tracker",
//     "image":"../Images/Payroll-Templates.jpg",
//     "Semantic":"Transfer",
//     "Action":"track",
//     "group":"ZBOM_MSS_TRANSFER_GROUP"
// }


