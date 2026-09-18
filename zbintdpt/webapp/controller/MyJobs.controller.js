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
        return Controller.extend("zbintdpt.controller.MyJobs", {
            formatter: formatter,
            // onInit: function () {

            // this.getOwnerComponent().getRouter().getRoute("EmployeeJobAssignment").attachPatternMatched(this._onObjectMatched, this);
            // },

            // To show current selected view (when page is refreshed)
            onInit: function (oEvent) {
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (fnGetuser !== "DEFAULT_USER") {
                        this.pernr = fnGetuser.substring(2, 7);
                    }
                    else {
                        this.pernr = "37512";
                    }
                }
                else {
                    this.pernr = "37512";
                }

                // this.pernr =  oEvent.getParameter('arguments').PfNo;
                // this.pernr=13043;
                var LocalMDL = new sap.ui.model.json.JSONModel();
                LocalMDL.setData([]);
                this.getView().setModel(LocalMDL, "LocalMDL");

                var PLocalMDL = new sap.ui.model.json.JSONModel();
                PLocalMDL.setData([]);
                this.getView().setModel(PLocalMDL, "PLocalMDL");

                var PJobRoleLocalMDL = new sap.ui.model.json.JSONModel();
                PJobRoleLocalMDL.setData([]);
                this.getView().setModel(PJobRoleLocalMDL, "PJobRoleLocalMDL");



                this.Headerdata = [];

                this.getOwnerComponent().getModel().read("/HeaderSet(Pernr='" + this.pernr + "',Flag='J',OtherPernr='')", {
                    urlParameters: {
                        $expand: "JobItemSet",
                    },
                    success: function (oData, response) {
                        debugger;
                        this.Headerdata.push(oData);
                        this.totalDate = { results: [] };
                        // if(oData.JobItemSet.results.length >0){
                        //     for(var i=0;i<oData.JobItemSet.results.length;i++){
                        //         oData.JobItemSet.results[i].CREATEDDATE = formatter.dateFormat(oData.JobItemSet.results[i].CREATEDDATE);
                        //         oData.JobItemSet.results[i].ValidFrom =  formatter.dateFormat(oData.JobItemSet.results[i].ValidFrom);
                        //         oData.JobItemSet.results[i].ValidTo =  formatter.dateFormat(oData.JobItemSet.results[i].ValidTo); 
                        //     }
                        //   }


                        this.getView().getModel("LocalMDL").setData(oData.JobItemSet.results);
                        this.getView().getModel("PLocalMDL").setData(oData);
                    }.bind(this),
                    error: function (oError, response) {
                        var bCompact = !!this.getView()
                            .$()
                            .closest(".sapUiSizeCompact").length;
                        var sMessage = JSON.parse(oError.responseText).error
                            .message.value;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                    }.bind(this),
                });
            },
            onAfterRendering: function () {

            },
            onAddItem: function () {
                debugger;
                var Model = this.getView().getModel("LocalMDL").getData();
                Model.push({
                    "JOBROLE": "",
                    "CREATEDDATE": "",
                    "ValidFrom": "",
                    "ValidTo": "",
                    "JobStatus": "",
                    "Edit": true
                });
                this.getView().getModel("LocalMDL").setData(Model);

            },
            onValueHelpWithSuggestionsRequested: function (oEvent) {
                this.otablePath = oEvent.getSource().getBindingContext("LocalMDL").getPath();
                this.oValueHelpModel = this.getOwnerComponent().getModel("ValueHelpData");
                this._oValueHelpDialog = sap.ui.xmlfragment("EmpFrag",
                    "bom.hrms.zzjobrotation.Fragment.ValueHelpDialogFilterbarWithSuggestions",
                    this
                );
                this.getView().addDependent(this._oValueHelpDialog);
                this.EmpInput = oEvent.getSource();
                this._oValueHelpDialog.open();
                this._oValueHelpDialog.setModel(this.oValueHelpModel);

                //     var mParameters ={};

                // mParameters.success =function(oData,response){
                //     this.getView().getModel("PJobRoleLocalMDL").setData(oData);

                // }.bind(this),
                // mParameters.error = function(err){ 
                //     sap.m.MessageToast.show(JSON.parse(error.responseText).error.message.value);
                // }
                // this.getView().getModel().read("/ZCDS_B_TR_JOB_ROLE",mParameters);




            },
            onConfirm: function (oEvent) {
                debugger;
                this.oValue = oEvent.getSource().getBindingContext().getProperty("job_role");
                this.oSesitive = oEvent.getSource().getBindingContext().getProperty("sensitive")
                var oJobRole = oEvent.getSource().getBindingContext().getProperty("job_role");
                this.EmpInput.setValue(oJobRole);
                if (this.oSesitive === "Y") {
                    this.getView().getModel("LocalMDL").setProperty(this.otablePath + "/SENSITIVE", "Y");

                } else if (this.oSesitive === "N") {
                    this.getView().getModel("LocalMDL").setProperty(this.otablePath + "/SENSITIVE", "N");

                }
                this._oValueHelpDialog.destroy();
            },

            fnChangeJobRole: function (oEvent) {
                if (oEvent.getSource().getBindingContext("LocalMDL").JOBROLE === "") {
                    this.path = oEvent.getSource().getBindingContext("LocalMDL").getPath();
                    this.getView().getModel("LocalMDL").setProperty(this.path + "/JOBROLE", oEvent.getSource().getDateValue());
                }
            },

            fnCancel: function () {
                this._oValueHelpDialog.destroy();

            },
            onChangedate: function (oEvent) {
                debugger
                // this.path =  oEvent.getSource().getBindingContext("LocalMDL").getPath();
                // this.getView().getModel("LocalMDL").setProperty(this.path + "/ValidFrom", oEvent.getSource().getDateValue());

                var endDate = this.dateFormat(oEvent.getSource().getBindingContext("LocalMDL").getObject().ValidTo);
                var startDate = this.dateFormat(oEvent.getSource().getBindingContext("LocalMDL").getObject().ValidFrom);
                if ((Date.parse(endDate) < Date.parse(startDate))) {
                    sap.m.MessageBox.show("End date should be greater than Start date");
                }

                // else{
                //     if(oEvent.getSource().getBindingContext("LocalMDL").getObject().ValidTo !== "" && oEvent.getSource().getBindingContext("LocalMDL").getObject().ValidFrom!==""){
                //         var dateJobCombination = this.oValue+"-"+formatter.fndateFormat(startDate) +"-"+ formatter.fndateFormat(endDate);
                //         if(this.getView().getModel("LocalMDL").getData().length >0){
                //            for( var i=0;i<this.getView().getModel("PDateLocalMDL").getData().results.length;i++){
                //                if(this.getView().getModel("PDateLocalMDL").getData().results[i].JobRoleDate === dateJobCombination)
                //                {
                //                    return sap.m.MessageBox.show("You can not add existing roles.");
                //                }
                //            }

                //        }
                //        }
                // }





            },

            onSubmit: function (value) {
                debugger;
                var that = this;
                sap.ui.core.BusyIndicator.show();
                //   this.getView().byId("idSubmit").setEnabled(false); 
                this.Headerdata[0].JobItemSet.results = this.getView().getModel("LocalMDL").getData();

                if (this.Headerdata[0].JobItemSet.results.length > 0) {
                    for (var i = 0; i < this.Headerdata[0].JobItemSet.results.length; i++) {
                        this.Headerdata[0].JobItemSet.results[i].CREATEDDATE = new Date(new Date(this.dateFormat(this.Headerdata[0].JobItemSet.results[i].CREATEDDATE)).getTime() + 86400000);
                        this.Headerdata[0].JobItemSet.results[i].ValidFrom = new Date(new Date(this.dateFormat(this.Headerdata[0].JobItemSet.results[i].ValidFrom)).getTime() + 86400000);
                        this.Headerdata[0].JobItemSet.results[i].ValidTo = new Date(new Date(this.dateFormat(this.Headerdata[0].JobItemSet.results[i].ValidTo)).getTime() + 86400000);

                    }
                }


                var oModel = this.getView().getModel();
                oModel.setUseBatch(false);
                debugger;
                oModel.create("/HeaderSet", this.Headerdata[0], {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        // that.getView().byId("idBtnApprove").setEnabled(true);
                        sap.m.MessageBox.success(
                            "Request has been Created", {
                            title: "Information",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    // that.onNavBack();   
                                }
                            }
                        });
                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
                        // that.getView().byId("idBtnApprove").setEnabled(true);

                        var data = JSON.parse(error.responseText);
                        if (data) {
                            var Mssg = data.error.message.value;
                            sap.m.MessageToast.show(Mssg);
                        }
                    }.bind(this)

                });
            },

            onDeleteItem: function () {
                debugger;
                if (this.getView().byId("idJobRoleTable").getSelectedItem().getBindingContext("LocalMDL").getProperty("Edit") === false) {
                    sap.m.MessageBox.error("You can not delete existing Job assignments.")
                } else {
                    var selectedItem = this.getView().byId("idJobRoleTable").getSelectedItem().getBindingContext("LocalMDL").getPath().split("/")[1];
                    var oModel = this.getView().getModel("LocalMDL");
                    var oData = oModel.getData();
                    oData.splice(selectedItem, 1);
                    this.getView().getModel("LocalMDL").setData(oData);
                }

            },


            dateFormat: function (t) {
                debugger;
                var oFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "MM/dd/YYYY"
                });
                var e, r = oFormat.oFormatOptions.pattern,
                    a = t;
                switch (r || (r = "MM/dd/YYYY"),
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
                    case "DD-MM-YYYY":
                        e = /(\d{2})\-(\d{2})\-(\d{4})/;
                        a = t.replace(e, "$3-$2-$1");
                        break;
                    case "MM/DD/YYYY":
                        e = /(\d{2})\/(\d{2})\/(\d{4})/;
                        a = t.replace(e, "$3-$2-$1");
                        break;
                    case "YYYY/MM/DD":
                        e = /(\d{4})\/(\d{2})\/(\d{2})/;
                        a = t.replace(e, "$1-$2-$3");
                }
                return new Date(a);
            },

        });
    });
