sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "zbreimbursement7in1/model/formatter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, formatter) {
        "use strict";
        var that, UniformReimLocalMDL, UniformTypetotal, totaladdItems, oMonth, oPath, noOfItems, oAddItemKey, oGlobalModel, ounifCombobox, oHeadSetModel, PfNo, oView, sOthersPerrn, oSelfButton, oUniformModel;
        return Controller.extend("zbreimbursement7in1.controller.UniformReim", {
            formatter: formatter,
            onInit: function () {
                that = this;
                oUniformModel = new sap.ui.model.json.JSONModel();
                oUniformModel.setData(
                    [{
                        "BillNo": "",
                        "BillAmount": "",
                        "Typeofunif": "",
                        "Noofunif": "",
                        "Eligperuniform": "",
                        "Eligibilityamt": "",
                        "Adtionalitems": "",
                        "Additemamt": "",
                        "TotalAmount": "",
                        "NoOfAddItem": ""
                    }]
                );
                this.getView().setModel(oUniformModel, "oUniformModel");
                UniformReimLocalMDL = new JSONModel([]);
                this.getView().setModel(UniformReimLocalMDL, "UniformReimLocalMDL");
                UniformReimLocalMDL.setSizeLimit("10000");
                this.getView().getModel("UniformReimLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("UniformReimLocalMDL").setProperty("/exitFullScreen", false);
                this.oServiceModel = this.getOwnerComponent().getModel("UniformOData");
                this.header = this.getView().byId("ObjectPageUniform");
                this.getView().setModel(this.oServiceModel);
                var date = new Date();
                this.getView().getModel("UniformReimLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 3, date.getDate()));
                this.getView().getModel("UniformReimLocalMDL").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth(), date.getDate()));
                oView = this.getView();
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (fnGetuser !== "DEFAULT_USER") {
                        PfNo = fnGetuser.substring(2, 7);
                    }
                    else {
                        // PfNo = "25801"
                        PfNo = "25468"
                    }
                }
                else {
                    // PfNo = "28110";
                    // PfNo = "25801";
                    // "23651";22924
                    // "25265"
                }

                sOthersPerrn = "";
                oMonth = new Date().getMonth() + 1;
                this.oRequestId = "UN" + "" + new Date().getFullYear() + oMonth + new Date().getDate() + new Date().getHours() + new Date().getMinutes() + new Date().getSeconds() + PfNo;
                sap.ui.core.BusyIndicator.show(0);
                this.oServiceModel.read("/HEAD_UNIFORMSet(Pernr='" + PfNo + "',Otherpernr='" + sOthersPerrn + "')", {
                    success: function (oData, response) {

                        sap.ui.core.BusyIndicator.hide();
                        noOfItems = [];
                        noOfItems.push({
                            "EliperSum": oData.EliperSum,
                            "EliperWin": oData.EliperWin,
                            "EliperSocks": oData.EliperSocks,
                            "EliperRain": oData.EliperRain,
                            "EliperShoe": oData.EliperShoe,
                            "NoofSockset": oData.NoofSockset,
                            "NoofWinset": oData.NoofWinset,
                            "NoofSumset": oData.NoofSumset,
                            "NoofShoeset": oData.NoofShoeset,
                            "NoofRainset": oData.NoofRainset,
                            "SumerStitchAmt": oData.SumerStitchAmt,
                            "WinterStitchAmt": oData.WinterStitchAmt,
                            "Eligibility": oData.Eligibility,
                            "Clformy": oData.Clformy,
                            "ZbranchText": oData.ZbranchText,
                            "Branch": oData.Branch
                        })
                        if (noOfItems[0].Eligibility === 'NO') {
                            oView.getModel("UniformReimLocalMDL").setProperty("/enable", false);
                            sap.m.MessageBox.error("Officer and Clerk cannot claim for self.");
                        } else if (noOfItems[0].Clformy === 'NO') {
                            oView.getModel("UniformReimLocalMDL").setProperty("/enable", false);
                            sap.m.MessageBox.error("You are not eligible to claim.");
                        }
                        else {
                            oView.getModel("UniformReimLocalMDL").setProperty("/enable", true);
                        }

                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
                        sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                        oView.getModel("UniformReimLocalMDL").setProperty("/enable", false);
                    }.bind(this)

                });
                oPath = "/HEAD_UNIFORMSet(Pernr='" + PfNo + "',Otherpernr='" + sOthersPerrn + "')";
                this.header.bindElement({
                    path: oPath,

                });
                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");


                // var path = "/HEAD_UNIFORMSet(Pernr='" + PfNo + "',Otherpernr='" + sOthersPerrn + "')";
                // this.header.bindElement({
                //     path: path,
                //     events: {
                //         dataReceived: function (oEvent) {
                //             if (oEvent.getSource().getModel().mMessages[path] !== undefined) {
                //                 sap.m.MessageBox.error(oEvent.getSource().getModel().mMessages[path][0].message);

                //             }
                //             if (oEvent.getParameter("error")) {

                //              }
                //             else if(oEvent.getSource().oElementContext!==null) {

                //             }
                //         }
                //     }

                // });

                // this.changeSection();

            },

            fnChangeTypeOfUniform: function (oEvent) {

                ounifCombobox = oEvent.getSource().getSelectedItem().getText();
                var oGetData = this.getView().getModel("oUniformModel").getData();
                var Path = oEvent.getSource().getBindingContext("oUniformModel").getPath();
                // var noUni = oGetData[Path.split("/")[1]].Eligperuniform, 
                this.getView().getModel("oUniformModel").setProperty(Path + "/Typeofunif", ounifCombobox);

                if (ounifCombobox === "WINTER") {
                    this.getView().getModel("oUniformModel").setProperty(Path + "/Eligperuniform", noOfItems[0].EliperWin.replace(/^0+/, ''));
                    this.getView().getModel("oUniformModel").setProperty(Path + "/Noofunif", noOfItems[0].NoofWinset);
                    this.getView().getModel("oUniformModel").setProperty(Path + "/Eligibilityamt", oGetData[Path.split("/")[1]].Eligperuniform);
                    // this.getView().getModel("oUniformModel").setProperty(Path + "/Eligibilityamt", parseInt(oGetData[Path.split("/")[1]].Eligperuniform) + parseInt(noOfItems[0].WinterStitchAmt.replace(/^0+/, '')));
                    this.getView().getModel("oUniformModel").setProperty(Path + "/TotalAmount", oGetData[Path.split("/")[1]].Eligperuniform);
                    this.fnChangeTotalAmount();

                } else if (ounifCombobox === "SUMMER") {
                    this.getView().getModel("oUniformModel").setProperty(Path + "/Eligperuniform", noOfItems[0].EliperSum.replace(/^0+/, ''));
                    this.getView().getModel("oUniformModel").setProperty(Path + "/Noofunif", noOfItems[0].NoofSumset);
                    this.getView().getModel("oUniformModel").setProperty(Path + "/Eligibilityamt", oGetData[Path.split("/")[1]].Eligperuniform);
                    // this.getView().getModel("oUniformModel").setProperty(Path + "/Eligibilityamt", parseInt(oGetData[Path.split("/")[1]].Eligperuniform) + parseInt(noOfItems[0].SumerStitchAmt.replace(/^0+/, '')));
                    this.getView().getModel("oUniformModel").setProperty(Path + "/TotalAmount", oGetData[Path.split("/")[1]].Eligperuniform);
                    this.fnChangeTotalAmount();
                }

                this.getView().byId("idflexbox").setVisible(true);
                this.getView().getModel("oUnModel").setProperty("/UnoEditable", true);
            },

            // fnChangeNoOfUniform: function (oEvent) {
            //
            //     var oGetData = this.getView().getModel("oUniformModel").getData();
            //     var Path = oEvent.getSource().getBindingContext("oUniformModel").getPath();
            //     var oNumberOfUniform = oEvent.getSource().getValue();
            //     if (oGetData[Path.split("/")[1]].Typeofunif === "SUMMER") {
            //         var noOfSummerUniform = noOfItems[0].NoofSumset;
            //         if (oNumberOfUniform === "0" || noOfSummerUniform < oNumberOfUniform) {
            //             sap.m.MessageBox.warning("You are eligible for only" + "  " + noOfSummerUniform + " " + "Uniforms.");
            //         }
            //          else {

            //             this.getView().getModel("oUniformModel").setProperty(Path + "/Eligibilityamt", oGetData[Path.split("/")[1]].Noofunif*oGetData[Path.split("/")[1]].Eligperuniform);
            //             this.getView().getModel("oUniformModel").setProperty(Path + "/TotalAmount",oGetData[Path.split("/")[1]].Noofunif*oGetData[Path.split("/")[1]].Eligperuniform);
            //             this.fnChangeTotalAmount();
            //         }

            //     }
            //     else if (oGetData[Path.split("/")[1]].Typeofunif === "WINTER") {
            //         var noOfWinterUniform = noOfItems[0].NoofWinset;
            //         if (oNumberOfUniform === "0" || noOfWinterUniform < oNumberOfUniform) {
            //             sap.m.MessageBox.warning("You are eligible for only" + "  " + noOfWinterUniform + " " + "Uniforms.");
            //         } else {
            //             this.getView().getModel("oUniformModel").setProperty(Path + "/Eligibilityamt", oGetData[Path.split("/")[1]].Noofunif*oGetData[Path.split("/")[1]].Eligperuniform);
            //             this.getView().getModel("oUniformModel").setProperty(Path + "/TotalAmount",oGetData[Path.split("/")[1]].Noofunif*oGetData[Path.split("/")[1]].Eligperuniform);
            //             this.fnChangeTotalAmount();
            //         }
            //     }

            // },


            fnChangeAddItems: function (oEvent) {

                oAddItemKey = oEvent.getSource().getSelectedKey();
                var oGetData = this.getView().getModel("oUniformModel").getData();
                var Path = oEvent.getSource().getBindingContext("oUniformModel").getPath();
                this.getView().getModel("oUniformModel").setProperty(Path + "/Adtionalitems", oAddItemKey);

                if (oAddItemKey === "SOCK") {
                    this.getView().getModel("oUniformModel").setProperty(Path + "/Additemamt", noOfItems[0].EliperSocks.replace(/^0+/, ''));
                    this.getView().getModel("oUniformModel").setProperty(Path + "/NoOfAddItem", noOfItems[0].NoofSockset);

                    if (oGetData[Path.split("/")[1]].Eligperuniform) {
                        this.getView().getModel("oUniformModel").setProperty(Path + "/TotalAmount", parseInt(oGetData[Path.split("/")[1]].Eligperuniform) + parseInt(oGetData[(Path.split("/")[1])].NoOfAddItem * noOfItems[0].EliperSocks.replace(/^0+/, '')));
                    } else {
                        this.getView().getModel("oUniformModel").setProperty(Path + "/TotalAmount", parseInt(oGetData[(Path.split("/")[1])].NoOfAddItem * noOfItems[0].EliperSocks.replace(/^0+/, '')));
                    }

                } else if (oAddItemKey === "SHOE") {
                    this.getView().getModel("oUniformModel").setProperty(Path + "/Additemamt", noOfItems[0].EliperShoe.replace(/^0+/, ''));
                    this.getView().getModel("oUniformModel").setProperty(Path + "/NoOfAddItem", noOfItems[0].NoofShoeset);

                    if (oGetData[Path.split("/")[1]].Eligperuniform) {
                        this.getView().getModel("oUniformModel").setProperty(Path + "/TotalAmount", parseInt(oGetData[Path.split("/")[1]].Eligperuniform) + parseInt(oGetData[(Path.split("/")[1])].NoOfAddItem * noOfItems[0].EliperShoe.replace(/^0+/, '')));
                    } else {
                        this.getView().getModel("oUniformModel").setProperty(Path + "/TotalAmount", parseInt(oGetData[(Path.split("/")[1])].NoOfAddItem * noOfItems[0].EliperShoe.replace(/^0+/, '')));
                    }

                } else if (oAddItemKey === "RAIN COAT") {
                    this.getView().getModel("oUniformModel").setProperty(Path + "/Additemamt", noOfItems[0].EliperRain.replace(/^0+/, ''));
                    this.getView().getModel("oUniformModel").setProperty(Path + "/NoOfAddItem", noOfItems[0].NoofRainset);

                    if (oGetData[Path.split("/")[1]].Eligperuniform) {
                        this.getView().getModel("oUniformModel").setProperty(Path + "/TotalAmount", parseInt(oGetData[Path.split("/")[1]].Eligperuniform) + parseInt(oGetData[(Path.split("/")[1])].NoOfAddItem * noOfItems[0].EliperRain.replace(/^0+/, '')));
                    } else {
                        this.getView().getModel("oUniformModel").setProperty(Path + "/TotalAmount", parseInt(oGetData[(Path.split("/")[1])].NoOfAddItem * noOfItems[0].EliperRain.replace(/^0+/, '')));
                    }
                }
                this.fnChangeTotalAmount();
                this.getView().getModel("oAddModel").setProperty("/noEditable", true);

                this.getView().byId("idflexbox").setVisible(true);
                this.getView().getModel("oUnModel").setProperty("/UnoEditable", true);

            },

            // fnChangeNoOfAddItems: function (oEvent) {

            //     var NewnoOfAddItem = oEvent.getSource().getValue();
            //     var oGetData = this.getView().getModel("oUniformModel").getData();
            //     var Path = oEvent.getSource().getBindingContext("oUniformModel").getPath();
            //     if (oAddItemKey === "SOCK") {
            //         var eligibleNoOfSocks = noOfItems[0].NoofSockset;
            //         if (NewnoOfAddItem === "0" || eligibleNoOfSocks < NewnoOfAddItem) {
            //             sap.m.MessageBox.warning("You are eligible for only" + "  " + eligibleNoOfSocks + " " + "Socks.");
            //         }
            //         else {
            //             if (oGetData[Path.split("/")[1]].Eligperuniform) {
            //                 this.getView().getModel("oUniformModel").setProperty(Path + "/TotalAmount", parseInt(oGetData[Path.split("/")[1]].Eligperuniform) + parseInt(oGetData[(Path.split("/")[1])].NoOfAddItem * noOfItems[0].EliperSocks.replace(/^0+/, '')));
            //             } else {
            //                 this.getView().getModel("oUniformModel").setProperty(Path + "/TotalAmount", parseInt(oGetData[(Path.split("/")[1])].NoOfAddItem * noOfItems[0].EliperSocks.replace(/^0+/, '')));
            //             }
            //             this.fnChangeTotalAmount();

            //         }

            //     } else if (oAddItemKey === "SHOE") {
            //         var eligibleNoOfShoe = noOfItems[0].NoofShoeset;
            //         if (NewnoOfAddItem === "0" || eligibleNoOfShoe < NewnoOfAddItem) {
            //             sap.m.MessageBox.warning("You are eligible for only" + "  " + eligibleNoOfShoe + " " + "Shoe.");
            //         } else {
            //             // this.getView().getModel("oUniformModel").setProperty(Path + "/TotalAmount", parseInt(oGetData[Path.split("/")[1]].Eligperuniform) + parseInt(oGetData[(Path.split("/")[1])].NoOfAddItem * noOfItems[0].EliperShoe.replace(/^0+/, '')));
            //             if (oGetData[Path.split("/")[1]].Eligperuniform) {
            //                 this.getView().getModel("oUniformModel").setProperty(Path + "/TotalAmount", parseInt(oGetData[Path.split("/")[1]].Eligperuniform) + parseInt(oGetData[(Path.split("/")[1])].NoOfAddItem * noOfItems[0].EliperShoe.replace(/^0+/, '')));
            //             } else {
            //                 this.getView().getModel("oUniformModel").setProperty(Path + "/TotalAmount", parseInt(oGetData[(Path.split("/")[1])].NoOfAddItem * noOfItems[0].EliperShoe.replace(/^0+/, '')));
            //             }
            //             this.fnChangeTotalAmount();
            //         }


            //     }
            //     else if (oAddItemKey === "RAIN COAT") {
            //         var eligibleNoOfRainCoat = noOfItems[0].NoofRainset;
            //         if (NewnoOfAddItem === "0" || eligibleNoOfRainCoat < NewnoOfAddItem) {
            //             sap.m.MessageBox.warning("You are eligible for only" + "  " + eligibleNoOfRainCoat + " " + "Raincoat.");
            //         }
            //         else {
            //             // this.getView().getModel("oUniformModel").setProperty(Path + "/TotalAmount", parseInt(oGetData[Path.split("/")[1]].Eligperuniform) + parseInt(oGetData[(Path.split("/")[1])].NoOfAddItem * noOfItems[0].EliperRain.replace(/^0+/, '')));
            //             if (oGetData[Path.split("/")[1]].Eligperuniform) {
            //                 this.getView().getModel("oUniformModel").setProperty(Path + "/TotalAmount", parseInt(oGetData[Path.split("/")[1]].Eligperuniform) + parseInt(oGetData[(Path.split("/")[1])].NoOfAddItem * noOfItems[0].EliperRain.replace(/^0+/, '')));
            //             } else {
            //                 this.getView().getModel("oUniformModel").setProperty(Path + "/TotalAmount", parseInt(oGetData[(Path.split("/")[1])].NoOfAddItem * noOfItems[0].EliperRain.replace(/^0+/, '')));
            //             }
            //             this.fnChangeTotalAmount();
            //         }

            //     }
            // },


            totalClaimAmount: function (a) {

                if (a.length !== 0) {
                    var sum = a.reduce(function (a, b) { return a + b; });
                    // this.getView().byId("idclaiminput").setVisible(true);
                    // var TotalBillAmount = parseFloat(this.getView().byId("idinput").getValue());
                    // var TotalClaimAmount = TotalBillAmount + sum;
                    var TotalClaimAmount = sum;
                    if (isNaN(TotalClaimAmount) === false) {
                        this.getView().byId("idclaiminput").setValue(TotalClaimAmount);
                    } else {
                        this.getView().byId("idclaiminput").setValue(0);
                    }
                }
                else {
                    // this.getView().byId("idinput").setValue("0");
                    this.getView().byId("idclaiminput").setValue("0");
                    this.getView().byId("idflexbox").setVisible(false);
                }
            },


            fnChangeTotalAmount: function () {

                var TotArr = [];
                this.selectedValues = this.getView().byId("idCreateRequest").getItems();
                for (var i = 0; i < this.selectedValues.length; i++) {
                    var selectedObject = this.selectedValues[i].getBindingContext("oUniformModel").getModel();
                    var obj = parseFloat(selectedObject.getData()[i].TotalAmount);
                    TotArr.push(obj);
                }
                this.totalClaimAmount(TotArr);
            },


            onAfterRendering: function () {
                this.fnBindTypeOfUnifComboBox(PfNo);
                this.fnBindAddItemsComboBox(PfNo);
            },


            fnBindTypeOfUnifComboBox: function (PfNo) {

                var oFilter2 = new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, PfNo);
                sap.ui.core.BusyIndicator.show(0);

                var mParameters = {};
                UniformTypetotal = {
                    results: []
                };
                var Model = new JSONModel(UniformTypetotal);
                this.getView().setModel(Model, "oUnModel");
                this.getView().byId("iduniTypeCombo").setModel(this.getView().getModel("oUnModel"));
                mParameters.filters = [oFilter2];
                mParameters.success = function (oData, response) {
                    sap.ui.core.BusyIndicator.hide();

                    if (oData.results.length === 0) {


                        //    sap.m.MessageBox.error("Frequency Of Uniform Date is mismatching, You are not eligible.");          
                        this.getView().getModel("oUnModel").setProperty("/Editable", false);
                    } else {
                        for (var k = 0; k < oData.results.length; k++) {
                            // this.getView().getModel("oUnModel").setData(oData.results);
                            UniformTypetotal.results.push({
                                "Typeofunif": oData.results[k].UnifType,
                                "TypeofunifKey": formatter.fnUniType(oData.results[k].UnifType),

                            });

                        }

                        this.getView().getModel("oUnModel").setProperty("/Editable", true);
                        this.getView().getModel("oUnModel").setProperty("/UnoEditable", false);
                    }

                }.bind(this),
                    mParameters.error = function (error) {
                        sap.ui.core.BusyIndicator.hide();
                        sap.m.MessageToast.show(JSON.parse(error.responseText).error.message.value);
                    }
                this.oServiceModel.read("/TYPEOFUNIFSet", mParameters);
            },
            fnBindAddItemsComboBox: function (PfNo) {

                var oFilter2 = new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, PfNo);
                sap.ui.core.BusyIndicator.show(0);
                var mParameters = {};
                totaladdItems = {
                    results: []
                };
                var Model = new JSONModel(totaladdItems);
                this.getView().setModel(Model, "oAddModel");
                mParameters.filters = [oFilter2];
                mParameters.success = function (oData, response) {
                    sap.ui.core.BusyIndicator.hide();
                    if (oData.results.length === 0) {
                        this.getView().getModel("oAddModel").setProperty("/Editable", false);
                        this.getView().getModel("oAddModel").setProperty("/noEditable", false);

                    }
                    else {
                        for (var k = 0; k < oData.results.length; k++) {
                            totaladdItems.results.push({
                                "OtherType": formatter.fnAddItems(oData.results[k].OtherType),
                                "Editable": true
                            });
                        }
                        this.getView().getModel("oAddModel").setProperty("/Editable", true);
                        this.getView().getModel("oAddModel").setProperty("/noEditable", false);
                    }
                }.bind(this),
                    mParameters.error = function (error) {
                        sap.ui.core.BusyIndicator.hide();
                        sap.m.MessageToast.show(JSON.parse(error.responseText).error.message.value);
                    }
                this.oServiceModel.read("/OTHERTYPESet", mParameters);
            },
            onBeforeRenderingList: function () {

            },
            changeSection: function (oEvent) {

                var oTitle = oEvent.getParameters().section._sInternalTitle;

                if (oTitle == "Claim History") {
                    this.getView().byId("idBtnCreate").setVisible(false);
                    this.getView().byId("idBtnCancel").setVisible(false);
                } else {
                    this.getView().byId("idBtnCreate").setVisible(true);
                    this.getView().byId("idBtnCancel").setVisible(true);
                }

                var oTable = this.getView().byId("idClaimHistoryTable");
                oTable.setModel(this.oServiceModel);
                // var aFilter1 = [];
                if (sOthersPerrn !== "") {

                    var oFilter2 = new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOthersPerrn);
                } else {

                    var oFilter2 = new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, PfNo);
                }

                var mParameters = {};
                var total = {
                    results: []
                };
                mParameters.filters = [oFilter2];
                sap.ui.core.BusyIndicator.show(0);
                mParameters.success = function (oData, response) {
                    sap.ui.core.BusyIndicator.hide();
                    for (var k = 0; k < oData.results.length; k++) {
                        total.results.push({
                            "Reqidn": oData.results[k].Reqidn,
                            "Clraisedate": oData.results[k].Clraisedate,
                            "Clformy": oData.results[k].Clformy,
                            "Clamt": oData.results[k].Clamt,
                            "Snamt": oData.results[k].Snamt,
                            "Appdate": oData.results[k].Appdate,
                            "Rstxt": oData.results[k].Rstxt,
                            "Status": oData.results[k].Status,
                            "Cbstatus": oData.results[k].Cbstatus,
                        });
                    }
                    var Model = new JSONModel(total);
                    oTable.setModel(Model);
                    // Model.refresh();
                    var path = "/HEAD_UNIFORMSet(Pernr='" + PfNo + "',Otherpernr='" + sOthersPerrn + "')";
                    this.header.bindElement({
                        path: path,
                    })
                }.bind(this),
                    mParameters.error = function (error) {
                        sap.ui.core.BusyIndicator.hide();
                        sap.m.MessageToast.show(JSON.parse(error.responseText).error.message.value);
                    }
                this.oServiceModel.read("/HEAD_UNIFORMSet", mParameters);
            },
            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                // oGlobalModel = this.getView().getModel("oGlobalModel");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("UniformReimLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("UniformReimLocalMDL").setProperty("/exitFullScreen", true);
                // this.getOwnerComponent().getRouter().navTo("tourReq");
            },
            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("UniformReimLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("UniformReimLocalMDL").setProperty("/exitFullScreen", false);
            },
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },
            onPressSwitchUser: function () {
                if (!this._idOpenDialogSwitchuser) {
                    this._idOpenDialogSwitchuser = sap.ui.xmlfragment(
                        "zbreimbursement7in1.Fragment.SwitchUser", this);
                    this.getView().addDependent(this._idOpenDialogSwitchuser);
                }
                this._idOpenDialogSwitchuser.open();
            },
            onPressOKSwitchUser: function () {
                sOthersPerrn = sap.ui.getCore().byId("idOthersPerrn").getValue();
                if (sOthersPerrn.trim() !== "") {
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this._idOpenDialogSwitchuser.close();
                    this.resetPageData();
                    // subType = this.getView().byId("idIllnessTypeSelect").getSelectedKey();
                    sap.ui.getCore().byId("idOthersPerrn").setValue("");
                } else {
                    sap.m.MessageToast.show("Enter Employee Number")
                }
            },
            onPressCancelSwitchUser: function () {
                sap.ui.getCore().byId("idOthersPerrn").setValue("");
                this._idOpenDialogSwitchuser.close();
            },
            resetPageData: function () {
                oSelfButton = this.byId("idSelfSwitchUserBtn");
                if (sOthersPerrn !== "") {
                    var path = "/HEAD_UNIFORMSet(Pernr='" + PfNo + "',Otherpernr='" + sOthersPerrn + "')";
                    sap.ui.core.BusyIndicator.show(0);
                    this.oServiceModel.read("/HEAD_UNIFORMSet(Pernr='" + PfNo + "',Otherpernr='" + sOthersPerrn + "')", {
                        success: function (oData, response) {

                            sap.ui.core.BusyIndicator.hide();
                            noOfItems = [];
                            noOfItems.push({
                                "EliperSum": oData.EliperSum,
                                "EliperWin": oData.EliperWin,
                                "EliperSocks": oData.EliperSocks,
                                "EliperRain": oData.EliperRain,
                                "EliperShoe": oData.EliperShoe,
                                "NoofSockset": oData.NoofSockset,
                                "NoofWinset": oData.NoofWinset,
                                "NoofSumset": oData.NoofSumset,
                                "NoofShoeset": oData.NoofShoeset,
                                "NoofRainset": oData.NoofRainset,
                                "SumerStitchAmt": oData.SumerStitchAmt,
                                "WinterStitchAmt": oData.WinterStitchAmt,
                                "Eligibility": oData.Eligibility,
                                "Clformy": oData.Clformy,
                                "ZbranchText": oData.ZbranchText,
                                "Branch": oData.Branch
                            })
                            if (noOfItems[0].Eligibility === 'NO') {
                                oView.getModel("UniformReimLocalMDL").setProperty("/enable", false);
                                sap.m.MessageBox.error("Officer and Clerk cannot claim for self.");
                            } else if (noOfItems[0].Clformy === 'NO') {
                                oView.getModel("UniformReimLocalMDL").setProperty("/enable", false);
                                sap.m.MessageBox.error("You are not eligible to claim.");
                            }
                            else {
                                oView.getModel("UniformReimLocalMDL").setProperty("/enable", true);
                            }

                        }.bind(this),
                        error: function (error, response) {
                            sap.ui.core.BusyIndicator.hide();
                            sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                            oView.getModel("UniformReimLocalMDL").setProperty("/enable", false);
                        }.bind(this)

                    });
                    oPath = "/HEAD_UNIFORMSet(Pernr='" + PfNo + "',Otherpernr='" + sOthersPerrn + "')";
                    this.header.bindElement({
                        path: oPath,

                    });


                    // this.header.bindElement({
                    //     path: path,
                    //     events: {
                    //         dataReceived: function (oEvent) {
                    //             if (oEvent.getSource().getModel().mMessages[path] !== undefined) {
                    //                 sap.m.MessageBox.error(oEvent.getSource().getModel().mMessages[path][0].message);

                    //             }
                    //             if (oEvent.getParameter("error")) {
                    //             } 
                    //             else if(oEvent.getSource().oElementContext!==null) {                                
                    //                 noOfItems = [];
                    //                 noOfItems.push({
                    //                     "EliperSum": oEvent.getSource().oElementContext.getProperty("EliperSum"),
                    //                     "EliperWin": oEvent.getSource().oElementContext.getProperty("EliperWin"),
                    //                     "EliperSocks": oEvent.getSource().oElementContext.getProperty("EliperSocks"),
                    //                     "EliperRain": oEvent.getSource().oElementContext.getProperty("EliperRain"),
                    //                     "EliperShoe": oEvent.getSource().oElementContext.getProperty("EliperShoe"),
                    //                     "NoofSockset": oEvent.getSource().oElementContext.getProperty("NoofSockset"),
                    //                     "NoofWinset": oEvent.getSource().oElementContext.getProperty("NoofWinset"),
                    //                     "NoofSumset": oEvent.getSource().oElementContext.getProperty("NoofSumset"),
                    //                     "NoofShoeset": oEvent.getSource().oElementContext.getProperty("NoofShoeset"),
                    //                     "NoofRainset": oEvent.getSource().oElementContext.getProperty("NoofRainset"),
                    //                     "Eligibility": oEvent.getSource().oElementContext.getProperty("Eligibility"),
                    //                     "Clformy": oEvent.getSource().oElementContext.getProperty("Clformy"),
                    //                     "Branch":oEvent.getSource().oElementContext.getProperty("Branch"),
                    //                     "ZbranchText":oEvent.getSource().oElementContext.getProperty("ZbranchText")
                    //                 })
                    //                 if (noOfItems[0].Eligibility === 'NO') {
                    //                     oView.getModel("UniformReimLocalMDL").setProperty("/enable", false);
                    //                     sap.m.MessageBox.error("Officer and Clerk cannot claim for self.");
                    //                 }                                   
                    //                  else if (noOfItems[0].Clformy === 'NO') {
                    //                     oView.getModel("UniformReimLocalMDL").setProperty("/enable", false);
                    //                     sap.m.MessageBox.error("You are not eligible to claim.");
                    //                 }
                    //                 else {
                    //                     oView.getModel("UniformReimLocalMDL").setProperty("/enable", true);
                    //                 }

                    //             }
                    //         }
                    //     }
                    // });

                    this.fnBindTypeOfUnifComboBox(sOthersPerrn);
                    this.fnBindAddItemsComboBox(sOthersPerrn);

                }
                else {
                    sOthersPerrn = "";
                    sap.ui.core.BusyIndicator.show(0);
                    this.oServiceModel.read("/HEAD_UNIFORMSet(Pernr='" + PfNo + "',Otherpernr='" + sOthersPerrn + "')", {
                        success: function (oData, response) {

                            sap.ui.core.BusyIndicator.hide();
                            noOfItems = [];
                            noOfItems.push({
                                "EliperSum": oData.EliperSum,
                                "EliperWin": oData.EliperWin,
                                "EliperSocks": oData.EliperSocks,
                                "EliperRain": oData.EliperRain,
                                "EliperShoe": oData.EliperShoe,
                                "NoofSockset": oData.NoofSockset,
                                "NoofWinset": oData.NoofWinset,
                                "NoofSumset": oData.NoofSumset,
                                "NoofShoeset": oData.NoofShoeset,
                                "NoofRainset": oData.NoofRainset,
                                "SumerStitchAmt": oData.SumerStitchAmt,
                                "WinterStitchAmt": oData.WinterStitchAmt,
                                "Eligibility": oData.Eligibility,
                                "Clformy": oData.Clformy,
                                "ZbranchText": oData.ZbranchText,
                                "Branch": oData.Branch
                            })
                            if (noOfItems[0].Eligibility === 'NO') {
                                oView.getModel("UniformReimLocalMDL").setProperty("/enable", false);
                                sap.m.MessageBox.error("Officer and Clerk cannot claim for self.");
                            } else if (noOfItems[0].Clformy === 'NO') {
                                oView.getModel("UniformReimLocalMDL").setProperty("/enable", false);
                                sap.m.MessageBox.error("You are not eligible to claim.");
                            }
                            else {
                                oView.getModel("UniformReimLocalMDL").setProperty("/enable", true);
                            }

                        }.bind(this),
                        error: function (error, response) {
                            sap.ui.core.BusyIndicator.hide();
                            sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                            oView.getModel("UniformReimLocalMDL").setProperty("/enable", false);
                        }.bind(this)

                    });
                    oPath = "/HEAD_UNIFORMSet(Pernr='" + PfNo + "',Otherpernr='" + sOthersPerrn + "')";
                    this.header.bindElement({
                        path: oPath,

                    });


                    // this.header.bindElement({
                    //     path: path,
                    //     events: {
                    //         dataReceived: function (oEvent) {
                    //             if (oEvent.getSource().getModel().mMessages[path] !== undefined) {
                    //                 sap.m.MessageBox.error(oEvent.getSource().getModel().mMessages[path][0].message);

                    //             }
                    //             if (oEvent.getParameter("error")) {

                    //             }
                    //             else if(oEvent.getSource().oElementContext!==null) {

                    //                 noOfItems = [];
                    //                 noOfItems.push({
                    //                     "EliperSum": oEvent.getSource().oElementContext.getProperty("EliperSum"),
                    //                     "EliperWin": oEvent.getSource().oElementContext.getProperty("EliperWin"),
                    //                     "EliperSocks": oEvent.getSource().oElementContext.getProperty("EliperSocks"),
                    //                     "EliperRain": oEvent.getSource().oElementContext.getProperty("EliperRain"),
                    //                     "EliperShoe": oEvent.getSource().oElementContext.getProperty("EliperShoe"),
                    //                     "NoofSockset": oEvent.getSource().oElementContext.getProperty("NoofSockset"),
                    //                     "NoofWinset": oEvent.getSource().oElementContext.getProperty("NoofWinset"),
                    //                     "NoofSumset": oEvent.getSource().oElementContext.getProperty("NoofSumset"),
                    //                     "NoofShoeset": oEvent.getSource().oElementContext.getProperty("NoofShoeset"),
                    //                     "NoofRainset": oEvent.getSource().oElementContext.getProperty("NoofRainset"),
                    //                     "Eligibility": oEvent.getSource().oElementContext.getProperty("Eligibility"),
                    //                     "Clformy": oEvent.getSource().oElementContext.getProperty("Clformy"),
                    //                     "Branch":oEvent.getSource().oElementContext.getProperty("Branch"),
                    //                     "ZbranchText":oEvent.getSource().oElementContext.getProperty("ZbranchText")
                    //                 })
                    //                 if (noOfItems[0].Eligibility === 'NO') {

                    //                     oView.getModel("UniformReimLocalMDL").setProperty("/enable", false);
                    //                     sap.m.MessageBox.error("Officer and Clerk cannot claim for self.");
                    //                 } else if (noOfItems[0].Clformy === 'NO') {
                    //                     oView.getModel("UniformReimLocalMDL").setProperty("/enable", false);
                    //                     sap.m.MessageBox.error("You are not eligible to claim.");
                    //                 }
                    //                 else {
                    //                     oView.getModel("UniformReimLocalMDL").setProperty("/enable", true);
                    //                 }

                    //             }
                    //         }
                    //     }
                    // });
                    // this.fnBindTypeOfUnifComboBox(PfNo);
                    // this.fnBindAddItemsComboBox(PfNo);       

                }

            },
            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    sOthersPerrn = "";
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.resetPageData();
                } else {
                    sap.m.MessageToast.show("Already in self mode");
                }
            },

            onPressCreate: function (oEvent) {


                // if (this.getView().byId("UploadCollection").getItems().length === 0) {
                //     this.getView().byId("idBtnCreate").setEnabled(true);
                //     sap.m.MessageBox.error("Please attach attachment before submitting the request.");
                // }
                // else
                if (this.getView().byId("idCurrentDate").getValue() === "") {
                    this.getView().byId("idBtnCreate").setEnabled(true);
                    sap.m.MessageBox.error("Please enter value of Date of current bill.");
                }
                else {
                    var oRowContext = this.getView().getModel("oUniformModel").getData();
                    var oRowLength = oRowContext.length;
                    if (oRowLength !== 0) {
                        var oMonth = new Date().getMonth() + 1;
                        var results = [];
                        var requestbody = {};
                        var mParameters = {};
                        var ValidateFlag = false;
                        //    if (oRowLength > 0) {
                        for (var i = 0; i < oRowLength; i++) {
                            if (oRowContext[i].Typeofunif === "" && oRowContext[i].Adtionalitems === "") {
                                sap.m.MessageBox.error("Please select either uniform type or additional item to submit the request");
                                this.getView().byId("idBtnCreate").setEnabled(true);
                                ValidateFlag = true;
                                return;
                            }

                            // else if(oRowContext[i].BillAmount === ""){
                            //     sap.m.MessageBox.error("Please enter Bill Amount.");
                            //     this.getView().byId("idBtnCreate").setEnabled(true);
                            //     return;

                            // }

                            // else if (oRowContext[i].Typeofunif !== "" || oRowContext[i].Adtionalitems !== "") {
                            //    else if (oRowContext[i].BillNo !== "" && oRowContext[i].BillAmount !== "") {
                            else {
                                if (this.getView().getModel("oUnModel").getData().Editable !== false || this.getView().getModel("oAddModel").getData().Editable !== false) {
                                    this.getView().byId("idBtnCreate").setEnabled(false);
                                    requestbody.RequestId = this.oRequestId;
                                    requestbody.Mandt = "";
                                    requestbody.ClaimType = "";
                                    requestbody.PfNo = this.getView().byId("idPfNo").getText().split(": ")[1].replace(/^0+/, '');
                                    requestbody.Accountno = this.getView().byId("idAccNo").getText();
                                    requestbody.Name = this.getView().byId("idName").getText().split(": ")[1];
                                    requestbody.MediAccNo = "";
                                    requestbody.Cadre = this.getView().byId("idCadre").getText().split("(")[1].split(")")[0];
                                    requestbody.CadreTxt = this.getView().byId("idCadre").getText().split("(")[0];
                                    requestbody.MediZone = "";
                                    requestbody.Branch = noOfItems[0].Branch;
                                    requestbody.BranchTxt = noOfItems[0].ZbranchText;
                                    requestbody.PerClaimYr = "";
                                    requestbody.CurrYearBal = "";
                                    requestbody.MedEligblty = "";
                                    requestbody.UniPos = this.getView().byId("idPosition").getValue();
                                    requestbody.UniGen = this.getView().byId("idGender").getValue();
                                    requestbody.SumLcb = "";
                                    requestbody.WinLcb = "";
                                    requestbody.CurrBillDate = this.getView().byId("idCurrentDate").getValue();
                                    requestbody.UniPos = "";
                                    requestbody.UniGen = "";
                                    requestbody.Approver1 = "";
                                    requestbody.Approver2 = "";
                                    requestbody.ClaimAmnt = "";
                                    requestbody.SanctDate1 = "";
                                    requestbody.SanctDate2 = "";
                                    requestbody.SanctAmount = "";
                                    requestbody.AttStatus = "";
                                    requestbody.ClaimStatus = "";
                                    requestbody.ReqstMaker = "";
                                    requestbody.ReqstChecker1 = "";
                                    requestbody.ReqstBranch = "";
                                    requestbody.FromAccNo = "";
                                    // requestbody.Amount = this.getView().byId("idinput").getValue();
                                    requestbody.Amount = this.getView().byId("idclaiminput").getValue();
                                    requestbody.ToAccNo = "";
                                    requestbody.StmntNarr = "";
                                    requestbody.CbsStatus = "";
                                    requestbody.CbsRespCode = "";
                                    requestbody.CbsRespMsg = "";
                                    requestbody.JournalNo = "";
                                    requestbody.CbsAccNo = "";
                                    requestbody.ClaimDate = this.date;
                                    requestbody.Lastclaimsummer = this.getView().byId("idLastSummer").getValue();
                                    requestbody.Lastclaimwinter = this.getView().byId("idLastWinter").getValue();
                                    // requestbody.Datecurrbill = this.getView().byId("idCurrentDate").getValue();
                                    // requestbody.Eligibility=this.getView().byId("idEligibility").getValue();
                                    requestbody.ZzoneText = this.getView().byId("idZone").getText().split("(")[0];
                                    requestbody.Zzone = this.getView().byId("idZone").getText().split("(")[1].split(")")[0];
                                    results.push({
                                        "Mandt": "",
                                        "RequestId": this.oRequestId,
                                        "ClaimDate": this.date,
                                        "ClaimType": "",
                                        "PfNo": this.getView().byId("idPfNo").getText().split(": ")[1].replace(/^0+/, ''),
                                        "Name": this.getView().byId("idName").getText().split(": ")[1],
                                        "UBillNo": oRowContext[i].BillNo,
                                        // "UBillAmount": oRowContext[i].BillAmount,
                                        "UType": oRowContext[i].Typeofunif,
                                        "UNoOfUni": oRowContext[i].Noofunif,
                                        "UElgiPerUniform": oRowContext[i].Eligperuniform.toString(),
                                        "UFinalElgiAmnt": oRowContext[i].Eligibilityamt.toString(),
                                        "UAddItems": oRowContext[i].Adtionalitems,
                                        "UAddAmnt": oRowContext[i].Additemamt,
                                        "MSelf": "",
                                        "MDep": "",
                                        "MNameOfAilDis": "",
                                        "MConsulFee": "",
                                        "MClinicExamFee": "",
                                        "MMedicines": "",
                                        "TotalAmount": this.getView().byId("idclaiminput").getValue()
                                    });
                                    requestbody.HDRTOITMNAV = results;
                                    mParameters.success = function (oData, response) {
                                        this.onUpload();
                                        this.onPressCancel();
                                        busy.close();
                                        sap.ui.core.BusyIndicator.hide();
                                        sap.m.MessageBox.success("Request " + this.oRequestId + " has been Created .");
                                        this.oRequestId = "UN" + "" + new Date().getFullYear() + oMonth + new Date().getDate() + new Date().getHours() + new Date().getMinutes() + new Date().getSeconds() + PfNo;

                                    }.bind(this);
                                    mParameters.error = function (error) {
                                        busy.close();
                                        sap.ui.core.BusyIndicator.hide();
                                        sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                                        this.getView().byId("idBtnCreate").setEnabled(true);
                                    }.bind(this);

                                }

                            }
                            // else {
                            //     sap.m.MessageBox.error("You are not Eligible to submit the request");
                            // }



                        }

                        if (ValidateFlag == false) {
                            var busy = new sap.m.BusyDialog();
                            busy.open();
                            // sap.ui.core.BusyIndicator.show(0);
                            this.oServiceModel.create("/UNIF_HEADSet", requestbody, mParameters);
                        }
                        this.getView().byId("idBtnCreate").setEnabled(true);

                    }

                }

                // else{
                //     var oRowContext = this.getView().getModel("oUniformModel").getData();
                //     var oRowLength = oRowContext.length;;
                //     var results = [];
                //     var requestbody = {};
                //     var mParameters = {};

                //     if (this.getView().getModel("oUnModel").getData().Editable !== false || this.getView().getModel("oAddModel").getData().Editable !== false) {
                //         if (oRowLength !== 0) {
                //             for (var i = 0; i < oRowLength; i++) {
                //                 if(oRowContext[i].BillNo === ""){
                //                     sap.m.MessageBox.error("Please enter Bill Number.");
                //                     this.getView().byId("idBtnCreate").setEnabled(true);

                //                 }

                //                 else if(oRowContext[i].BillNo !== "" && oRowContext[i].BillAmount === "") {
                //                     var busy = new sap.m.BusyDialog();
                //                     busy.open();
                //                     sap.ui.core.BusyIndicator.show(0);
                //                     }

                //                 }

                //         }

                //     } else {
                //         sap.m.MessageBox.error("You are not Eligible to submit the request");
                //     }

                // }

            },
            _onMonthYearSelect: function () {

                // var date = 0+""+1+"-"+this.getView().byId("bomMonthYear1").getValue();
                // this.date = date.replace(/-/g,"");
                var oDate = this.getView().byId("bomMonthYear1").getValue().split("-");
                // var oDay = new Date().getDate();

                var oDate = new Date();
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({

                    pattern: "yyyy-MM-dd"

                });

                var reqDate = oDateTimeInstance.format(oDate);

                this.date = reqDate;
                this.getView().byId("UploadCollection").setVisible(true);
                this.getView().byId("idCreateRequest").setVisible(true);
                //    this.getView().byId("idAddrows").setVisible(true);
                //    this.getView().byId("idDelete").setVisible(true);
                this.getView().byId("idToolbar").setVisible(true);
                this.getView().byId("ipanel").setVisible(true);
            },
            // onCurrencychange: function (oEvent) {
            //     
            //     var arr = [];
            //     var regex = /^[0-9.]+$/;
            //     this.getView().byId("idflexbox").setVisible(true);
            //     if (oEvent !== undefined) {
            //         var oInput = oEvent.getSource();
            //         var oInputValue = oEvent.getSource().getValue();
            //         if (regex.test(oInputValue)) {
            //             this.selectedValues = this.getView().byId("idCreateRequest").getItems();
            //             for (var i = 0; i < this.selectedValues.length; i++) {
            //                 var selectedObject = this.selectedValues[i].getBindingContext("oUniformModel").getModel();
            //                 var obj = parseFloat(selectedObject.getData()[i].BillAmount);
            //                 if(obj ===""){
            //                     obj = 0;
            //                 }else{
            //                     obj = obj;
            //                 }
            //                 arr.push(obj);
            //             }
            //             this.sum(arr);
            //         }else{
            //             this.selectedValues = this.getView().byId("idCreateRequest").getItems();
            //             for (var i = 0; i < this.selectedValues.length; i++) {
            //                 var selectedObject = this.selectedValues[i].getBindingContext("oUniformModel").getModel();
            //                 var obj = parseFloat(selectedObject.getData()[i].BillAmount);
            //                 if(isNaN(obj) === true){
            //                     obj = 0;
            //                 }else{
            //                     obj = obj;
            //                 }
            //                 arr.push(obj);
            //             }
            //             this.sum(arr);
            //         }
            //     }
            // },
            sum: function (a) {
                if (a.length !== 0) {
                    var sum = a.reduce(function (a, b) { return a + b; });
                    this.getView().byId("idclaiminput").setValue(sum);
                    // this.getView().byId("idinput").setValue(sum);
                    this.fnChangeTotalAmount();
                } else {
                    this.getView().byId("idclaiminput").setValue("0");
                    // this.getView().byId("idinput").setValue("0");
                    this.getView().byId("idflexbox").setVisible(false);
                }
            },
            OnaddItem: function () {
                var Model = this.getView().getModel("oUniformModel").getData();
                Model.push({
                    "BillNo": "",
                    // "BillAmount": "",
                    "Typeofunif": "",
                    "Noofunif": "",
                    "Eligperuniform": "",
                    "Eligibilityamt": "",
                    "Adtionalitems": "",
                    "Additemamt": "",
                    "NoOfAddItem": "",
                    "TotalAmount": ""
                });
                this.getView().getModel("oUniformModel").setData(Model);
                this.getView().getModel("oAddModel").setProperty("/noEditable", false);


            },
            OndeleteItem: function () {
                var arr = [];
                var selActData = this.getView().byId("idCreateRequest").getSelectedItem().getBindingContext("oUniformModel").getPath().split("/")[1];
                var accModel = this.getView().getModel("oUniformModel");
                var accData = accModel.getData();
                accData.splice(selActData, 1);
                this.getView().getModel("oUniformModel").setData(accData);
                var selectedValues = this.getView().byId("idCreateRequest").getItems();
                for (var i = 0; i < selectedValues.length; i++) {
                    var selectedObject = selectedValues[i].getBindingContext("oUniformModel").getModel();
                    var obj = selectedObject.getData()[i].BillAmount;
                    arr.push(obj);
                }
                this.sum(arr);

            },

            onChange: function (oEvent) {

                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var oUploadCollection = oEvent.getSource();
                var oModel = this.oServiceModel;
                var array = [];
                array.push(oEvent.getParameters().files[0]);
                oModel.refreshSecurityToken();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: oModel.getSecurityToken()
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
                var obj = {
                    "FileContent": fileContent,
                    "FileID": Math.floor(Math.random() * 143143),
                };
                var jmodel = this.getView().getModel("AttachModel").getData();
                jmodel.push(obj);
            },
            onUploadComplete: function (oEvent) {

                var oView = this.getView();
                // var oBinding = oView.byId("UploadCollection").getBinding("items");
                // var aItems = oView.getModel("oCurremModel").getData().attachments;
                // var oItem = {};
                var sUploadedFile = oEvent.getParameter("files")[0].fileName;
                if (!sUploadedFile) {
                    var aUploadedFile = (oEvent.getParameters().getSource().getProperty("value")).split(/\" "/);
                    sUploadedFile = aUploadedFile[0];
                }
                oItem = {
                    "AttachID": jQuery.now().toString(),
                    "FileName": sUploadedFile
                };
                // aItems.unshift(oItem);
                // oBinding.getModel("oCurremModel").refresh();
            },
            onFileDeleted: function (oEvent) {

            },
            onBeforeUploadStarts: function (oEvent) {

                var data = this.getView().getModel("AttachModel").getData();
                for (var k = 0; k < data.length; k++) {
                    var oCustomerHeaderSlug = new UploadCollectionParameter({
                        name: "slug",
                        value: oEvent.getParameter("fileName")
                    });
                    oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
                }
            },
            onUpload: function () {

                // var attacharry = [];
                // var data = this.getView().getModel("AttachModel").getData();
                // var Uploaddata = this.getView().byId("UploadCollection").getItems();
                // for (var i = 0; i < data.length; i++) {
                //     var obj = data[i];
                //     obj.childarray = [];
                //     for (var j = 0; j < Uploaddata.length; j++) {
                //         var obj1 = Uploaddata[j];
                //         if (obj.FileName === obj1.getFileName()) {
                //             obj.childarray.push(obj1);
                //             attacharry.push(obj);
                //         }
                //     }
                // }
                // for (var i in attacharry) {
                //     this.slug = attacharry[i].pernr + "|" + attacharry[i].ReqId + "|" + attacharry[i].FileName + "|" + "UNIFORM";
                //     var e = {
                //         "x-csrf-token": this.oServiceModel.getSecurityToken(),
                //         slug: this.slug
                //     }
                //     jQuery.ajax({
                //         type: "POST",
                //         url: this.oServiceModel.sServiceUrl + "/UNIF_ATTACHMENTSet",
                //         headers: e,
                //         cache: false,
                //         contentType: false,
                //         processData: false,
                //         data: attacharry[i],
                //         async: true,
                //         success: function (oData, response) {

                //         },
                //         error: function (error, response) {

                //         }
                //     })
                // }
                var data = this.getView().getModel("AttachModel").getData();
                for (var k = 0; k < data.length; k++) {
                    var p = 0;
                    var i = this.getView().getModel();
                    var c = new sap.m.UploadCollectionParameter({
                        name: "x-csrf-token",
                        value: i.getSecurityToken()
                    });
                    this.token = c.getProperty("value");
                    this.slug = PfNo + "|" + this.oRequestId + "|" + data[k].FileContent.name + "|" + "UNIFORM";
                    var e = {
                        "x-csrf-token": this.token,
                        slug: this.slug
                    };
                    jQuery.ajax({
                        type: "POST",
                        url: this.oServiceModel.sServiceUrl + "/UNIF_ATTACHMENTSet",
                        headers: e,
                        cache: false,
                        contentType: false,
                        processData: false,
                        data: data[k].FileContent,
                        async: true,
                        success: function (e) {


                        },
                        error: function (e) {


                        }
                    })
                }

            },
            onPressCancel: function () {
                oUniformModel.setData([]);
                oUniformModel.setData([{
                    "BillNo": "",
                    // "BillAmount": "",
                    "Typeofunif": "",
                    "Noofunif": "",
                    "Eligperuniform": "",
                    "Eligibilityamt": "",
                    "Adtionalitems": "",
                    "Additemamt": "",
                    "NoOfAddItem": "",
                    "TotalAmount": ""

                }]);
                this.getView().byId("idclaiminput").setValue("");
                // this.getView().byId("idinput").setValue("");
                this.getView().byId("idflexbox").setVisible(false);
                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();
            }

        });
    });