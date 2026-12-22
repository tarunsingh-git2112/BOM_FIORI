sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/json/JSONModel"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Filter, FilterOperator, JSONModel) {
        "use strict";
        var that, VRSApprLocalMDL, oApprlistModel, sPernr_appr;
        return Controller.extend("ztbresignappr.controller.View1", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('RouteView1').attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function () {
                debugger;
                that = this;
                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                        title: "Error",
                    });
                    // this.getView().getModel("oGlobalModel").setProperty("/visible", false);
                    return;
                }

                //Header Model
                VRSApprLocalMDL = new JSONModel([]);
                this.getView().setModel(VRSApprLocalMDL, "VRSApprLocalMDL");
                VRSApprLocalMDL.setSizeLimit("10000");

                //Pending List Model
                var sEmptyUC = [];
                oApprlistModel = new JSONModel([]);
                oApprlistModel.setData(sEmptyUC);
                this.getView().setModel(oApprlistModel, "oApprlistModel");

                // vapr = fnGetuser.substring(2, 7);

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr_appr = fnGetuser.substring(2, 7);

                 //sPernr_appr = "37515";  // 1st Level
                // sPernr_appr = "21399";  // 2nd Level
                // sPernr_appr = "37515";  // 3rd Level
                // sPernr_appr = "16858";  // 4th Level
                // sPernr_appr = "18018";  // 5th Level
                // sPernr_appr = "19415";  // 6th Level
                // sPernr_appr = "23907";
                // sPernr_appr = "27073";
                // sPernr_appr = "16990";
                // sPernr_appr = "19582";
                // sPernr_appr = "24034";
                // sPernr_appr = "25801";
                // sPernr_appr = "20850";

                var oBackEndModel = this.getOwnerComponent().getModel();
                // sap.ui.core.BusyIndicator.show();

                // Displaying Header details
                var sPath = "/ApproverHeaderSet(Pernr='" + sPernr_appr + "')";
                   console.log("Calling:", sPath);
                oBackEndModel.read(sPath, {
                    success: (that._fGetVRSApprHeadSuccess),
                    error: (that._fBackEndInvocationError)
                });

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Apprc", sap.ui.model.FilterOperator.EQ, sPernr_appr));

                

                //Pending List

                oBackEndModel.read("/ResignationSet()", {
                    filters: aFilters,
                    success: (that._fGetPendingListSuccess),
                    error: (that._fBackEndInvocationError)
                });
                
            },

            _fGetVRSApprHeadSuccess: function (oData) {
                // sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("VRSApprLocalMDL").setData(oData);

                // // Removing intial zeros from PF in Header 
                // var HeaderPF1 = that.getView().getModel("VRSApprLocalMDL").getProperty("/ApproverPfNo");
                // var HeaderPF = HeaderPF1.substring(3, 8);
                // that.getView().getModel("VRSApprLocalMDL").setProperty("/ApproverPfNo", HeaderPF);
            },

            //Pending List
            _fGetPendingListSuccess: function (oData) {
                debugger;
                console.log(oData);
                // sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oApprlistModel").setData(oData.results);
                that.getView().getModel("oApprlistModel").updateBindings();
                that.getView().getModel("VRSApprLocalMDL").setProperty("/PendingListCount", oData.results.length);
            },

            _fBackEndInvocationError: function (oData, response) {
                // sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            //action of pending item
            onPress: function (oEvent) {
                var Obj = oEvent.getSource().getBindingContext("oApprlistModel").getObject(),
                    RequestId = Obj.Reqid,
                    PfNo = Obj.Pernr,
                    oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("vrs", {
                    RequestId: RequestId,
                    PfNo: PfNo
                });
            },

            //Live Search on Table
            onLiveSearchTable: function (oEvent) {
                var bFilter = [];
                var orFilter = [];
                if (oEvent) {
                    var sValue = oEvent.getParameters().newValue.trim();
                } else {
                    var sValue = this.getView().byId("idlivesearch").getValue();
                }
                orFilter.push(new sap.ui.model.Filter("Reqid", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("Ename", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("Appty", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("Regrs", sap.ui.model.FilterOperator.Contains, sValue));

                bFilter.push(new sap.ui.model.Filter(orFilter, false));

                if (sValue) {
                    this.getView().byId("idApprTable").getBinding("items").filter(bFilter);
                } else {
                    this.getView().byId("idApprTable").getBinding("items").filter([]);
                    this.getView().getModel("oApprlistModel").setData([]);
                    this.getView().getModel("oApprlistModel").refresh();

                    var oBackEndModel = this.getOwnerComponent().getModel();
                    // sap.ui.core.BusyIndicator.show();

                    var cfilters = [];
                    cfilters.push(new sap.ui.model.Filter("ApproverPfNo", sap.ui.model.FilterOperator.EQ, sPernr_appr));

                    //Pending List
                    oBackEndModel.read("/ApprovalListSet()", {
                        filters: cfilters,
                        success: (that._fGetPendingListSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            // //testing
            // onPressSubmit: function () {
            //     var sReqID = "FEE2022070517113014545",
            //         sPfNo = "25801",
            //         oRouter1 = sap.ui.core.UIComponent.getRouterFor(this);
            //     oRouter1.navTo("vrs", {
            //         RequestId: sReqID,
            //         PfNo: sPfNo
            //     });
            // }

        });
    });
