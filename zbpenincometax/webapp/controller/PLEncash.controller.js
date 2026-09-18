sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel) {
        "use strict";
        var oPLEncashMDL
        return Controller.extend("zbpenincometax.controller.PLEncash", {
            onInit: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.getRoute("PLEncash").attachPatternMatched(this._onObjectMatched, this);
            },
            _onObjectMatched: function (oEvent) {

                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId(),
                        pernr;
                    if (fnGetuser !== 'DEFAULT_USER') {
                        pernr = fnGetuser.substring(2, 7);
                    } else {
                        pernr = "12144";
                    }
                }
                else {
                    pernr = "12144"; //"11365";
                }

                var OtherPernr = "";

                this.getEmployeeDetails(pernr, OtherPernr);

            },

            onAfterRendering: function () {
                this.getView().byId("idFull").setVisible(true);
                this.getView().byId("idExitFull").setVisible(false);
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(false);
                this.getView().byId("idExitFull").setVisible(true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(true);
                this.getView().byId("idExitFull").setVisible(false);
            },

            getEmployeeDetails: function (pernr, Otherpernr) {
                sap.ui.core.BusyIndicator.show(0);
                this.getView().getModel("Form16").read("/HeaderSet(Pernr='" + pernr + "',Otherpernr='" + Otherpernr + "')", {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();

                        const d = new Date();
                        oData.yr = d.getFullYear()
                        oPLEncashMDL = new JSONModel(oData);
                        this.getView().setModel(oPLEncashMDL, "oPLEncashMDL");
                        oPLEncashMDL.setDefaultBindingMode("TwoWay");
                    }.bind(this),
                    error: function (oError, response) {
                        sap.ui.core.BusyIndicator.hide();

                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        var sMessage = JSON.parse(oError.responseText).error.message.value;
                        sap.m.MessageBox.error(
                            sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        });
                    }.bind(this)
                });
            },

            onPressPreview: function () {
                var Pernr = this.getView().getModel("oPLEncashMDL").getProperty("/Pernr");
                var Pan = this.getView().getModel("oPLEncashMDL").getProperty("/zPan");

                var year = this.getView().byId("idSelectFYYear").getSelectedKey();
                if (year) {
                    var opdfViewer = new sap.m.PDFViewer();
                    var sServiceURL = this.getView().getModel("Form16").sServiceUrl;
                    var type = 'P';

                    Pernr = this.getView().getModel("oPLEncashMDL").getData().Pernr;
                    Pan = this.getView().getModel("oPLEncashMDL").getData().zPan;
                    var Type = this.getView().byId("idSelectPart").getSelectedKey();
                    var sSource = sServiceURL + "/Form16pdfSet(Panno='" + Pan + "',Zyear='" + year + "',Pernr='" + Pernr + "',Type='" + Type + "',App='E')/$value";
                    opdfViewer.setSource(sSource);
                    opdfViewer.setShowDownloadButton(false);
                    opdfViewer.setTitle("PL Encashment");
                    opdfViewer.open();
                } else {
                    this.getView().byId("idSelectFYYear").setValueState("Error");
                    var sMessage = "Please select a valid Year to proceed";
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    });
                }
            },

            onPressDownload: function () {

                var Pan = this.getView().getModel("oPLEncashMDL").getProperty("/zPan");

                var Pernr = this.getView().getModel("oPLEncashMDL").getProperty("/Pernr");
                var year = this.getView().byId("idSelectFYYear").getSelectedKey();
                if (year) {
                    var sServiceURL = this.getView().getModel("Form16").sServiceUrl;
                    var type = 'D';
                    var Type = this.getView().byId("idSelectPart").getSelectedKey();
                    var url = sServiceURL + "/Form16pdfSet(Panno='" + Pan + "',Zyear='" + year + "',Pernr='" + Pernr + "',Type='" + Type + "',App='E')/$value";
                    window.open(url);
                } else {
                    this.getView().byId("idSelectFYYear").setValueState("Error");
                    var sMessage = "Please select a valid Year to proceed";
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    });
                }
            },

            onPressSelfUser: function () {
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var pernr = fnGetuser.substring(2, 7);
                }
                else {
                    var pernr = "30125";
                }

                var OtherPernr = "";
                this.getEmployeeDetails(pernr, OtherPernr);

            },

            // Get details of other user
            onPressSwitchUser: function (oEvent) {
                MasterView.onPressSwitchUser(oEvent, this, "oPLEncashMDL");
            }

        });
    });
