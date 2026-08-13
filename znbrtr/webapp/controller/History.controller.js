sap.ui.define([
    "znbrtr/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "znbrtr/model/formatter",
    "sap/m/UploadCollectionParameter"

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, MessageToast, MessageBox, formatter, UploadCollectionParameter) {
        "use strict";
        var AttachModel, ReqId, PerId, sPernr;
        return BaseController.extend("znbrtr.controller.History", {
            formatter: formatter,
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("History").attachPatternMatched(this._onObjectMatched, this);
            },
            _onObjectMatched: function (oEvent) {
                debugger;
                ReqId = oEvent.getParameter('arguments').RequestId;
                sPernr = oEvent.getParameter('arguments').Pernr;
                PerId = "";
                var oModel = new JSONModel([]);

                //Attachment model"
                AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

                this.getView().byId("idAtreqid").setVisible(false);
                
                this.getView().setModel(oModel, "oReqModel");
                this.getView().getModel().read("/HEADERSet(RequestId='" + ReqId + "',Pernr='" + sPernr + "',NewBranch='X',AdmReq='')", {
                    urlParameters: {
                        "$expand": 'ClaimHistorySet'
                    },
                    success: function (oData, response) {
                        debugger;
                        this.getView().getModel("oReqModel").setData(oData);
                        this.getView().getModel("oReqModel").refresh(true);

                        if (oData.ReqTrType === "Modified") {
                            this.getView().byId("idAtreqid").setVisible(true);
                        } else {
                            this.getView().byId("idAtreqid").setVisible(false);
                        }

                        if (ReqId.includes("RT") === true && (oData.Persk === "SU" || oData.Persk === "SP" || oData.Persk === "CL" || oData.Persk === "PT")) {
                            this.getView().getModel("oGlobalModel").setProperty("/forHistory", true);
                            this.getView().getModel("oGlobalModel").setProperty("/forHistoryVZ", false);
                            this.getView().getModel("oGlobalModel").setProperty("/forHistoryVC", false);

                        } else if (ReqId.includes("NB") === true) {
                            this.getView().getModel("oGlobalModel").setProperty("/forHistory", true);
                            this.getView().getModel("oGlobalModel").setProperty("/forHistoryVZ", false);
                            this.getView().getModel("oGlobalModel").setProperty("/forHistoryVC", false);

                        } else if (ReqId.includes("RT") === true && (oData.Persk === "G4" || oData.Persk === "G5")) {
                            this.getView().getModel("oGlobalModel").setProperty("/forHistoryVC", true);
                            this.getView().getModel("oGlobalModel").setProperty("/forHistory", false);

                        } else if (ReqId.includes("RT") === true && (oData.Persk === "G1" || oData.Persk === "G2" || oData.Persk === "G3")) {
                            this.getView().getModel("oGlobalModel").setProperty("/forHistoryVZ", true);
                            this.getView().getModel("oGlobalModel").setProperty("/forHistory", false);

                        } else {
                            this.getView().getModel("oGlobalModel").setProperty("/forHistory", false);
                        }

                        this._fnGetAttachment();

                    }.bind(this),
                    error: function (error, response) {
                        this.getView().setBusy(false);
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }
                        MessageBox.error(oMes);
                    }.bind(this)
                });
            },

            _fnGetAttachment: function () {
                debugger;
                this.getView().getModel().read("/HEADERSet(RequestId='" + ReqId + "',Pernr='" + sPernr + "',NewBranch='X',AdmReq='')", {
                    urlParameters: {
                        "$expand": 'Attachment'
                    },
                    success: function (oData, response) {

                        this.getView().getModel("AttachModel").setData(oData.Attachment.results);
                        this.getView().getModel("AttachModel").refresh(true);

                    }.bind(this),
                    error: function (error, response) {
                        this.getView().setBusy(false);
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }
                        MessageBox.error(oMes);
                    }.bind(this)
                });
            },

            //Functions based on opening upload collection.
            onAttachItemOpen: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                var Media = obj.__metadata.media_src;
                var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                window.open(sMedia);

            }

        });
    });
