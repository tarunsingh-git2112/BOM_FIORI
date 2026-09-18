sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    //"../model/formatter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    'sap/ui/core/Fragment',
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/ui/core/BusyIndicator",
    "../model/formatter",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, Filter, FilterOperator, Fragment, MessageBox,
        MessageToast, Busy, formatter) {
        "use strict";

        return Controller.extend("zbreimbappr.controller.View1", {
            formatter: formatter,
            onInit: function () {

                // return this._fnUnderMain(); // Fn call to show under maintenance.... 27/04/2023

                // URL Restrictions for out of BOM Network
                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                        title: "Error",
                    });
                    this.getView().byId("idReview").setVisible(false);
                    this.getView().byId("idApprover").setVisible(false);
                    this.getView().byId("idReject").setVisible(false);
                    return;
                }

                this.oDataModel = this.getOwnerComponent().getModel();
                // this.router = this.getOwnerComponent().getRouter(this);
                // this.router.attachRoutePatternMatched(this.handleRouteMatched, this);

                this.oDataModel = this.getOwnerComponent().getModel();

this.router = sap.ui.core.UIComponent.getRouterFor(this);

if (this.router) {
    this.router.attachRoutePatternMatched(
        this.handleRouteMatched,
        this
    );
}
                var oModel = sap.ui.getCore().getModel("ProjectData");
                this.getView().setModel(oModel, "ProjectData");
                this.getView().getModel("ProjectData").getData().PendingItemsList = [];
                this.getView().getModel("ProjectData").getData().PendingItemsListLength = "loading...";
                this.getView().getModel("ProjectData").updateBindings(true);
                this.getView().getModel("ProjectData").refresh();  // SOA Priyanka 26-8-2022 S4DK907327

                this.getAppHeaderDetails();
                this.getHeaderDetails();
            },

            // // Function to show under maintenance ...... 27/04/2023
            // _fnUnderMain: function () {

            //     var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;

            //     var sMessage = "Site is Under Maintenance, Please try again later.";

            //     sap.m.MessageBox.warning(
            //         sMessage,
            //         {
            //             styleClass: bCompact ? "sapUiSizeCompact" : "",
            //         }
            //     );
            //     return false;
            // },

            handleRouteMatched: function (oEvent) {
                if (oEvent.mParameters.name === "View1") {
                    this.getHeaderDetails();
                }
            },

            getAppHeaderDetails: function () {
                var that = this;
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var fnGetUser = sap.ushell.Container.getUser();
                var sId = fnGetUser.getId();
                var sPernr = sId.substring(2, 7);
                // var sPernr = "30125"; // "023933" "25879" "23756" "26013" "25566"
                // var sPernr = "37512";
                // var sPernr = "25801";

                var sOthersPernr = "";
                var o = [];
                Busy.show();
                var oDataModel = this.getOwnerComponent().getModel("zaddressApp");
                oDataModel.read("/AppheaderSet(Pernr='" + sPernr + "',OtherPernr='" + sOthersPernr + "')", {
                    async: false,
                    filters: o,
                    success: function (oData) {
                        console.log(oData);
                        oModelData.HeaderDetails = oData;
                        oModel.updateBindings(true);
                        oModel.refresh();  // SOA Priyanka 26-8-2022 S4DK907327
                        Busy.hide();
                    },
                    error: function (oError) {
                        console.log(oError);
                        var sErrorMsg = JSON.parse(oError.responseText).error.message.value;
                        MessageBox.show(sErrorMsg, {
                            icon: MessageBox.Icon.ERROR,
                            title: "Error",
                            actions: [MessageBox.Action.OK],
                            onClose: function (oAction) { / * do something * / }
                        })
                        Busy.hide();
                    }
                });
            },
            getHeaderDetails: function () {
                var that = this;
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();

                var sPerrn = oModelData.Perrn;
                var o = [];
                var oFilter1 = new Filter({
                    filters: [
                        new Filter("Reimtype", "EQ", "")
                    ]
                })
                o.push(oFilter1);
                var oFilter2 = new Filter({
                    filters: [
                        new Filter("Reqid", "EQ", "")
                    ]
                })
                o.push(oFilter2);

                o = [];
                Busy.show(0);
                this.oDataModel.read("/AppHeaderSet", {
                    async: false,
                    filters: o,
                    success: function (oData) {
                        console.log(oData);
                        oModelData.PendingItemsList = oData.results;
                        oModelData.PendingItemsListLength = oData.results.length;
                        //oModelData.oSelectedRow = {};
                        //To remove initial selection of rows from table
                        that.getView().byId("idTable").removeSelections(true); //Added for TR S4DK902542
                        oModel.updateBindings(true);
                        oModel.refresh();  // SOA Priyanka 26-8-2022 S4DK907327
                        Busy.hide();
                    },
                    error: function (oError) {
                        console.log(oError);
                        oModelData.PendingItemsList = [];
                        oModelData.PendingItemsListLength = 0;
                        oModelData.oSelectedRow = {};
                        oModel.updateBindings(true);
                        oModel.refresh();  // SOA Priyanka 26-8-2022 S4DK907327
                        Busy.hide();
                        var sErrorMsg = JSON.parse(oError.responseText).error.message.value;
                        MessageBox.show(
                            sErrorMsg, {
                            icon: MessageBox.Icon.ERROR,
                            title: "Error",
                            actions: [MessageBox.Action.OK],
                            //emphasizedAction: MessageBox.Action.YES,
                            onClose: function (oAction) {
                                / * do something * /
                            }
                        }
                        );
                    }
                });
            },

            onItemSelect: function (oEvent) {
                var oProjects = this.getView().getModel("ProjectData");
                var oProjectsData = oProjects.getData();
                oProjectsData.oSelectedRow = oEvent.getParameters().listItem.getBindingContext("ProjectData").getObject()
                oProjects.updateBindings(true);
                oProjects.refresh();  // SOA Priyanka 26-8-2022 S4DK907327

            },

            onPressReview: function () {
                var oTable = this.getView().byId("idTable");
                if (oTable.getSelectedItem()) {
                    sap.ui.getCore().setModel("Refresh", "RefreshModel");
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                    oRouter.navTo("View2", true)
                } else {
                    MessageToast.show("Please select atleast one line item")
                }

            },

            onPressReject: function () {
                var oTable = this.getView().byId("idTable");
                if (oTable.getSelectedItem()) {
                    var that = this;
                    var oView = this.getView();
                    // create dialog lazily
                    if (!this.byId("openDialog")) {
                        // load asynchronous XML fragment
                        Fragment.load({
                            id: oView.getId(),
                            name: "zbreimbappr.fragment.RejectionReason",
                            controller: this
                        }).then(function (oDialog) {
                            // connect dialog to the root view 
                            //of this component (models, lifecycle)
                            oView.addDependent(oDialog);
                            oDialog.open();
                            that.byId("idRejReasonTxtArea").setVisible(true).setValue("")
                        });
                    } else {
                        this.byId("openDialog").open();
                        this.byId("idRejReasonTxtArea").setVisible(true).setValue("")
                    }
                } else {
                    MessageToast.show("Please select atleast one line item")
                }
            },

            onLiveSearchTable: function (oEvent) {
                var oThat = this;
                var sQuery = oEvent.getParameters().newValue.trim();
                var oFilter = new Filter([new Filter({
                    path: "Reqid",
                    operator: "Contains",
                    value1: sQuery
                }), new Filter({
                    path: "Pernr",
                    operator: "Contains",
                    value1: sQuery
                }),
                new Filter({
                    path: "Name",
                    operator: "Contains",
                    value1: sQuery
                }),
                new Filter({
                    path: "Mthyrs",
                    operator: "Contains",
                    value1: sQuery
                }),
                new Filter({
                    path: "Reimtypd",
                    operator: "Contains",
                    value1: sQuery
                }),
                new Filter({
                    path: "Amtclaim",
                    operator: "Contains",
                    value1: sQuery
                })
                ]);
                this.getView().byId("idTable").getBinding("items").filter(oFilter);
            },

            closeDialog: function () {
                this.byId("openDialog").close();
            },

            onPressApprove: function () {
                var oTable = this.getView().byId("idTable");
                if (oTable.getSelectedItem()) {
                    this.onUpdate("APP");
                } else {
                    MessageToast.show("Please select atleast one line item")
                }
            },

            onPressOKReject: function () {
                var oTextArea = this.byId("idRejReasonTxtArea");
                if (oTextArea.getValue().trim() !== "") {
                    this.onUpdate("REJ");
                } else {
                    MessageToast.show("Enter rejection reason")
                }
            },

            // onChangeRejectionReason: function (oEvent) {
            //     var sKey = oEvent.getSource().getSelectedKey();
            //     if (sKey === "6") {
            //         this.byId("idRejReasonTxtArea").setVisible(true).setValue("");
            //     } else {
            //         this.byId("idRejReasonTxtArea").setVisible(false).setValue("");
            //     }
            // },

            onUpdate: function (sType) {
                var that = this;
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var oData = oModelData.oSelectedRow;
                var oEntry = oData;
                Busy.show(0);
                var sURL = "";
                var sMethod = "";
                var sSuccessMsg = ""
                var fnCall = "";
                sURL = "/AppHeaderSet(Reimtype='" + oData.Reimtype + "',Reqid='" + oData.Reqid + "')";
                sMethod = "PUT";
                if (sType === "APP") {
                    sSuccessMsg = "Request approved successfully";
                    oData.Addl1 = "APP";
                    oData.Addl2 = "";
                } else {
                    sSuccessMsg = "Request rejected successfully";
                    oData.Addl1 = "REJ";
                    oData.Addl2 = this.byId("idRejReasonTxtArea").getValue();
                    this.byId("openDialog").close();
                }
                this.oDataModel.update(sURL, oEntry, {
                    method: sMethod,
                    success: function (oData, oResponse) {
                        console.log(oData);
                        that.getHeaderDetails();
                        that.getView().byId("idTable").removeSelections();
                        oModelData.oSelectedRow = {};
                        oModel.updateBindings(true);
                        oModel.refresh(); // SOA Priyanka 26-8-2022 S4DK907327

                        Busy.hide();
                        MessageBox.show(
                            sSuccessMsg, {
                            icon: MessageBox.Icon.SUCCESS,
                            title: "Success",
                            actions: [MessageBox.Action.OK],
                            //emphasizedAction: MessageBox.Action.YES,
                            onClose: function (oAction) {
                                / * do something * /
                            }
                        }
                        );
                    },
                    error: function (oError) {
                        console.log(oError);
                        var sErrorMsg = JSON.parse(oError.responseText).error.message.value;
                        Busy.hide();
                        MessageBox.show(
                            sErrorMsg, {
                            icon: MessageBox.Icon.ERROR,
                            title: "Error",
                            actions: [MessageBox.Action.OK],
                            //emphasizedAction: MessageBox.Action.YES,
                            onClose: function (oAction) {
                                / * do something * /
                            }
                        }
                        );
                    }
                });
            },
        });
    });
