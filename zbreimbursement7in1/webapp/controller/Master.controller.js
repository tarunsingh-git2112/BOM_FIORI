sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageBox) {
        "use strict";
        var MasterLocalMDL, Name;
        return Controller.extend("zbreimbursement7in1.controller.Master", {
            onInit: function () {
                //Local Model used in Master view
                MasterLocalMDL = new JSONModel([]);
                this.getView().setModel(MasterLocalMDL, "MasterLocalMDL");
                MasterLocalMDL.setSizeLimit("10000");

                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvPreBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAidReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/curtainReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAndHospBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mobHandsetBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/uniformReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/clubMembrshipBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDFReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType1", "Transparent");
                MasterLocalMDL.refresh();
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.attachRouteMatched(this.routeMatched, this);

            },

            // To show current selected view (when page is refreshed)
            routeMatched: function (oEvent) {
                var oParameters = oEvent.getParameters();
                var sRouteName = oParameters.name; // Our route name!
                this.flag = false;
                if (sRouteName == "festivalAdv") {
                    this._onfestivalAdvPress();
                } else if (sRouteName == "festivalAdvPre") {
                    this._onfestivalAdvPrePress();

                    // } else if (sRouteName == "feesReim") {
                    // this._onFeesReimPress();
                } else if (sRouteName == "mediAidReim") {
                    this._onmediAidReimPress();
                } else if (sRouteName == "curtainReim") {
                    this._oncurtainReimPress();
                } else if (sRouteName == "mediAndHosp") {
                    this._onmediAndHospPress();
                } else if (sRouteName == "mobHandset") {
                    this._onmobHandsetPress();
                } else if (sRouteName == "BDEReim") {
                    //    this._onBDEReimPress();
                } else if (sRouteName == "uniformReim") {
                    //    this._onuniformReimPress();
                } else if (sRouteName == "clubMembrship") {
                    this._onclubMembrshipPress();
                } else if (sRouteName == "BDEReim1") {
                    this._onBDEReimPress1();
                } else if (sRouteName == "BDFReim") {
                    this._onBDFReimPress();
                }
            },

            _validateUser: function () {
                if (!this._ValidateDialog) {
                    this._ValidateDialog = sap.ui.xmlfragment(
                        "zbreimbursement7in1.Fragment.Auth",
                        this
                    );
                    this.getView().addDependent(this._ValidateDialog);
                }
                this._ValidateDialog.open();
            },

            onPressPassword: function () {
                var Enteredvalue = sap.ui.getCore().byId('idpassword').getValue();
                if (Name === "festivalAdv") {
                    var PW = "Fest123adv";
                    //    this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this._onfestivalAdvPress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }

                } else if (Name === "festivalAdvPre") {
                    var PW = "Fest123pre";
                    // this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this._onfestivalAdvPrePress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                } else if (Name === "mediAidReim") {
                    var PW = "Med123aid";
                    // this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this._onmediAidReimPress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }

                } else if (Name === "curtainReim") {
                    var PW = "Cur123adv";
                    // this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this._oncurtainReimPress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }

                } else if (Name === "mediAndHosp") {
                    var PW = "Hos123rem";
                    // this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this._onmediAndHospPress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }

                } else if (Name === "mobHandset") {
                    var PW = "Mob123rem";
                    // this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this._onmobHandsetPress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }

                } else if (Name === "BDEReim") {
                    var PW = "Bde123Reim";
                    // this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this._onBDEReimPress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }

                } else if (Name === "uniformReim") {
                    var PW = "Uni123rem";
                    // this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this._onuniformReimPress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }

                } else if (Name === "clubMembrship") {
                    var PW = "Club123rem";
                    // this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this._onclubMembrshipPress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }

                }
            },

            onPressCancelpassword: function () {
                this._ValidateDialog.close();
            },

            _onfestivalAdvPress: function () {
                // Name = "festivalAdv";
                // if(this.flag === false){
                // this._validateUser();
                // }
                // if(this.flag){
                //  this.flag = false;

                if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
                } else if (sap.ui.Device.system.phone) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "MidColumnFullScreen"); //initial one column layout for mobile
                }

                // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvBtnType", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvPreBtnType", "Transparent");
                // this.getView().getModel("MasterLocalMDL").setProperty("/feesReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAidReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/curtainReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAndHospBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mobHandsetBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/uniformReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/clubMembrshipBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType1", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDFReimBtnType", "Transparent");
                this.getOwnerComponent().getRouter().navTo("festivalAdv");
                // }
            },

            _onfestivalAdvPrePress: function () {
                // Name = "festivalAdvPre";
                // if(this.flag === false){
                // this._validateUser();
                // }
                // if(this.flag){
                //  this.flag = false;

                if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
                } else if (sap.ui.Device.system.phone) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "MidColumnFullScreen"); //initial one column layout for mobile
                }

                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvPreBtnType", "Emphasized");
                // this.getView().getModel("MasterLocalMDL").setProperty("/feesReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAidReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/curtainReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAndHospBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mobHandsetBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/uniformReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/clubMembrshipBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType1", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDFReimBtnType", "Transparent");
                this.getOwnerComponent().getRouter().navTo("festivalAdvPre");
                // }
            },

            _onmediAidReimPress: function () {
                // Name = "mediAidReim";
                // if(this.flag === false){
                // this._validateUser();
                // }
                // if(this.flag){
                //  this.flag = false;

                if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
                } else if (sap.ui.Device.system.phone) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "MidColumnFullScreen"); //initial one column layout for mobile
                }

                // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvPreBtnType", "Transparent");
                // this.getView().getModel("MasterLocalMDL").setProperty("/feesReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAidReimBtnType", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/curtainReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAndHospBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mobHandsetBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/uniformReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/clubMembrshipBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType1", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDFReimBtnType", "Transparent");
                this.getOwnerComponent().getRouter().navTo("mediAidReim");

                // }
            },

            _oncurtainReimPress: function () {
                // Name = "curtainReim";
                // if(this.flag === false){
                // this._validateUser();
                // }
                // if(this.flag){
                //  this.flag = false;

                if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
                } else if (sap.ui.Device.system.phone) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "MidColumnFullScreen"); //initial one column layout for mobile
                }

                // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvPreBtnType", "Transparent");
                // this.getView().getModel("MasterLocalMDL").setProperty("/feesReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAidReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/curtainReimBtnType", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAndHospBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mobHandsetBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/uniformReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/clubMembrshipBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType1", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDFReimBtnType", "Transparent");
                this.getOwnerComponent().getRouter().navTo("curtainReim");

                // }
            },

            _onmediAndHospPress: function () {
                // Name = "mediAndHosp";
                // if(this.flag === false){
                // this._validateUser();
                // }
                // if(this.flag){
                //  this.flag = false;

                if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
                } else if (sap.ui.Device.system.phone) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "MidColumnFullScreen"); //initial one column layout for mobile
                }

                // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvPreBtnType", "Transparent");
                // this.getView().getModel("MasterLocalMDL").setProperty("/feesReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAidReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/curtainReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAndHospBtnType", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/mobHandsetBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/uniformReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/clubMembrshipBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType1", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDFReimBtnType", "Transparent");
                this.getOwnerComponent().getRouter().navTo("mediAndHosp");

                // }
            },

            _onmobHandsetPress: function () {
                // Name = "mobHandset";
                // if(this.flag === false){
                // this._validateUser();
                // }
                // if(this.flag){
                //  this.flag = false;

                if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
                } else if (sap.ui.Device.system.phone) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "MidColumnFullScreen"); //initial one column layout for mobile
                }

                // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvPreBtnType", "Transparent");
                // this.getView().getModel("MasterLocalMDL").setProperty("/feesReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAidReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/curtainReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAndHospBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mobHandsetBtnType", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/uniformReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/clubMembrshipBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType1", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDFReimBtnType", "Transparent");
                this.getOwnerComponent().getRouter().navTo("mobHandset");

                // }
            },

            _onBDEReimPress: function () {
                // Name = "BDEReim";
                // if(this.flag === false){
                // this._validateUser();
                // }
                // if(this.flag){
                //  this.flag = false;

                if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
                } else if (sap.ui.Device.system.phone) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "MidColumnFullScreen"); //initial one column layout for mobile
                }

                // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvPreBtnType", "Transparent");
                // this.getView().getModel("MasterLocalMDL").setProperty("/feesReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAidReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/curtainReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAndHospBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mobHandsetBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/uniformReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/clubMembrshipBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType1", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDFReimBtnType", "Transparent");
                this.getOwnerComponent().getRouter().navTo("BDEReim");

                // }
            },

            _onBDFReimPress: function () {
                // Name = "BDFReim";
                // if(this.flag === false){
                // this._validateUser();
                // }
                // if(this.flag){
                //  this.flag = false;

                if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
                } else if (sap.ui.Device.system.phone) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "MidColumnFullScreen"); //initial one column layout for mobile
                }

                // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvPreBtnType", "Transparent");
                // this.getView().getModel("MasterLocalMDL").setProperty("/feesReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAidReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/curtainReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAndHospBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mobHandsetBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/uniformReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/clubMembrshipBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType1", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDFReimBtnType", "Emphasized");
                this.getOwnerComponent().getRouter().navTo("BDFReim");

                // }
            },

            _onuniformReimPress: function () {
                Name = "uniformReim";
                if (this.flag === false) {
                    this._validateUser();
                }
                if (this.flag) {
                    this.flag = false;

                    if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                        this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
                    } else if (sap.ui.Device.system.phone) {
                        this.getView().getModel("oGlobalModel").setProperty("/Layout", "MidColumnFullScreen"); //initial one column layout for mobile
                    }

                    // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                    this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvBtnType", "Transparent");
                    this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvPreBtnType", "Transparent");
                    // this.getView().getModel("MasterLocalMDL").setProperty("/feesReimBtnType", "Transparent");
                    this.getView().getModel("MasterLocalMDL").setProperty("/mediAidReimBtnType", "Transparent");
                    this.getView().getModel("MasterLocalMDL").setProperty("/curtainReimBtnType", "Transparent");
                    this.getView().getModel("MasterLocalMDL").setProperty("/mediAndHospBtnType", "Transparent");
                    this.getView().getModel("MasterLocalMDL").setProperty("/mobHandsetBtnType", "Transparent");
                    this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType", "Transparent");
                    this.getView().getModel("MasterLocalMDL").setProperty("/uniformReimBtnType", "Emphasized");
                    this.getView().getModel("MasterLocalMDL").setProperty("/clubMembrshipBtnType", "Transparent");
                    this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType1", "Transparent");
                    this.getView().getModel("MasterLocalMDL").setProperty("/BDFReimBtnType", "Transparent");
                    this.getOwnerComponent().getRouter().navTo("uniformReim");

                }
            },

            _onclubMembrshipPress: function () {
                // Name = "clubMembrship";
                // if(this.flag === false){
                // this._validateUser();
                // }
                // if(this.flag){
                //  this.flag = false;

                if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
                } else if (sap.ui.Device.system.phone) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "MidColumnFullScreen"); //initial one column layout for mobile
                }

                // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvPreBtnType", "Transparent");
                // this.getView().getModel("MasterLocalMDL").setProperty("/feesReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAidReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/curtainReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAndHospBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mobHandsetBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/uniformReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/clubMembrshipBtnType", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType1", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDFReimBtnType", "Transparent");
                this.getOwnerComponent().getRouter().navTo("clubMembrship");

                // }
            },

            _onBDEReimPress1: function () {
                this.getOwnerComponent().getRouter().navTo("BDEReim1");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvPreBtnType", "Transparent");
                // this.getView().getModel("MasterLocalMDL").setProperty("/feesReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAidReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/curtainReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mediAndHospBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/mobHandsetBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/uniformReimBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/clubMembrshipBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType1", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/BDFReimBtnType", "Transparent");

            }
            
  

