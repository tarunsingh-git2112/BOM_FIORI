sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/Input",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/UploadCollectionParameter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "zwelfarerequest/model/formatter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageBox, Dialog, Label, Text, Input, Button, MobileLibrary, UploadCollectionParameter, Filter, FilterOperator, formatter) {
        "use strict";
        var that, DistressLocalMDL, excelContent = [], OtherPernr;
        return Controller.extend("zwelfarerequest.controller.Distress", {
            onInit: function () {
                // IOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idFooterToolbar");
                    if (oToolbar) {
                        oToolbar.removeAllContent();
                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button({
                                    text: "Submit",
                                    type: "Accept",
                                    visible: "{DistressLocalMDL>/Submit}",
                                    press: this.onSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Reject",
                                    visible: "{DistressLocalMDL>/Submit}",
                                    press: this.onCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                that = this;


                this.getOwnerComponent().getRouter().getRoute("distress").attachPatternMatched(this._onObjectMatched, this);
                var AttachmentModel = new JSONModel([]);
                this.getView().setModel(AttachmentModel, "AttachmentModel");

                //local model
                DistressLocalMDL = new JSONModel([]);
                this.getView().setModel(DistressLocalMDL, "DistressLocalMDL");
                DistressLocalMDL.setDefaultBindingMode("TwoWay");
            },
            _onObjectMatched: function () {

                this.getView().getModel("DistressLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("DistressLocalMDL").setProperty("/exitFullScreen", false);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },

            onValueHelpWithSuggestionsRequested: function (oEvent) {
                this.oValueHelpModel = this.getOwnerComponent().getModel(
                    "ValueHelpData"
                );
                this._oValueHelpDialog = sap.ui.xmlfragment(
                    "EmpFrag",
                    "zwelfarerequest.Fragment.ValueHelpDialogFilterbarWithSuggestions",
                    this
                );
                this.EmpInput = oEvent.getSource();
                this._oValueHelpDialog.open();
                this.CompanyCode = oEvent.getSource().getValue();
                sap.ui.core.Fragment.byId("EmpFrag", "idSrchPf").setValue(
                    this.CompanyCode
                );
                if (this.CompanyCode === "") {
                    this.CompanyCode = "*";
                }
                var uri =
                    "(p_pernr='" +
                    this.CompanyCode +
                    "',p_branch='" +
                    this.branch +
                    "',p_ZZONE='" +
                    this.zone +
                    "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: "/ZCDS_C_HR_PERNR_F4" + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,
                });
            },

            fnSelectCheckBox: function () {
                var oSelected = sap.ui.core.Fragment.byId(
                    "EmpFrag",
                    "idBranchchk"
                ).getSelected();
                if (oSelected === true) {
                    this.branch = "Y";
                } else {
                    this.branch = "N";
                }

                var uri =
                    "(p_pernr='" +
                    this.CompanyCode +
                    "',p_branch='" +
                    this.branch +
                    "',p_ZZONE='" +
                    this.zone +
                    "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: "/ZCDS_C_HR_PERNR_F4" + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,
                });
            },

            fnSelectCheckBoxzone: function () {
                var oSelected = sap.ui.core.Fragment.byId(
                    "EmpFrag",
                    "idZonechk"
                ).getSelected();
                if (oSelected === true) {
                    this.zone = "Y";
                } else {
                    this.zone = "N";
                }

                var uri =
                    "(p_pernr='" +
                    this.CompanyCode +
                    "',p_branch='" +
                    this.branch +
                    "',p_ZZONE='" +
                    this.zone +
                    "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: "/ZCDS_C_HR_PERNR_F4" + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,
                });
            },
            handleValueHelpSelected: function (oEvent) {
                var oSelectedItem = oEvent.getParameter("selectedItem");
                this.EmpInput.setValue(
                    oSelectedItem.getBindingContext().getObject().PERNR
                );
            },

            onConfirm: function (oEvent) {

                this.getView().byId("idPFNo")
                    .setValue(
                        oEvent.getSource().getBindingContext().getProperty("PERNR")
                    );
                this._oValueHelpDialog.destroy();
            },

            fnCancel: function () {
                this._oValueHelpDialog.destroy();
                this.CompanyCode = "*";
                this.branch = "N";
                this.zone = "N";
            },

            onChangePernr: function (oEvent) {
                var value = oEvent.getSource().getValue();
                if (isNaN(value)) {
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                    oEvent.getSource().setValueState("Error");
                    var sMessage = this.oResourceBundle.getText("validNumberError");
                    sap.m.MessageBox.error(
                        sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    });
                } else {
                    oEvent.getSource().setValueState("None");
                }
            },

            onPressApply: function () {

                var Pernr2 = this.getView().byId("idPFNo").getValue();
                var OtherPernr = "";
                if (this.Pernr === Pernr2) {
                    MessageBox.error("Self Request cannot be raised");
                    return;
                } else {

                    var DateModel = new sap.ui.model.json.JSONModel();
                    DateModel.setData([]);
                    this.getView().setModel(DateModel, "DateModel");

                    var date = new Date();
                    this.getView().byId("iddapplication").setMaxDate(date);

                    // var date = new Date();
                    // this.getView().byId("idexpired").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth(), date.getDate()));


                    var oBackEndModel = this.getOwnerComponent().getModel("DistressoData");
                    oBackEndModel.read("/HeaderSet(Reqid='',Pernr='" + Pernr2 + "',OtherPernr='" + OtherPernr + "')", {


                        // this.getView().getModel("DistressoData").read("/HeaderSet(Reqid='',Pernr='" + Pernr + "',OtherPernr='" + OtherPernr + "')", {
                        success: function (oData, response) {
                            this.getDependants(oData.Pernr);
                            this.getView().byId("idEnterPF").setVisible(false);
                            this.getView().byId("idApplication").setVisible(true);
                            this.getView().byId("history").setVisible(true);
                            this.getView().byId("idClaimHistoryTable").setVisible(true);
                            this.getView().byId("UploadCollection").setVisible(true);
                            this.getView().byId("idSubmit").setVisible(true);
                            this.getView().byId("idCancel").setVisible(true);
                            this.getView().getModel("DistressLocalMDL").setData(oData);
                            this.getView().byId("idName").setValue(oData.Name);
                            this.getView().byId("idcadre").setValue(oData.CadreText);
                            this.getView().byId("idbranch").setValue(oData.ZbranchText);
                            this.getView().byId("idzone").setValue(oData.ZzoneText);
                            this.getView().byId("idEmpstatus").setValue(oData.EmpStatus);
                            this.getView().byId("idamount").setValue(oData.EligibleAmount);
                            var oFilter = [];
                            var filter = new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, oData.Pernr);
                            oFilter.push(filter);
                            this.getView()
                                .getModel("DistressoData")
                                .read("/HeaderSet", {
                                    filters: oFilter,
                                    success: function (oData, response) {

                                        var oClaimHistoryModel = new sap.ui.model.json.JSONModel(
                                            oData.results
                                        );
                                        this.getView().setModel(oClaimHistoryModel, "oClaimHistoryModel");

                                    }.bind(this),
                                    error: function (oError, response) { },
                                });
                        }.bind(this),
                        error: function (oError, response) {
                            this.getView().byId("idApply").setEnabled(true);
                            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
                                .length;
                            var sMessage = JSON.parse(oError.responseText).error.message
                                .value;
                            sap.m.MessageBox.error(sMessage, {
                                styleClass: bCompact ? "sapUiSizeCompact" : "",
                            });
                        }.bind(this),
                    });
                }
            },
            getDependants: function (pernr) {
                var oFilter = [];
                var filter = new sap.ui.model.Filter(
                    "Pernr",
                    sap.ui.model.FilterOperator.EQ,
                    pernr
                );
                oFilter.push(filter);
                this.getView().getModel("DistressoData").read("/DependentSet", {
                    filters: oFilter,
                    success: function (oData) {
                        var oDropdownModel = new sap.ui.model.json.JSONModel(oData.results);
                        that.getView().setModel(oDropdownModel, "oDropdownModel");
                    },
                    error: function (oError) { },
                });


            },
            dateForSap: function (inDate) {

                var tdDt = new Date(inDate);

                var h = tdDt.getUTCHours();

                var min = tdDt.getUTCMinutes() + 1;

                var sec = tdDt.getUTCSeconds() + 1;



                var uDtYyyy = '';

                var year = '';

                var mth = '';

                var day = '';

                var month = '';

                var fDay = '';

                year = tdDt.getFullYear();

                mth = tdDt.getMonth();

                day = tdDt.getDate();



                if (mth < 10) {

                    month = (+(mth) + 1);

                    if (month < 10) {

                        month = "0" + month;

                    }

                } else

                    month = "" + (+(mth) + 1);

                if (day < 10)

                    fDay = '0' + day;

                else

                    fDay = "" + day;

                uDtYyyy = year + "-" + month + "-" + fDay;



                var outDate = uDtYyyy + "T" + h + ":" + min + ":" + sec;

                return outDate;

            },
            onChangeDependant: function (oEvent) {
                if (oEvent.getSource().getSelectedKey() === "99") {
                    this.getView().byId("idOther").setVisible(true);
                    this.getView().byId("idOtherFamily").setVisible(true);
                    this.getView().byId("relation").setVisible(false);
                    this.getView().byId("idrelation").setVisible(false);
                } else {
                    this.getView().byId("idOther").setVisible(false);
                    this.getView().byId("idOtherFamily").setVisible(false);
                    this.getView().byId("relation").setVisible(true);
                    this.getView().byId("idrelation").setVisible(true);
                }

            },
            onAfterRendering: function () {

                this.custattacharray = [];
                this.oResourceBundle = this.getOwnerComponent()
                    .getModel("i18n")
                    .getResourceBundle();

                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    this.Pernr = fnGetuser.substring(2, 7);
                } else {
                    // this.Pernr = "10331";
                }
                // //  this.Pernr = "32990";
                // this.Pernr = "25646";

                this.branch = "N";
                this.zone = "N";

                this.getView().byId("idApplication").setVisible(false);
                this.getView().byId("history").setVisible(false);
                this.getView().byId("idClaimHistoryTable").setVisible(false);
                this.getView().byId("UploadCollection").setVisible(false);
                this.getView().byId("idApplication").setVisible(false);
                this.getView().byId("idSubmit").setVisible(false);
                this.getView().byId("idCancel").setVisible(false);
                this.getView().getModel("DistressLocalMDL").setProperty("/Submit", false);

                var AttachmentModel = new sap.ui.model.json.JSONModel([]);

                var AttachModel = new sap.ui.model.json.JSONModel({
                    DocumentTypes: [
                        {
                            DocumentType: "Application",
                            EnableDelete: false,
                        },

                        {
                            DocumentType: "Document for proof of Death",
                            EnableDelete: false,
                        },
                        {
                            DocumentType: "Dependent ID proof",
                            EnableDelete: false,
                        },
                    ],
                });
                this.getView().setModel(AttachModel, "AttachModel");


            },




            onSubmit: function () {
                if (this.validateData()) {
                    if (this.validateAttachments()) {
                        this.Type = "S";
                        this.onCreateRequest();
                    }
                }
            },

            onTabChange: function (oEvent) {
                // var SelText = oEvent.getParameters().section.getText();
                if (oEvent.getSource().getSelectedKey() === "History") {
                    // this.getView().byId("idSubmit").setVisible(false);
                    // this.getView().byId("idCancel").setVisible(false);
                    this.getView().getModel("DistressLocalMDL").setProperty("/Submit", false);
                }

                else if (oEvent.getSource().getSelectedKey() === "Request") {
                    if (this.getView().byId("idEnterPF").getVisible() === true) {
                        // this.getView().byId("idSubmit").setVisible(false);
                        // this.getView().byId("idCancel").setVisible(false);
                        this.getView().getModel("DistressLocalMDL").setProperty("/Submit", false);
                    } else {
                        // this.getView().byId("idSubmit").setVisible(true);
                        // this.getView().byId("idCancel").setVisible(true);
                        this.getView().getModel("DistressLocalMDL").setProperty("/Submit", true);
                    }
                }

            },


            validateData: function () {
                var flag = false;

                ["iddapplication", "idexpired", "iddependent", "idbankaccount"].every(function (item) {

                    if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == "") {

                        that.getView().byId(item).setValueState("Error");

                        var sMessage = that.oResourceBundle.getText("Enter all the Mandatory Fields");

                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;

                        sap.m.MessageBox.error(

                            sMessage, {

                            styleClass: bCompact ? "sapUiSizeCompact" : ""

                        });

                        flag = true;

                        return false;
                    } else {
                        return true;
                    }
                })
                if (!flag) {
                    return true;
                }
            },

            onchangename: function (oEvent) {
                var regex = /^[ A-Za-z]+$/;
                var span = oEvent.getSource().getValue();
                if (span) {
                    if (regex.test(span)) {
                        oEvent.getSource().setValue(span);
                        oEvent.getSource().setValueState("None");
                    } else {
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                        oEvent.getSource().setValueState("Error");
                        var sMessage = this.oResourceBundle.getText("Enter a valid Text");
                        sap.m.MessageBox.error(
                            sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        });

                    }
                }

            },

            onChangedate: function (oEvent) {
                if (oEvent.getSource().getValue()) {
                    oEvent.getSource().setValueState("None");

                }

                var expired = this.getView().byId("iddapplication").getDateValue();
                // this.getView().byId("idexpired").setMaxDate(new Date(expired));
                // var date = new Date();
                // this.byId("idexpired").setInitialFocusedDateValue(new Date());

                this.getView().byId("idexpired").setMaxDate(new Date(expired.getFullYear(), expired.getMonth(), expired.getDate()));
                this.byId("idexpired").setInitialFocusedDateValue(new Date(expired.getFullYear(), expired.getMonth(), expired.getDate()));
            },

            onchangenumber: function (oEvent) {
                var value = oEvent.getSource().getValue();
                if (value) {
                    if (isNaN(value)) {
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                        oEvent.getSource().setValueState("Error");
                        var sMessage = this.oResourceBundle.getText("Please Enter a valid Bank Account Number");
                        sap.m.MessageBox.error(
                            sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        });
                    } else {
                        oEvent.getSource().setValueState("None");
                    }
                }
            },

            validateAttachments: function () {
                var data = this.getView().getModel("AttachModel").getData();
                var flag = false;
                for (var i in data.DocumentTypes) {
                    if (i < (data.DocumentTypes.length)) {
                        if (!data.DocumentTypes[i].FileName) {
                            flag = true;
                            var sMessage =
                                "Please attach the " +
                                data.DocumentTypes[i].DocumentType;
                            var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                .length;
                            sap.m.MessageBox.error(sMessage, {
                                styleClass: bCompact ? "sapUiSizeCompact" : "",
                            });
                            break;
                        }
                    }

                }
                if (flag === false) {
                    return true;
                }
            },

            onCancel: function () {
                this.refreshData();
            },
            refreshData: function () {

                if (this.getView().getModel("DistressLocalMDL")) {
                    this.getView().getModel("DistressLocalMDL").setData();
                }


                this.getView().byId("iddapplication").setValue("");

                this.getView().byId("idPFNo").setValue("");
                this.getView().byId("UploadCollection").setVisible(false);
                this.getView().byId("idEnterPF").setVisible(true);
                this.getView().byId("idApplication").setVisible(false);
                // this.getView().byId("history").setVisible(false);
                // this.getView().byId("idClaimHistoryTable").setVisible(false);
                this.getView().byId("idSubmit").setVisible(false);
                this.getView().getModel("DistressLocalMDL").setProperty("/Submit", false);
                this.getView().byId("idApply").setEnabled(true);

                this.getView().byId("idexpired").setValue("");
                this.getView().byId("iddependent").setValue("");
                this.getView().byId("idOtherFamily").setValue("");
                this.getView().byId("idbankaccount").setValue("");
                this.getView().byId("idRemarks").setValue("");


                this.getView().getModel("AttachmentModel").setData([]);

                var attachData = this.getView().getModel("AttachModel").getData();

                for (var i in attachData.DocumentTypes) {

                    attachData.DocumentTypes[i].FileName = "";

                    attachData.DocumentTypes[i].EnableDelete = false;

                    attachData.DocumentTypes[i].EnableAttach = true;

                }

                this.getView().getModel("AttachModel").setData(attachData);

            },



            onCreateRequest: function () {

                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance(
                    {
                        pattern: "yyyyMMddHHmmss",
                    }
                );
                var Pernr = this.getView().byId("idPFNo").getValue();

                if (!this.Reqid) {
                    this.Reqid = "DW" + oDateTimeInstance.format(new Date()) + Pernr;
                }
                var SubModel = this.getView().getModel("DistressLocalMDL");
                var jModel = new sap.ui.model.json.JSONModel();
                var sData = SubModel.getJSON();

                jModel.oData.Reqid = this.Reqid;
                jModel.oData.OtherPernr = this.Pernr;
                jModel.oData.Pernr = Pernr;
                jModel.oData.Name = this.getView()
                    .byId("idName")
                    .getValue();
                jModel.oData.CadreText = this.getView()
                    .byId("idcadre")
                    .getValue();
                jModel.oData.ZbranchText = this.getView()
                    .byId("idbranch")
                    .getValue();
                jModel.oData.ZzoneText = this.getView()
                    .byId("idzone")
                    .getValue();
                jModel.oData.EmpStatus = this.getView()
                    .byId("idEmpstatus")
                    .getValue();
                jModel.oData.EligibleAmount = this.getView()
                    .byId("idamount")
                    .getValue();
                jModel.oData.DependentAccno = this.getView()
                    .byId("idbankaccount")
                    .getValue();
                // jModel.oData.DependentAccno = parseInt(this.getView()
                //     .byId("idbankaccount")
                //     .getValue());
                jModel.oData.Dependent = this.getView()
                    .byId("iddependent")
                    .getValue();
                jModel.oData.Relationship = this.getView()
                    .byId("idrelation")
                    .getValue();
                jModel.oData.OtherDependent = this.getView()
                    .byId("idOtherFamily")
                    .getValue();
                jModel.oData.Remark = this.getView()
                    .byId("idRemarks")
                    .getValue();


                //Attachments
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";
                //Remove deleted Attachments
                var UI_items = oUploadCollection.getItems();
                //final attachment list - to be pushed with payload
                var oModel = this.getView().getModel("AttachmentModel");
                var oModelData = oModel.getData();
                var aFinalAttachArray = [];
                for (var k in oModelData) {
                    var oDatTime1 = new Date();
                    var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "dd.MM.yyyy",
                    });
                    var oFormatTime = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "HH:mm:ss",
                    });
                    var oDate = oFormatDate.format(oDatTime1);
                    var oTime = oFormatTime.format(oDatTime1);
                    var aAttachObj = {
                        Pernr: Pernr,
                        RequestId: this.Reqid,
                        FileName: oModelData[k].Fname,
                        Value: oModelData[k].Fdata,
                        MimeType: oModelData[k].MimeType,
                    };
                    aFinalAttachArray.push(aAttachObj);
                }

                jModel.oData.Attachment = aFinalAttachArray;

                // jModel.oData.Pernr = this.Pernr;

                jModel.oData.DateofExpiry = this.dateForSap(this.getView().byId("idexpired").getDateValue());
                jModel.oData.DateofApp = this.dateForSap(this.getView().byId("iddapplication").getDateValue());


                var busy = new sap.m.BusyDialog();
                busy.open();
                this.getView().getModel("DistressoData").setUseBatch(false);

                //   if (sap.ushell) {
                //    var fnGetuser = sap.ushell.Container.getService("UserInfo")
                //          .getUser()
                //        .getId();
                //        jModel.oData.OtherPernr = fnGetuser.substring(2, 7);
                //  } else {
                //     // this.Pernr = "10331";
                //    }
                this.getView()
                    .getModel("DistressoData")
                    .create("/HeaderSet", jModel.oData, {
                        success: function (oData, response) {

                            busy.close();
                            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
                                .length;
                            if (this.Type === "S") {
                                sap.m.MessageBox.success(
                                    "Request " +
                                    this.Reqid +
                                    " has been successfully submitted",
                                    {
                                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                                    }
                                );
                                var oFilter = [];
                                var Pernr = this.getView().getModel("DistressLocalMDL").getProperty("/Pernr");
                                var filter = new sap.ui.model.Filter(
                                    "Pernr",
                                    sap.ui.model.FilterOperator.EQ,
                                    Pernr
                                );
                                oFilter.push(filter);
                                this.getView()
                                    .getModel("DistressoData")
                                    .read("/HeaderSet", {
                                        filters: oFilter,
                                        success: function (oData, response) {
                                            this.getView().getModel("DistressLocalMDL").setProperty("/SubmitVisible", false);
                                            var oClaimHistoryModel = new sap.ui.model.json.JSONModel(
                                                oData.results
                                            );
                                            this.getView().setModel(
                                                oClaimHistoryModel,
                                                "oClaimHistoryModel"
                                            );
                                        }.bind(this),
                                        error: function (oError, response) { },
                                    });
                                this.refreshData();
                                this.getView().byId("idSubmit").setVisible(false);
                                this.getView().byId("idCancel").setVisible(false);
                                this.getView().getModel("DistressLocalMDL").setProperty("/Submit", false);
                                this.getView().byId("idApply").setEnabled(true);

                            } else if (this.Type === "D") {
                                sap.m.MessageBox.success(
                                    "The information you have entered has been saved successfully",
                                    {
                                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                                    }
                                );
                            }
                        }.bind(this),
                        error: function (oError, response) {
                            busy.close();
                            if (
                                JSON.parse(oError.responseText).error.innererror.errordetails
                                    .length > 0
                            ) {
                                sMsg = JSON.parse(oError.responseText).error.innererror
                                    .errordetails[0].message;
                            } else {
                                var sMsg = $(oError.responseText)
                                    .find("message")
                                    .first()
                                    .text();
                            }
                            sap.m.MessageBox.error(sMsg);
                        }.bind(this),
                    });


            },

            onChangePfno: function (oEvent) {
                var Pernr = oEvent.getSource().getValue();
                if (!isNaN(Pernr)) {
                    this.getView().byId("idPFNo").setValueState("None");
                    this.getView()
                        .getModel("DistressoData")
                        .read("/HeaderSet(Reqid='',Pernr='" + Pernr + "',OtherPernr='" + OtherPernr + ")", {
                            urlParameters: {
                                $expand: "AttachmentSet",
                            },
                            success: function (oData, response) {

                                this.getView().getModel("DistressLocalMDL").setData(oData);

                                this.getView()
                                    .byId("idName")
                                    .setValue(oData.Name);
                                this.getView()
                                    .byId("idcadre")
                                    .setValue(oData.CadreText);
                                this.getView()
                                    .byId("idbranch")
                                    .setValue(oData.ZbranchText);
                                this.getView()
                                    .byId("idzone")
                                    .setValue(oData.ZzoneText);

                                this.getView()
                                    .byId("idEmpstatus")
                                    .setValue(oData.EmpStatus);
                                this.getView()
                                    .byId("idamount")
                                    .setValue(oData.EligibleAmount);

                                this.getView().getModel(
                                    "AttachmentModel",
                                    oData.Attachment.results
                                );
                            }.bind(this),
                            error: function (oError, response) {
                                var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                var sMessage = JSON.parse(oError.responseText).error.message
                                    .value;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                            }.bind(this),
                        });
                } else {
                    var sMessage = this.oResourceBundle.getText("ValidPernrError");
                    sap.m.MessageBox.error(sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                    this.getView().byId("idPFNo").setValueState("Error");
                }
            },


            onFileDeleted: function (oEvent) {
                this.deleteItemById(oEvent.getParameter("documentId"));
            },

            onStartUpload: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                if (cFiles > 0) {
                    oUploadCollection.upload();
                }
            },

            onBeforeUploadStarts: function (oEvent) {
                var oSlug = new UploadCollectionParameter({
                    name: "slug",
                    value: oEvent.getParameter("fileName")
                });
                oEvent.getParameters().addHeaderParameter(oSlug);
            },

            onUploadComplete: function (oEvent) {
                var FileName = oEvent.getParameter("files")[0].fileName;
                var oUploadCollection = this.getView().byId("UploadCollection");
                for (var i = 0; i < oUploadCollection.getItems().length; i++) {
                    if (oUploadCollection.getItems()[i].getFileName() === sUploadedFileName) {
                        oUploadCollection.removeItem(oUploadCollection.getItems()[i]);
                        break;
                    }
                }
            },

            onSelectChange: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.setShowSeparators(oEvent.getParameters().selectedItem.getProperty("key"));
            },

            onPressAttach: function (oEvent) {

                this.doctype = oEvent
                    .getSource()
                    .getBindingContext("AttachModel")
                    .getObject().DocumentType;
                this.path = oEvent
                    .getSource()
                    .getBindingContext("AttachModel")
                    .getPath();
                var Atachflag = this.getView()
                    .getModel("AttachModel")
                    .getProperty(this.path).Attachment;
                if (Atachflag === "true") {
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                        .length;
                    sap.m.MessageBox.error("Allow only one Attachment", {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                    return;
                }

                if (!this._AttacmentDialog) {
                    this._AttacmentDialog = sap.ui.xmlfragment(
                        "Attach",
                        "zwelfarerequest.Fragment.CustomAttachments",
                        this
                    );
                    this.getView().addDependent(this._AttacmentDialog);
                }
                this._AttacmentDialog.open();
            },

            handleCloseAttachments: function () {
                var oUploadCollection = sap.ui.core.Fragment.byId(
                    "Attach",
                    "UploadCollection"
                );
                oUploadCollection.setValue("");
                this._AttacmentDialog.close();
            },
            onDeleteFile: function (oEvent) {
                var path = oEvent.getSource().getBindingContext("AttachModel").getPath();
                var selActData = path.split("/")[1];
                var accModel = this.getView().getModel("AttachmentModel");
                var accData = accModel.getData();
                for (var i in accData) {
                    var name = this.getView().getModel("AttachModel").getProperty(path + "/FileName");
                    if (accData[i].Fname === name) {
                        accData.splice(i, 1);
                    }
                }
                this.getView().getModel("AttachModel").setProperty(path + "/FileName", "");
                this.getView().getModel("AttachModel").setProperty(path + "/EnableDelete", false);
                this.getView().getModel("AttachModel").setProperty(path + "/EnableAttach", true);

            },
            onChangeFile: function (oEvent) {
                var oUploadCollection = oEvent.getSource();
                excelContent = [];
                that = this;
                if (
                    window.File &&
                    window.FileReader &&
                    window.FileList &&
                    window.Blob
                ) {
                    this.handleFileSelect(oEvent);
                } else {
                }

            },
            onAttachmentPress: function (oEvent) {
                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel",
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                //files with same name - not allowed
                var fileContent =
                    oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var uploadedFileNam = fileContent.name;
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (uploadedFileNam == UI_items[a].getFileName()) {
                        var msg =
                            "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                        MessageBox.success(msg, {
                            title: "Information",
                        });
                        oEvent.getSource().removeItem(a);
                        return;
                    }
                }

                excelContent = [];
                that = this;
                if (
                    window.File &&
                    window.FileReader &&
                    window.FileList &&
                    window.Blob
                ) {
                    this.handleFileSelect(oEvent);
                } else {
                }
            },
            handleFileSelect: function (evt) {
                var ftype1;
                var filedata = [];
                var j = 0;
                var files = evt.getParameters().files;
                for (var i = 0; i < files.length; i++) {
                    var file = files[i];
                    var reader = new FileReader();
                    var Linum = j;
                    var fname = file.name;
                    var ftype = file.type;
                    if (ftype === "image/jpeg") {
                        ftype1 = ".JPG";
                    } else if (
                        ftype ===
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    ) {
                        ftype1 = ".xlsx";
                    } else if (ftype === "application/kswps") {
                        ftype1 = ".PDF";
                    } else {
                        ftype1 = ftype;
                    }
                    reader.onload = function (readerEvt) {
                        var binaryString;
                        if (!readerEvt) {
                            binaryString = reader.content;
                        } else {
                            binaryString = readerEvt.target.result;
                        }
                        var base64 = btoa(binaryString);
                        var xfdata = {
                            Linum: Linum.toString(),
                            Fname: fname.toString(),
                            Ftype: ftype1.toString(),
                            Fdata: base64,
                            MimeType: ftype,
                            DocType: that.DocType
                        };
                        filedata.push(xfdata);
                        excelContent.push(filedata);
                        // aUploadedAtttachArray.push(xfdata);
                        var oModel = that.getView().getModel("AttachmentModel");
                        var oModelData = oModel.getData();
                        oModelData.push(xfdata);
                    };
                    if (FileReader.prototype.readAsBinaryString === undefined) {
                        FileReader.prototype.readAsBinaryString = function (fileData) {
                            var binary = "";
                            var pt = this;
                            var reader = new FileReader();
                            reader.onload = function (readerEvt) {
                                var bytes = new Uint8Array(reader.result);
                                var length = bytes.byteLength;
                                for (var i = 0; i < length; i++) {
                                    binary += String.fromCharCode(bytes[i]);
                                }
                                pt.content = binary;
                                $(pt).trigger("onload");
                            };
                            reader.readAsArrayBuffer(fileData);
                            excelContent.push(filedata);
                        };
                    }
                    reader.readAsBinaryString(file);
                    j = j + 1;
                }
            },

            handleSaveAttachments: function (oEvent) {
                this.custattacharray.push({
                    path: this.path,
                });
                var oUploadCollection = sap.ui.core.Fragment.byId(
                    "Attach",
                    "UploadCollection"
                );
                var Data = oUploadCollection.FUEl.files[0];

                var oDataModel = this.getView().getModel();
                if (this.doctype === "Photograph of the Pensioner") {
                    if (Data.type.substring(0, 5) !== "image") {
                        var sMessage = "Please select a valid image";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        return;
                    }

                    var oUploadCollection = sap.ui.core.Fragment.byId(
                        "Attach",
                        "UploadCollection"
                    );
                    var Data = oUploadCollection.FUEl.files[0];
                    var path = URL.createObjectURL(Data);
                    this.image.setSrc(path);
                }


                var attachments = [];
                attachments.push(Data);

                var Pernr = this.getView().getModel("DistressLocalMDL").getProperty("/Pernr");
                oUploadCollection.setValue("");
                this._AttacmentDialog.close();

                this.getView()
                    .getModel("AttachModel")
                    .setProperty(this.path + "/FileName", attachments[0].name);

                this.getView()
                    .getModel("AttachModel")
                    .setProperty(this.path + "/EnableDelete", true);
                this.getView()
                    .getModel("AttachModel")
                    .setProperty(this.path + "/EnableAttach", false);
            },

            submitAttachments: function () {
                var attachments = [];
                var attachData = this.getView().getModel("AttachmentModel").getData();
                var Uploaddata = this.getView().byId("UploadCollection").getItems();
                var oDataModel = this.getView().getModel("DistressoData");
                if (Uploaddata.length > 0) {
                    for (var i = 0; i < attachData.length; i++) {
                        var obj = attachData[i];
                        obj.childarray = [];
                        for (var j = 0; j < Uploaddata.length; j++) {
                            var obj1 = Uploaddata[j];
                            if (obj.FileName === obj1.getFileName()) {
                                obj.childarray.push(obj1);
                                attachments.push(obj);
                            }
                        }
                    }
                    for (var i in attachments) {
                        this.slug = attachments[i].Pernr + "|" + this.RequestId + "|" + attachments[i].FileName;
                        var e = {
                            "x-csrf-token": oDataModel.getSecurityToken(),
                            slug: this.slug
                        }
                        jQuery.ajax({
                            type: "POST",
                            url: oDataModel.sServiceUrl + "/AttachmentSet",
                            headers: e,
                            cache: false,
                            contentType: false,
                            processData: false,
                            data: attachments[i],
                            async: true,
                            success: function (oData, response) {
                                var data = oData;
                            },
                            error: function (error, response) {
                                var error = error;
                            }
                        })
                    }
                }
            },
        });
    });