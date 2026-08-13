sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    'sap/m/MessageBox',
    'sap/m/MessageToast'
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Filter, FilterOperator) {
        "use strict";
        var Pfno;
        return Controller.extend("zb7in1appr.controller.Approval", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('Approval').attachPatternMatched(this._onObjectMatched, this);
            },

            onAfterRendering: function () {
                // URL Restrictions for out of BOM Network
                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                        title: "Error",
                    });

                    return;
                }
                var oApprlistModel = new sap.ui.model.json.JSONModel();
                oApprlistModel.setData([]);
                this.getView().setModel(oApprlistModel, "oApprlistModel");
                var filters = [];
                var OtherPfNo = "";
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (fnGetuser !== "DEFAULT_USER") {
                        Pfno = fnGetuser.substring(2, 7);
                    }
                    else {
                        // Pfno = "22924"
                        // Pfno = "30780";
                        // Pfno = "15211";
                        // Pfno = "25646";

                    }
                }
                else {
                    // Pfno = "15211";
                    // Pfno = "30780";
                    // "23651";22924
                    // "25265"
                    // Pfno = "33343";

                }

                filters.push(new sap.ui.model.Filter("ApproverPfNo", sap.ui.model.FilterOperator.EQ, Pfno));
                // this.getView().byId("idApprTable").getBinding("items").filter(filters.length === 0 ? filters : new sap.ui.model.Filter(filters, false));

                this.getView().getModel().read("/ApprListheadSet(ApproverPfNo='" + Pfno + "',OtherPfNo='" + OtherPfNo + "')", {
                    success: function (oData, response) {
                        this.getView().byId("idEmpApptext").setText("Name :" + oData.Name);
                        this.getView().byId("idEmpApptextsnapped").setText(oData.Name);
                        this.getView().byId("idempAppId").setText(Number(oData.ApproverPfNo).toString());
                        this.getView().byId("idBankBranchCode").setText(oData.BranchTxt + " (" + oData.Branch + ")");
                        this.getView().byId("idDesignation").setText(oData.CadreText + " (" + oData.Cadre + ")");
                        this.getView().byId("idZone").setText(oData.ZzoneText + " (" + oData.Zzone + ")");
                        this.getView().byId("idAccount").setText(oData.AccountNo);

                    }.bind(this),
                    error: function (error, response) {

                    }.bind(this)

                });

                this.getView().getModel().read("/ApprovalListSet", {
                    filters: filters,
                    success: function (oData, response) {
                        this.getView().getModel("oApprlistModel").setData(oData.results);
                    }.bind(this),
                    error: function (error, response) {

                    }.bind(this)

                });

            },
            ondatechange: function (oDate) {
                var value = Number(oDate).toString();
                if (value === "0") {
                    return "";
                } else {
                    return oDate;
                }
            },
            _onObjectMatched: function () {

                var filters = [];
                var OtherPfNo = "";
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (fnGetuser !== "DEFAULT_USER") {
                        Pfno = fnGetuser.substring(2, 7);
                    }
                    else {
                        // Pfno = "23933";
                        // Pfno = "15211";

                    }
                }
                else {
                    // Pfno = "23933";
                    // "23651";22924
                    // "25265"
                }

                var servalue;
                // var servalue = this.getView().byId("idlivesearch").getValue("");
                // this.getView().byId("idApprTable").getBinding("items").filter([]);
                this.getView().getModel("oApprlistModel").setData([]);
                this.getView().getModel("oApprlistModel").refresh();
                filters.push(new sap.ui.model.Filter("ApproverPfNo", sap.ui.model.FilterOperator.EQ, Pfno));
                this.getView().getModel().read("/ApprovalListSet", {
                    filters: filters,
                    success: function (oData, response) {
                        this.getView().getModel("oApprlistModel").setData(oData.results);
                        if (servalue) {
                            this.onLiveSearchTable();
                        }
                    }.bind(this),
                    error: function (error, response) {

                    }.bind(this)

                });
            },

            Pernrchange: function (oValue) {
                return Number(oValue).toString();
            },
            onLiveSearchTable: function (oEvent) {
                var aFilter = [];
                var orFilter = [];
                if (oEvent) {
                    var sValue = oEvent.getParameters().newValue.trim();
                } else {
                    var sValue = this.getView().byId("idlivesearch").getValue();
                }
                orFilter.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("RequestorPfNo", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("Name", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("ClaimDate", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("ReimbType", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("ClaimType", sap.ui.model.FilterOperator.Contains, sValue));

                aFilter.push(new sap.ui.model.Filter(orFilter, false));

                if (sValue) {
                    this.getView().byId("idApprTable").getBinding("items").filter(aFilter);
                } else {
                    var filters = [];
                    if (sap.ushell) {
                        var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                        if (fnGetuser !== "DEFAULT_USER") {
                            Pfno = fnGetuser.substring(2, 7);
                        }
                        else {
                            Pfno = "15211"

                        }
                    }
                    else {
                        // Pfno = "15211";
                        // "23651";22924
                        // "25265"

                    }

                    // filters.push(new sap.ui.model.Filter("ApproverPfNo", sap.ui.model.FilterOperator.EQ, Pfno));
                    // this.getView().byId("idApprTable").getBinding("items").filter(filters.length === 0 ? filters : new sap.ui.model.Filter(filters, false));
                    // this.getView().byId("idApprTable").getBinding("items").filter([]);
                    this.getView().getModel("oApprlistModel").setData([]);
                    this.getView().getModel("oApprlistModel").refresh();
                    filters.push(new sap.ui.model.Filter("ApproverPfNo", sap.ui.model.FilterOperator.EQ, Pfno));
                    this.getView().getModel().read("/ApprovalListSet", {
                        filters: filters,
                        success: function (oData, response) {
                            this.getView().getModel("oApprlistModel").setData(oData.results);

                        }.bind(this),
                        error: function (error, response) {

                        }.bind(this)

                    });
                }
            },

//             onPress: function (oEvent) {
//                 var Obj = oEvent.getSource().getBindingContext("oApprlistModel").getObject();
//                 var RequestId = Obj.RequestId;
//                 var PfNo = Obj.RequestorPfNo;
//                 var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
//                 var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
//                 var mPfno = fnGetuser.substring(2, 7);
//                 // var mPfno = "15211"
//                 if (Obj.ClaimType === "CURTAIN") {
//                     oRouter.navTo("CurtainAppr", {
//                         RequestId: RequestId,
//                         PfNo: PfNo
//                     });
//                 }
//                 if (Obj.ClaimType === "MOBILE HANDSET") {
//                     oRouter.navTo("MobHandsetAppr", {
//                         RequestId: RequestId,
//                         PfNo: PfNo
//                     });
//                 }
//                 if (Obj.ReimbType === "Bussiness Dev Expense") {
//                     oRouter.navTo("BDEAppr", {
//                         RequestId: RequestId,
//                         PfNo: PfNo
//                     });
//                 }
//                 if (Obj.ReimbType === "ClubMembership") {
//                     oRouter.navTo("ClubMembrship", {
//                         RequestId: RequestId,
//                         PfNo: PfNo,
//                     });
//                 }
//                 if (Obj.ReimbType === "Uniform") {
//                     oRouter.navTo("UniformAppr", {
//                         RequestId: RequestId,
//                         PfNo: PfNo
//                     });
//                 }
//                 if (Obj.ReimbType === "Medical Hospitalisation") {
//                     oRouter.navTo("MediAndHospAppr", {
//                         RequestId: RequestId,
//                         PfNo: PfNo
//                     });
//                 }
//                 if (Obj.ReimbType === "Festival Adv Preclosure") {
//                     oRouter.navTo("FestivalAdvPreAppr", {
//                         RequestId: RequestId,
//                         PfNo: PfNo
//                     });
//                 }
//                 if (Obj.ReimbType === "Festival Advance") {
//                     oRouter.navTo("FestivalAdvAppr", {
//                         RequestId: RequestId,
//                         PfNo: PfNo
//                     });
//                 }
//                 if (Obj.ReimbType === "MedicalAid") {
//                     oRouter.navTo("MediAidAppr", {
//                         RequestId: RequestId,
//                         PfNo: mPfno
//                     });
//                 }
                
               
// if (Obj.ClaimType === "Fees") {
//   oRouter.navTo("FeesAppr", { RequestId: RequestId, PfNo: PfNo });
// }

                // if (Obj.ReimbType === "Bussiness Dev Facilitator") {
                //     oRouter.navTo("BDFAppr", {
                //         RequestId: RequestId,
                //         PfNo: PfNo
                //     });
                // }

                
onPress: function (oEvent) {
    var Obj = oEvent.getSource().getBindingContext("oApprlistModel").getObject();
    var RequestId = Obj.RequestId;
    var PfNo = Obj.RequestorPfNo;
    var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
    var claimType = (Obj.ClaimType || "").trim().toUpperCase();
    var reimbType = (Obj.ReimbType || "").trim().toUpperCase();
    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
    var mPfno = fnGetuser.substring(2, 7);
    var go = function (route, args) {
        if (!oRouter.getRoute(route)) {
            sap.m.MessageBox.error("Route not found: " + route);
            return;
        }
        oRouter.navTo(route, {
            RequestId: encodeURIComponent(String(args.RequestId || "")),
            PfNo: encodeURIComponent(String(args.PfNo || ""))
        });
    };
    if (claimType === "CURTAIN")        { go("CurtainAppr",       { RequestId, PfNo }); return; }
    if (claimType === "MOBILE HANDSET") { go("MobHandsetAppr",    { RequestId, PfNo }); return; }
    if (
        claimType === "FEES" ||
        reimbType === "FEES" ||
        reimbType === "COURSE FEE" ||
        reimbType === "COURSE FEES" ||
        reimbType === "COURSEFEE" ||
        claimType === "PERMISSION" ||
        reimbType === "PRIOR PERMISSION"
    ) {
        go("FeesAppr", { RequestId, PfNo });
        return;
    }
    if (reimbType === "BUSSINESS DEV EXPENSE" || reimbType === "BUSINESS DEV EXPENSE") {
        go("BDEAppr", { RequestId, PfNo }); return;
    }
    if (reimbType === "CLUBMEMBERSHIP" || reimbType === "CLUB MEMBERSHIP") {
        go("ClubMembrship", { RequestId, PfNo }); return;
    }
    if (reimbType === "UNIFORM") {
        go("UniformAppr", { RequestId, PfNo }); return;
    }
    if (reimbType === "MEDICAL HOSPITALISATION" || reimbType === "MEDICAL HOSPITALIZATION") {
        go("MediAndHospAppr", { RequestId, PfNo }); return;
    }
    if (reimbType === "FESTIVAL ADV PRECLOSURE" || reimbType === "FESTIVAL ADV PRECLOSUR") {
        go("FestivalAdvPreAppr", { RequestId, PfNo }); return;
    }
    if (reimbType === "FESTIVAL ADVANCE") {
        go("FestivalAdvAppr", { RequestId, PfNo }); return;
    }
    if (reimbType === "MEDICALAID" || reimbType === "MEDICAL AID") {
        go("MediAidAppr", { RequestId, PfNo: mPfno }); return;
    }
    sap.m.MessageBox.information(
        "No navigation configured for:\n" +
        "ClaimType = " + (Obj.ClaimType || "") + "\n" +
        "ReimbType = " + (Obj.ReimbType || "")
    );


            }
        });
    });