// _onFeesReimPress: function () {
//       this.getOwnerComponent().getRouter().navTo("feesReim"); 
//       this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
//                 this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvBtnType", "Transparent");
//                 this.getView().getModel("MasterLocalMDL").setProperty("/festivalAdvPreBtnType", "Transparent");
//                 this.getView().getModel("MasterLocalMDL").setProperty("/feesReimBtnType", "Transparent");
//                 this.getView().getModel("MasterLocalMDL").setProperty("/mediAidReimBtnType", "Transparent");
//                 this.getView().getModel("MasterLocalMDL").setProperty("/curtainReimBtnType", "Transparent");
//                 this.getView().getModel("MasterLocalMDL").setProperty("/mediAndHospBtnType", "Transparent");
//                 this.getView().getModel("MasterLocalMDL").setProperty("/mobHandsetBtnType", "Transparent");
//                 this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType", "Transparent");
//                 this.getView().getModel("MasterLocalMDL").setProperty("/uniformReimBtnType", "Transparent");
//                 this.getView().getModel("MasterLocalMDL").setProperty("/clubMembrshipBtnType", "Transparent");
//                 this.getView().getModel("MasterLocalMDL").setProperty("/BDEReimBtnType1", "Emphasized");
//                 this.getView().getModel("MasterLocalMDL").setProperty("/BDFReimBtnType", "Transparent");
//     }



            // _onBDEReimPress1: function () {
            //     var sMessage = "BDE, under maintenance!";
            //     MessageBox.warning(sMessage, {
            //         title: "Information"
            //     });
            // }


        });
    });