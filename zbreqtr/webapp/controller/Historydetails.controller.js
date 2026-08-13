sap.ui.define([
    "zbreqtr/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "zbreqtr/model/formatter",
    "sap/m/UploadCollectionParameter"

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, MessageToast, MessageBox, formatter, UploadCollectionParameter) {
        "use strict";

        return BaseController.extend("zbreqtr.controller.Historydetails", {
            formatter: formatter,
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("Historydetails").attachPatternMatched(this._onObjectMatched, this);
            },
            _onObjectMatched: function (oEvent) {
                var ReqId = oEvent.getParameter('arguments').RequestId;
                var PerId="";
                var oModel = new JSONModel([]);
                this.getView().byId("idAtreqid").setVisible(false);

                this.getView().setModel(oModel, "oReqModel");
                this.getView().getModel().read("/HEADERSet(RequestId='" + ReqId + "',Pernr='" + PerId + "',NewBranch='',AdmReq='')", {
                    urlParameters: {
                        "$expand": 'ClaimHistorySet'
                    },
                    success: function (oData, response) {
                        this.getView().getModel("oReqModel").setData(oData);
                        this.getView().getModel("oReqModel").refresh(true);

                        if (oData.ReqTrType === "Modified") {
                            this.getView().byId("idAtreqid").setVisible(true);
                        } else {
                            this.getView().byId("idAtreqid").setVisible(false);
                        }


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
           



         
           
            
          

          
          
        });
    });
