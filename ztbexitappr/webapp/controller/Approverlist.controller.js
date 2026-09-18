sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "ztbexitappr/model/formatter",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageBox, formatter) {
        "use strict";

        var that,
            sPernr,
            oBackEndModel,
            oViewModel,
            oHeaderMDL,
            oApproverListMDL;

        return Controller.extend("ztbexitappr.controller.Approverlist", {
            onInit: function () {
                that = this;
                that.getOwnerComponent().getRouter().getRoute("Approverlist").attachPatternMatched(that.onObjectMatched, that);
            },

            onObjectMatched: function (oEvent) {
                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);
                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.in")) ||                                         (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                        title: "Error",
                    });
                    // this.getView().getModel("oGlobalModel").setProperty("/visible", false);
                    return;
                }

                // sPernr = "27073";
                 //sPernr = "32199";
                //sPernr = "37515";
                // sPernr = "24282";
                   //sPernr = "19415";

                oBackEndModel = that.getOwnerComponent().getModel();

                oViewModel = new JSONModel({
                    busyPage: false,
                    busyApproverList: false
                });
                that.getView().setModel(oViewModel, "ViewModel");

                oHeaderMDL = new JSONModel([]);
                that.getView().setModel(oHeaderMDL, "HeaderMDL");

                oApproverListMDL = new JSONModel([]);
                that.getView().setModel(oApproverListMDL, "ApproverListMDL");

                that.fnGetHeaderDetails(sPernr);
            },

            fnGetHeaderDetails: async function (Pernr) {
                try {
                    oViewModel.setProperty("/busyPage", true);
                    var ScreenType = "APP";
                    await new Promise((resolve, reject) => {
                        oBackEndModel.read("/EmployeeInfoSet(Pernr=" + Pernr + ",ScreenType='" + ScreenType + "')", {
                            success: function (oData, response) {
                                oHeaderMDL.setData(oData);
                                oViewModel.setProperty("/busyPage", false);
                                that.fnGetApproverList(Pernr);
                                return resolve(oData);
                            },
                            error: function (error, response) {
                                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                                oViewModel.setProperty("/busyPage", false);
                                return reject(error);
                            }
                        })
                    });
                } catch (error) {
                    oViewModel.setProperty("/busyPage", false);
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            },

            fnGetApproverList: async function (Pernr) {
                try {
                    oViewModel.setProperty("/busyApproverList", true);
                    await new Promise((resolve, reject) => {
                        var aFilters = [];
                        aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, Pernr));
                        oBackEndModel.read("/ExitDetails()", {
                            filters: aFilters,
                            success: function (oData, response) {
                                oApproverListMDL.setData(oData.results);
                                oViewModel.setProperty("/busyApproverList", false);
                                return resolve(oData);
                            },
                            error: function (error, response) {
                                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                                oViewModel.setProperty("/busyApproverList", false);
                                return reject(error);
                            }
                        })
                    });
                } catch (error) {
                    oViewModel.setProperty("/busyApproverList", false);
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            },

            onPressNext: function (oEvent) {
                var Obj = oEvent.getSource().getBindingContext("ApproverListMDL").getObject();
                var ReqId = Obj.ReqId;
                var Pernr = Obj.Pernr;

                that.getOwnerComponent().getRouter().navTo("View1", {
                    ReqId: ReqId,
                    Pernr: Pernr
                });
            },

            onPressRelieving: function (oEvent) {
                var Obj = oEvent.getSource().getBindingContext("ApproverListMDL").getObject();
                var sFilename = 'RELIEVING.PDF';
                if (Obj.Rqsts == "A") {
                    window.open("/sap/opu/odata/sap/ZTB_GW_EXIT_SRV/Attachments(Pernr='" + Obj.Pernr + "',ReqId='" + Obj.ReqId + "',FileName='RELIEVING.PDF')/$value");
                }
                else {
                    sap.m.MessageBox.warning("Request should be approved to generate a Relieving Letter!");
                }
            },

            onPressExperience: function (oEvent) {
                var Obj = oEvent.getSource().getBindingContext("ApproverListMDL").getObject();
                var sFilename = 'EXPERIENCE.PDF';
                if (Obj.Rqsts == "A") {
                    window.open("/sap/opu/odata/sap/ZTB_GW_EXIT_SRV/Attachments(Pernr='" + Obj.Pernr + "',ReqId='" + Obj.ReqId + "',FileName='EXPERIENCE.PDF')/$value");
                }
                else {
                    sap.m.MessageBox.warning("Request should be approved to generate a Experience Letter!");
                }
            },


            // testing
            onPressNext1: function (oEvent) {
                //var ReqId = "EXT2023070615381416762";
                //var Pernr = "00016762";

                that.getOwnerComponent().getRouter().navTo("View1", {
                    ReqId: ReqId,
                    Pernr: Pernr
                });
            }
        });
    });
