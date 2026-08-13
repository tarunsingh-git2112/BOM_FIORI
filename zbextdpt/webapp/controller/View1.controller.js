sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/table/RowSettings",
    "zbextdpt/model/formatter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, RowSettings, formatter) {
        "use strict";
        var HOTransferLocalMDL, PLocalHistoryMDL, iosection;
        var that, currIndex, prevIndex = -1;
        var oBackEndModel;
        return Controller.extend("zbextdpt.controller.View1", {
            formatter: formatter,
            onInit: function () {
                that = this;
                // URL Restrictions for out of BOM Network
                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.in")) ||                                         (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                        title: "Error",
                    });
                    this.getView().byId("idOthersSwitchUserBtn").setVisible(false);
                    this.getView().byId("idSelfSwitchUserBtn").setVisible(false);
                    return;
                }
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (fnGetuser !== "DEFAULT_USER") {
                        this.PfNo = fnGetuser.substring(2, 7);
                    }
                    else {
                        this.PfNo = "37512"

                    }
                }
                else {
                    this.PfNo = "37512";
                }


                var oModel = new sap.ui.model.json.JSONModel();
                this.getView().setModel(oModel, "RotationModel");

                HOTransferLocalMDL = new sap.ui.model.json.JSONModel();
                this.getView().setModel(HOTransferLocalMDL, "HOTransferLocalMDL");
                HOTransferLocalMDL.setSizeLimit("10000");

                PLocalHistoryMDL = new sap.ui.model.json.JSONModel();
                this.getView().setModel(PLocalHistoryMDL, "PLocalHistoryMDL");
                PLocalHistoryMDL.setSizeLimit("10000");


                this.getOwnerComponent().getModel().read("/HeaderSet(Pernr='" + this.PfNo + "')", {
                    urlParameters: {
                        "$expand": "Deputation"
                    },

                    success: function (oData, response) {
                        debugger;
                        if (oData.Deputation.results.length === 0) {
                            this.getView().byId("idApply").setVisible(false);
                        } else {
                            this.getView().byId("idApply").setVisible(true);
                        }
                        if (oData.Error !== "") {
                            sap.m.MessageBox.error(oData.Error);
                        } else {
                            this.getView().getModel("RotationModel").setProperty("/", oData);
                            this.getView().getModel("RotationModel").refresh(true);
                            this.getView().getModel("HOTransferLocalMDL").setData(oData);
                        }


                    }.bind(this),
                    error: function (error, response) {
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = JSON.parse(error.responseText).error.message.value;
                            }
                        }
                        sap.m.MessageBox.error(oMes);
                    }.bind(this)


                });

            },

            //Row selection in sap.ui.table - Highlight purpose, as due to custom Launchpad theme, highlight of row is getting overrided 
            fnCellClick: function (oEvent) {
                currIndex = this.getView().byId("idJobTable").getSelectedIndex();
                // oEvent.getSource().getRowSettingsTemplate().setHighlight("Information");
                // oEvent.getSource().setRowSettingsTemplate(new RowSettings({
                // 	highlight: "None"
                // }));
                // this.getView().byId("idJobTable").getItems()[currIndex].setHighlight(sap.ui.core.MessageType.Information);
                // this.getView().byId("idJobTable").getItems()[prevIndex].setHighlight(sap.ui.core.MessageType.None);
                // prevIndex = currIndex;

                // var Path = "/" + currIndex;
                // that.getView().byId("idJobTable").getModel("RotationModel").setProperty(Path + "/PositionName", "Information");
                // this.getView().getModel("RotationModel").refresh();
                // that.getView().getModel("RotationModel").updateBindings();
                // that.getView().byId("idJobTable").refreshAggregation();
            },

            fnPressApply: function (oEvent) {
                debugger;

                // if(this.getView().byId("idJobTable").getSelectedIndex() === -1){
                if (this.getView().byId("idJobTable").getSelectedContextPaths().length == 0) {
                    sap.m.MessageBox.error("Please Select Row to Apply Deputation.");
                } else {
                    var oHeadData = {};
                    // this.oRowIndex = this.getView().byId("idJobTable").getSelectedIndex();
                    var Path = this.getView().byId("idJobTable").getSelectedContextPaths(),
                        sPath = Path[0].split("/Deputation/results/")[1],
                        oRowContext = this.getView().getModel("HOTransferLocalMDL").getData().Deputation.results[sPath];
                    // var oRowContext = this.getView().getModel("HOTransferLocalMDL").getData().Deputation.results[this.getView().byId("idJobTable").getSelectedIndex()]
                    oHeadData.Pernr = this.getView().getModel("HOTransferLocalMDL").getProperty("/Pernr");
                    oHeadData.Name = this.getView().getModel("HOTransferLocalMDL").getProperty("/Name");
                    oHeadData.CadreName = this.getView().getModel("HOTransferLocalMDL").getProperty("/CadreName");
                    oHeadData.ZoneName = this.getView().getModel("HOTransferLocalMDL").getProperty("/ZoneName");
                    oHeadData.BranchName = this.getView().getModel("HOTransferLocalMDL").getProperty("/BranchName");
                    oHeadData.Error = this.getView().getModel("HOTransferLocalMDL").getProperty("/Error");
                    //Item Data
                    var oMonth = new Date().getMonth() + 1;
                    this.oRequestId = "EXT" + "" + new Date().getFullYear() + oMonth + new Date().getDate() + new Date().getHours() + new Date().getMinutes() + new Date().getSeconds() + this.PfNo;
                    var aItemData = {
                        results: []
                    }
                    aItemData.results.push({
                        RequestId: this.oRequestId,
                        Pernr: oRowContext.Pernr,
                        AppStDate: oRowContext.AppStDate,
                        AppEndDate: oRowContext.AppEndDate,
                        OrgName: oRowContext.OrgName,
                        OrgNum: oRowContext.OrgNum,
                        Zcadrecode: oRowContext.Zcadrecode,
                        AppDate: oRowContext.AppDate,
                        AppOrgName: oRowContext.AppOrgName,
                        DeputStDt: oRowContext.DeputStDt,
                        DeputEndDt: oRowContext.DeputEndDt,
                        DeputedOrgUnit: oRowContext.DeputedOrgUnit,
                        DeputPosCode: oRowContext.DeputPosCode,
                        TypeofDeput: oRowContext.TypeofDeput,
                        PositionName: oRowContext.PositionName,
                        PayrollType: oRowContext.PayrollType,
                        PayrollArea: oRowContext.PayrollArea
                    })

                    oHeadData.Deputation = aItemData;


                    oBackEndModel = this.getOwnerComponent().getModel();

                    oBackEndModel.setUseBatch(false);
                    sap.ui.core.BusyIndicator.show(0);
                    oBackEndModel.create(
                        "/HeaderSet", oHeadData, {
                        success: jQuery.proxy(this._fvalidateSuccess, this),
                        error: jQuery.proxy(this._fBackEndInvocationError, this)
                    });

                }

            },
            _fBackEndInvocationError: function (error) {
                sap.ui.core.BusyIndicator.hide();
                var oMes = "Something went wrong while fetching the data,Please try again";
                if (!!error.responseText) {
                    var oText = JSON.parse(error.responseText);
                    if (!!oText.error) {
                        oMes = JSON.parse(error.responseText).error.message.value;
                    }
                }
                sap.m.MessageBox.error(oMes);
            },
            _fvalidateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                if (oData.Error !== "") {
                    sap.m.MessageBox.error(oData.Error);
                }
                else {
                    iosection = this.getView().byId("IdObjectPageLayout");
                    var oSubSection = this.getView().byId('idHistorySection1');
                    sap.m.MessageBox.success("Deputation request is submitted successfully.", {
                        title: "Success",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                oBackEndModel.refresh();
                                iosection.setSelectedSection(oSubSection);
                                this.getOwnerComponent().getModel().read("/HeaderSet(Pernr='" + this.PfNo + "')", {
                                    urlParameters: {
                                        "$expand": "History"
                                    },

                                    success: function (oData, response) {
                                        this.getView().getModel("PLocalHistoryMDL").setProperty("/", oData.History.results);
                                        this.getView().getModel("PLocalHistoryMDL").refresh(true);

                                    }.bind(this),
                                    error: function (error, response) {
                                        var oMes = "Something went wrong while fetching the data,Please try again";
                                        if (!!error.responseText) {
                                            var oText = JSON.parse(error.responseText);
                                            if (!!oText.error) {
                                                oMes = JSON.parse(error.responseText).error.message.value;
                                            }
                                        }
                                        sap.m.MessageBox.error(oMes);
                                    }.bind(this)


                                });

                            }
                        }.bind(this),

                    });

                }


            },
            onNavigate: function () {
                this.getOwnerComponent().getModel().read("/HeaderSet(Pernr='" + this.PfNo + "')", {
                    urlParameters: {
                        "$expand": "History"
                    },

                    success: function (oData, response) {
                        this.getView().getModel("PLocalHistoryMDL").setProperty("/", oData.History.results);
                        this.getView().getModel("PLocalHistoryMDL").refresh(true);
                        // this.getView().getModel("HOTransferLocalMDL").setData(oData);

                    }.bind(this),
                    error: function (error, response) {
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = JSON.parse(error.responseText).error.message.value;
                            }
                        }
                        sap.m.MessageBox.error(oMes);
                    }.bind(this)


                });

            },
            onPressSwitchUser: function () {
                if (!this._idOpenDialogSwitchUser) {
                    this._idOpenDialogSwitchUser = sap.ui.xmlfragment(
                        "zbextdpt.Fragment.SwitchUser", this);
                    this.getView().addDependent(this._idOpenDialogSwitchUser);
                }
                this._idOpenDialogSwitchUser.open();
            },
            onPressOKSwitchUser: function () {
                this.getView().getModel("oGlobalModel").setProperty("/selfPernr", this.PfNo)
                this.PfNo = sap.ui.getCore().byId("idOthersPerrn").getValue();
                this.getView()
                    .getModel()
                    .read("/HeaderSet(Pernr='" + this.PfNo + "')", {
                        urlParameters: {
                            $expand: "Deputation",
                        },
                        success: function (oData, response) {
                            debugger;
                            if (oData.Error !== "") {
                                sap.m.MessageBox.error(oData.Error);
                            } else {
                                this.getView().getModel("RotationModel").setProperty("/", oData);
                            }

                            this._idOpenDialogSwitchUser.close();

                        }.bind(this),
                        error: function (oError, response) {
                            this._idOpenDialogSwitchUser.close();
                            var bCompact = !!this.getView()
                                .$()
                                .closest(".sapUiSizeCompact").length;
                            var sMessage = JSON.parse(oError.responseText).error.message.value;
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
                this.PfNo = this.getView().getModel("oGlobalModel").getProperty("/selfPernr");
                this.getView()
                    .getModel()
                    .read("/HeaderSet(Pernr='" + this.PfNo + "')", {
                        urlParameters: {
                            $expand: "Deputation",
                        },
                        success: function (oData, response) {
                            debugger;
                            this.getView().getModel("RotationModel").setProperty("/", oData);                    // this.getView().getModel("PLocalMDL").setData(oData.JobItemSet.results);
                        }.bind(this),
                        error: function (oError, response) {
                            var bCompact = !!this.getView()
                                .$()
                                .closest(".sapUiSizeCompact").length;
                            var sMessage = JSON.parse(oError.responseText).error.message.value;
                            sap.m.MessageBox.error(sMessage, {
                                styleClass: bCompact ? "sapUiSizeCompact" : "",
                            });
                        }.bind(this),
                    });
            },

        });
    });
