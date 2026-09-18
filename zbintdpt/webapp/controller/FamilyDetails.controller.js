sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "zbintdpt/model/formatter",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, formatter) {
        "use strict";
        var MainLocalMDL;
        var that, aSearch;
        return Controller.extend("zbintdpt.controller.FamilyDetails", {
            formatter: formatter,
            onInit: function () {

                this.getOwnerComponent().getRouter().getRoute("FamilyDetails").attachPatternMatched(this._onObjectMatched, this);
            },

            // To show current selected view (when page is refreshed)
            _onObjectMatched: function (oEvent) {
                this.getView().setModel(this.getView().getModel("oGlobalModel"));

                this.pernr = oEvent.getParameter('arguments').PfNo;
                this.AppType = oEvent.getParameter('arguments').AppType;
                this.getView().byId("idJob3").removeAllTokens();
                this.getView().byId("idJob2").removeAllTokens();
                this.getView().byId("idJob1").removeAllTokens();
                that = this;

            },
            onAfterRendering: function () {

            },

            onValueHelpWithSuggestionsRequested: function (oEvent) {

                this.joboValueHelpModel = this.getOwnerComponent().getModel("familyService");
                this._oValueHelpDialog = sap.ui.xmlfragment("familyFrag",
                    "zbintdpt.Fragment.JobFamilyPreferences",
                    this
                );
                this.getView().addDependent(this._oValueHelpDialog);
                this.oValue = oEvent.getSource();
                this._oValueHelpDialog.open();
                this._oValueHelpDialog.setModel(this.joboValueHelpModel);
                this.oMultiInputjob1 = this.getView().byId("idJob1");

            },
            onConfirm: function (oEvent) {
                debugger;
                this.oMultiInputjob1.removeAllTokens();
                // this.PersArea = oEvent.getSource().getBindingContext().getProperty("PersArea");
                // this.PersAreaText = oEvent.getSource().getBindingContext().getProperty("PersAreaText");
                this.PersSubAreaText = oEvent.getSource().getBindingContext().getProperty("PersSubAreaText");
                this.PersSubArea = oEvent.getSource().getBindingContext().getProperty("PersSubArea");
                this.oMultiInputjob1.addToken(new sap.m.Token({
                    text: this.PersSubAreaText
                }));
                this._oValueHelpDialog.destroy();
            },
            fnTokenUpdate1: function () {
                debugger;
                this.oMultiInputjob1.setTokens([]);
                this.PersSubAreaText = "";
                this.PersSubArea = "";
            },
            onValueHelpWithSuggestionsRequestedJob2: function (oEvent) {

                this.joboValueHelpModel = this.getOwnerComponent().getModel("familyService");
                this._oValueHelpDialog2 = sap.ui.xmlfragment("familyFrag2",
                    "zbintdpt.Fragment.JobFamilyPreferences2",
                    this
                );
                this.getView().addDependent(this._oValueHelpDialog2);
                // this.oValue = oEvent.getSource();
                this._oValueHelpDialog2.open();
                this._oValueHelpDialog2.setModel(this.joboValueHelpModel);
                this.oMultiInputjob2 = this.getView().byId("idJob2");
            },
            onConfirmJob2: function (oEvent) {
                debugger;
                this.oMultiInputjob2.removeAllTokens();
                // this.PersArea2 = oEvent.getSource().getBindingContext().getProperty("PersArea");
                // this.PersAreaText2 = oEvent.getSource().getBindingContext().getProperty("PersAreaText");
                this.PersSubAreaText2 = oEvent.getSource().getBindingContext().getProperty("PersSubAreaText");
                this.PersSubArea2 = oEvent.getSource().getBindingContext().getProperty("PersSubArea");
                this.oMultiInputjob2.addToken(new sap.m.Token({
                    text: this.PersSubAreaText2
                }));
                this._oValueHelpDialog2.destroy();
            },
            fnTokenUpdate2: function () {
                debugger;
                this.oMultiInputjob2.setTokens([]);
                this.PersSubAreaText2 = "";
                this.PersSubArea2 = "";
            },
            onValueHelpWithSuggestionsRequestedJob3: function (oEvent) {

                this.joboValueHelpModel = this.getOwnerComponent().getModel("familyService");
                this._oValueHelpDialog3 = sap.ui.xmlfragment("familyFrag3",
                    "zbintdpt.Fragment.JobFamilyPreferences3",
                    this
                );
                this.getView().addDependent(this._oValueHelpDialog3);
                this.oMultiInputjob3 = this.getView().byId("idJob3");
                this._oValueHelpDialog3.open();
                this._oValueHelpDialog3.setModel(this.joboValueHelpModel);

            },
            onConfirmJob3: function (oEvent) {
                debugger;
                this.oMultiInputjob3.removeAllTokens();
                // this.PersArea3 = oEvent.getSource().getBindingContext().getProperty("PersArea");
                // this.PersAreaText3 = oEvent.getSource().getBindingContext().getProperty("PersAreaText");
                this.PersSubAreaText3 = oEvent.getSource().getBindingContext().getProperty("PersSubAreaText");
                this.PersSubArea3 = oEvent.getSource().getBindingContext().getProperty("PersSubArea");
                this.oMultiInputjob3.addToken(new sap.m.Token({
                    text: this.PersSubAreaText3
                }));
                this._oValueHelpDialog3.destroy();
            },


            fnTokenUpdate3: function () {
                debugger;
                this.oMultiInputjob3.setTokens([]);
                this.PersSubAreaText3 = "";
                this.PersSubArea3 = "";
            },
            fnCancel: function () {
                this._oValueHelpDialog.destroy();

            },
            fnCancelJob2: function () {
                this._oValueHelpDialog2.destroy();

            },
            fnCancelJob3: function () {
                this._oValueHelpDialog3.destroy();

            },


            onSubmit: function (value) {
                debugger;
                if (this.getView().byId("idJob2").getTokens().length === 0 && this.getView().byId("idJob1").getTokens().length === 0 && this.getView().byId("idJob3").getTokens().length === 0) {
                    sap.m.MessageBox.error("Kindly Fill Mandatory Fields.")
                }
                else {
                    var that = this;
                    var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "yyyyMMddHHmmss"
                    });
                    this.oRequestId = "JF" + oDateTimeInstance.format(new Date()) + this.pernr.replace(/^0+/, '');

                    sap.ui.core.BusyIndicator.show(true);
                    var mParameters = {};
                    var requestBody = {};
                    requestBody.RequestId = this.oRequestId;
                    requestBody.Pernr = this.pernr;
                    requestBody.RequestStatus = "P";
                    requestBody.ApproverComments = "";
                    requestBody.Name = this.getView().getModel("oGlobalModel").getProperty("/Name");
                    requestBody.AppType = this.AppType;
                    requestBody.AppHead = this.getView().getModel("oGlobalModel").getProperty("/JobFamAppHead");
                    requestBody.BranchCode = this.getView().getModel("oGlobalModel").getProperty("/Branch").split("(")[1].split(")")[0];
                    requestBody.BranchText = this.getView().getModel("oGlobalModel").getProperty("/Branch").split("(")[0];
                    requestBody.CadreCode = this.getView().getModel("oGlobalModel").getProperty("/Designation").split("(")[1].split(")")[0];
                    requestBody.CadreDesignation = this.getView().getModel("oGlobalModel").getProperty("/Designation").split("(")[0];
                    requestBody.ZoneCode = this.getView().getModel("oGlobalModel").getProperty("/Zone").split("(")[1].split(")")[0];
                    requestBody.ZoneText = this.getView().getModel("oGlobalModel").getProperty("/Zone").split("(")[0];
                    requestBody.Area1 = "";
                    requestBody.JobFamilyCode1 = this.PersSubArea;
                    requestBody.JobFamilyCode1Text = this.PersSubAreaText;
                    requestBody.Area3 = "";
                    requestBody.JobFamilyCode3 = this.PersSubArea3;
                    requestBody.JobFamilyCode3Text = this.PersSubAreaText3;
                    requestBody.Area2 = "";
                    requestBody.JobFamilyCode2 = this.PersSubArea2;
                    requestBody.JobFamilyCode2Text = this.PersSubAreaText2;
                    requestBody.Error = "";
                    requestBody.Area = "";
                    requestBody.SubArea = "";
                    requestBody.Btext = "";
                    requestBody.AppStartDate = this.getView().getModel("oGlobalModel").getProperty("/AppStartDate");


                    mParameters.success = function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        //    sap.m.MessageToast.show("Request " + this.oRequestId + " has been created");
                        //    this.onNavBack();
                        if (oData.Error !== "") {
                            // sap.m.MessageBox.error(oData.Error);
                            sap.m.MessageBox.error(
                                oData.Error, {
                                title: "Information",
                                actions: [sap.m.MessageBox.Action.OK],
                                onClose: function (oAction) {
                                    if (oAction === "OK") {
                                        that.onNavBack();

                                    }
                                }
                            });
                        } else {
                            sap.m.MessageBox.success(
                                "Request " + this.oRequestId + " has been created.", {
                                title: "Information",
                                actions: [sap.m.MessageBox.Action.OK],
                                onClose: function (oAction) {
                                    if (oAction === "OK") {
                                        that.onNavBack();
                                        // that.fnClear();  

                                    }
                                }
                            });

                        }

                    }.bind(this);
                    mParameters.error = function (error) {
                        sap.ui.core.BusyIndicator.hide();
                        //    sap.m.MessageToast.show(JSON.parse(error.responseText).error.message.value);
                        sap.m.MessageBox.error(
                            JSON.parse(error.responseText).error.message.value, {
                            title: "Information",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    that.onNavBack();
                                    that.fnClear();

                                }
                            }
                        });

                    }.bind(this);
                    this.getOwnerComponent().getModel("familyService").create("/HeaderSet", requestBody, mParameters);

                }

            },

            fnClear: function () {
                this.oMultiInputjob3.removeAllTokens();
                this.oMultiInputjob2.removeAllTokens();
                this.oMultiInputjob1.removeAllTokens();
            },


            dateFormat: function (t) {
                debugger;
                if (t !== "") {
                    var oFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "dd/MM/yyyy"
                    });
                    var e, r = oFormat.oFormatOptions.pattern,
                        a = t;
                    switch (r || (r = "dd/MM/yyyy"),
                    r = r.toUpperCase()) {
                        case "DD.MM.YYYY":
                            e = /(\d{2})\.(\d{2})\.(\d{4})/;
                            a = t.replace(e, "$3-$2-$1");
                            break;
                        case "MM.DD.YYYY":
                            e = /(\d{2})\.(\d{2})\.(\d{4})/;
                            a = t.replace(e, "$3-$1-$2");
                            break;
                        case "YYYY.MM.DD":
                            e = /(\d{4})\.(\d{2})\.(\d{2})/;
                            a = t.replace(e, "$1-$2-$3");
                            break;
                        case "DD/MM/YYYY":
                            e = /(\d{2})\/(\d{2})\/(\d{4})/;
                            a = t.replace(e, "$3-$2-$1");
                            break;
                        case "MM/DD/YYYY":
                            e = /(\d{2})\/(\d{2})\/(\d{4})/;
                            a = t.replace(e, "$3-$1-$2");
                            break;
                        case "YYYY/MM/DD":
                            e = /(\d{4})\/(\d{2})\/(\d{2})/;
                            a = t.replace(e, "$1-$2-$3");
                    }
                    return new Date(a);
                }

            },
            onNavBack: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Family");
            },
            onValueHelpFamilyPref1: function (oEvent) {
                this.oMultiInputjob1 = this.getView().byId("idJob1");
                this.theTokenInput = this.getView().byId(oEvent.getParameter("id"));
                // that.getView().byId("idBtnValidate").setVisible(true);
                // that.getView().byId("idBtnSubmit").setVisible(false);
                this.aKeys = ["CODE"];
                this.aDescr = ["TEXT"];
                var oValueHelpDialog = new sap.ui.comp.valuehelpdialog.ValueHelpDialog({
                    basicSearchText: "",
                    title: "Job Family Preferences 1",
                    supportMultiselect: false,
                    supportRanges: false,
                    supportRangesOnly: false,
                    key: this.aKeys[0],
                    descriptionKey: this.aDescr[0],
                    // stretch: sap.ui.Device.system.phone,
                    resizable: true,
                    draggable: true,
                    contentWidth: "200px",
                    ok: function (oControlEvent) {
                        this.PersSubAreaText = oControlEvent.getParameters("tokens").tokens[0].getProperty("text").split(" (")[0];
                        this.PersSubArea = oControlEvent.getParameters("tokens").tokens[0].getProperty("key");
                        that.theTokenInput.addToken(new sap.m.Token({
                            text: this.PersSubAreaText
                        }));


                        oValueHelpDialog.close();
                    }.bind(this),

                    cancel: function (oControlEvent) {
                        oValueHelpDialog.close();
                    },

                    afterClose: function () {
                        oValueHelpDialog.destroy();
                    }
                });
                var oColModel = new sap.ui.model.json.JSONModel();
                oColModel.setData({
                    cols: [{
                        label: "Zone",
                        template: "CODE"
                    }, {
                        label: "Description",
                        template: "TEXT"
                    }]
                });
                oValueHelpDialog.getTable().setModel(oColModel, "columns");

                var oBackEndModel = this.getOwnerComponent().getModel("familyService");

                sap.ui.core.BusyIndicator.show();

                oBackEndModel.callFunction(
                    "/ValueHelp", {
                    method: "GET",
                    urlParameters: {
                        AppType: this.AppType,
                        Jobcode1: '',
                        Jobcode2: '',
                        Search: ''


                    },
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var json_zone = new sap.ui.model.json.JSONModel(oData);
                        oValueHelpDialog.getTable().setModel(json_zone);
                        oValueHelpDialog.getTable().bindAggregation("rows", {
                            path: "/results",
                            template: oValueHelpDialog.getTable().getModel("columns")
                        });

                    }.bind(this),

                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
                    }.bind(this)

                });

                var oFilterBar = new sap.ui.comp.filterbar.FilterBar({
                    advancedMode: true,
                    filterBarExpanded: false,
                    showGoOnFB: false,
                    searchEnabled: true,
                    showFilterConfiguration: false,
                    useToolbar: true
                });
                if (oFilterBar.setBasicSearch) {
                    oFilterBar.setBasicSearch(new sap.m.SearchField({
                        showSearchButton: true,
                        placeholder: "Search",
                        search: function (event) {
                            aSearch = event.getSource().getValue();
                            var oBackEndModel = this.getOwnerComponent().getModel("familyService");
                            sap.ui.core.BusyIndicator.show();

                            oBackEndModel.callFunction(
                                "/ValueHelp", {
                                method: "GET",
                                urlParameters: {
                                    AppType: this.AppType,
                                    Jobcode1: '',
                                    Jobcode2: '',
                                    Search: aSearch

                                },

                                success: function (oData, response) {
                                    sap.ui.core.BusyIndicator.hide();
                                    var json_zone = new sap.ui.model.json.JSONModel(oData);
                                    oValueHelpDialog.getTable().setModel(json_zone);
                                    oValueHelpDialog.getTable().bindAggregation("rows", {
                                        path: "/results",
                                        template: oValueHelpDialog.getTable().getModel("columns")
                                    });

                                    // oValueHelpDialog.setTokens(this.getView().byId("idSelPernr").getTokens()); //setting of not token req. as user may not click confirm button
                                    // oValueHelpDialog.update(); //refresh the table with selected values post filter

                                }.bind(this),

                                error: function (oError) {
                                    sap.ui.core.BusyIndicator.hide();
                                }.bind(this)

                            });

                        }.bind(this)

                    }));
                }
                oValueHelpDialog.setFilterBar(oFilterBar);
                oValueHelpDialog.open();
                oValueHelpDialog.update();

            },
            onValueHelpFamilyPref2: function (oEvent) {
                this.oMultiInputjob2 = this.getView().byId("idJob2");
                this.theTokenInput = this.getView().byId(oEvent.getParameter("id"));
                this.aKeys = ["CODE"];
                this.aDescr = ["TEXT"];
                var oValueHelpDialog = new sap.ui.comp.valuehelpdialog.ValueHelpDialog({
                    basicSearchText: "",
                    title: "Select Job Family Preferences 2",
                    supportMultiselect: false,
                    supportRanges: false,
                    supportRangesOnly: false,
                    key: this.aKeys[0],
                    descriptionKey: this.aDescr[0],
                    // stretch: sap.ui.Device.system.phone,
                    resizable: true,
                    draggable: true,
                    contentWidth: "200px",
                    ok: function (oControlEvent) {
                        this.PersSubAreaText2 = oControlEvent.getParameters("tokens").tokens[0].getProperty("text").split(" (")[0];
                        this.PersSubArea2 = oControlEvent.getParameters("tokens").tokens[0].getProperty("key");
                        that.theTokenInput.addToken(new sap.m.Token({
                            text: this.PersSubAreaText2
                        }));

                        oValueHelpDialog.close();
                    }.bind(this),

                    cancel: function (oControlEvent) {
                        oValueHelpDialog.close();
                    },

                    afterClose: function () {
                        oValueHelpDialog.destroy();
                    }
                });
                var oColModel = new sap.ui.model.json.JSONModel();
                oColModel.setData({
                    cols: [{
                        label: "Zone",
                        template: "CODE"
                    }, {
                        label: "Description",
                        template: "TEXT"
                    }]
                });
                oValueHelpDialog.getTable().setModel(oColModel, "columns");

                var oBackEndModel = this.getOwnerComponent().getModel("familyService");

                sap.ui.core.BusyIndicator.show();

                oBackEndModel.callFunction(
                    "/ValueHelp", {
                    method: "GET",
                    urlParameters: {
                        AppType: this.AppType,
                        Jobcode1: this.PersSubArea,
                        Jobcode2: '',
                        Search: ''

                    },
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var json_zone = new sap.ui.model.json.JSONModel(oData);
                        oValueHelpDialog.getTable().setModel(json_zone);
                        oValueHelpDialog.getTable().bindAggregation("rows", {
                            path: "/results",
                            template: oValueHelpDialog.getTable().getModel("columns")
                        });

                    }.bind(this),

                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
                    }.bind(this)

                });

                var oFilterBar = new sap.ui.comp.filterbar.FilterBar({
                    advancedMode: true,
                    filterBarExpanded: false,
                    showGoOnFB: false,
                    searchEnabled: true,
                    showFilterConfiguration: false,
                    useToolbar: true
                });
                if (oFilterBar.setBasicSearch) {
                    oFilterBar.setBasicSearch(new sap.m.SearchField({
                        showSearchButton: true,
                        placeholder: "Search",
                        search: function (event) {
                            aSearch = event.getSource().getValue();
                            var oBackEndModel = this.getOwnerComponent().getModel("familyService");
                            sap.ui.core.BusyIndicator.show();

                            oBackEndModel.callFunction(
                                "/ValueHelp", {
                                method: "GET",
                                urlParameters: {
                                    AppType: this.AppType,
                                    Jobcode1: '',
                                    Jobcode2: '',
                                    Search: aSearch

                                },

                                success: function (oData, response) {
                                    sap.ui.core.BusyIndicator.hide();
                                    var json_zone = new sap.ui.model.json.JSONModel(oData);
                                    oValueHelpDialog.getTable().setModel(json_zone);
                                    oValueHelpDialog.getTable().bindAggregation("rows", {
                                        path: "/results",
                                        template: oValueHelpDialog.getTable().getModel("columns")
                                    });

                                }.bind(this),

                                error: function (oError) {
                                    sap.ui.core.BusyIndicator.hide();
                                }.bind(this)

                            });

                        }.bind(this)

                    }));
                }
                oValueHelpDialog.setFilterBar(oFilterBar);
                oValueHelpDialog.open();
                oValueHelpDialog.update();

            },
            onValueHelpFamilyPref3: function (oEvent) {
                this.oMultiInputjob3 = this.getView().byId("idJob3");
                this.theTokenInput = this.getView().byId(oEvent.getParameter("id"));
                // that.getView().byId("idBtnValidate").setVisible(true);
                // that.getView().byId("idBtnSubmit").setVisible(false);
                this.aKeys = ["CODE"];
                this.aDescr = ["TEXT"];
                var oValueHelpDialog = new sap.ui.comp.valuehelpdialog.ValueHelpDialog({
                    basicSearchText: "",
                    title: "Select Job Family Preferences 3",
                    supportMultiselect: false,
                    supportRanges: false,
                    supportRangesOnly: false,
                    key: this.aKeys[0],
                    descriptionKey: this.aDescr[0],
                    // stretch: sap.ui.Device.system.phone,
                    resizable: true,
                    draggable: true,
                    contentWidth: "200px",
                    ok: function (oControlEvent) {
                        this.PersSubAreaText3 = oControlEvent.getParameters("tokens").tokens[0].getProperty("text").split(" (")[0];
                        this.PersSubArea3 = oControlEvent.getParameters("tokens").tokens[0].getProperty("key");
                        that.theTokenInput.addToken(new sap.m.Token({
                            text: this.PersSubAreaText3
                        }));


                        oValueHelpDialog.close();
                    }.bind(this),

                    cancel: function (oControlEvent) {
                        oValueHelpDialog.close();
                    },

                    afterClose: function () {
                        oValueHelpDialog.destroy();
                    }
                });
                var oColModel = new sap.ui.model.json.JSONModel();
                oColModel.setData({
                    cols: [{
                        label: "Zone",
                        template: "CODE"
                    }, {
                        label: "Description",
                        template: "TEXT"
                    }]
                });
                oValueHelpDialog.getTable().setModel(oColModel, "columns");
                var oBackEndModel = this.getOwnerComponent().getModel("familyService");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.callFunction(
                    "/ValueHelp", {
                    method: "GET",
                    urlParameters: {
                        AppType: this.AppType,
                        Jobcode1: this.PersSubArea,
                        Jobcode2: this.PersSubArea2,
                        Search: ''

                    },
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var json_zone = new sap.ui.model.json.JSONModel(oData);
                        oValueHelpDialog.getTable().setModel(json_zone);
                        oValueHelpDialog.getTable().bindAggregation("rows", {
                            path: "/results",
                            template: oValueHelpDialog.getTable().getModel("columns")
                        });

                    }.bind(this),

                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
                    }.bind(this)

                });

                var oFilterBar = new sap.ui.comp.filterbar.FilterBar({
                    advancedMode: true,
                    filterBarExpanded: false,
                    showGoOnFB: false,
                    searchEnabled: true,
                    showFilterConfiguration: false,
                    useToolbar: true
                });
                if (oFilterBar.setBasicSearch) {
                    oFilterBar.setBasicSearch(new sap.m.SearchField({
                        showSearchButton: true,
                        placeholder: "Search",
                        search: function (event) {
                            aSearch = event.getSource().getValue();
                            var oBackEndModel = this.getOwnerComponent().getModel("familyService");
                            sap.ui.core.BusyIndicator.show();

                            oBackEndModel.callFunction(
                                "/ValueHelp", {
                                method: "GET",
                                urlParameters: {
                                    AppType: this.AppType,
                                    Jobcode1: '',
                                    Jobcode2: '',
                                    Search: aSearch

                                },

                                success: function (oData, response) {
                                    sap.ui.core.BusyIndicator.hide();
                                    var json_zone = new sap.ui.model.json.JSONModel(oData);
                                    oValueHelpDialog.getTable().setModel(json_zone);
                                    oValueHelpDialog.getTable().bindAggregation("rows", {
                                        path: "/results",
                                        template: oValueHelpDialog.getTable().getModel("columns")
                                    });

                                    // oValueHelpDialog.setTokens(this.getView().byId("idSelPernr").getTokens()); //setting of not token req. as user may not click confirm button
                                    // oValueHelpDialog.update(); //refresh the table with selected values post filter

                                }.bind(this),

                                error: function (oError) {
                                    sap.ui.core.BusyIndicator.hide();
                                }.bind(this)

                            });

                        }.bind(this)

                    }));
                }
                oValueHelpDialog.setFilterBar(oFilterBar);
                oValueHelpDialog.open();
                oValueHelpDialog.update();

            },

        });
    });


