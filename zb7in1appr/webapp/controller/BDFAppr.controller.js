sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel) {
        "use strict";
        var that, sPernr, ReqId;
        return Controller.extend("zb7in1appr.controller.BDFAppr", {
            onInit: function () {

                // this.getRouter().getRoute("master").attachPatternMatched(this._onMasterMatched, this);

                that = this;
                //Header Model
                var oGlobalModel = new JSONModel([]);
                this.getView().setModel(oGlobalModel, "oGlobalModel");

                var oBPFApprModel = new JSONModel([]);
                this.getView().setModel(oBPFApprModel, "oBPFApprModel");

                var AttachModel = new JSONModel([]);
                this.getView().setModel(AttachModel, "AttachModel");
               
                this.getOwnerComponent().getRouter().getRoute('BDFAppr').attachPatternMatched(this._onObjectMatched, this);
        
            },

            _onObjectMatched: function (oEvent) {
                ReqId = oEvent.getParameter('arguments').RequestId;
               // var ReqId = "BDE2021111814143424049";
                sPernr = Number(oEvent.getParameter('arguments').PfNo).toString();
                // sPernr = "24234";
                this.getData();
            },

            getData: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("BDFModel");
                sap.ui.core.BusyIndicator.show();

                //Displaying Header details
                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "')", {
                    success: (that._fGetHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oGlobalModel").setProperty("/Header", oData);

                var oBackEndModel = that.getOwnerComponent().getModel("BDFModel");
                sap.ui.core.BusyIndicator.show();

                //Displaying Header details
                oBackEndModel.read("/BDFApprovalSet(Pernr='" + sPernr + "',OtherPf='" + oData.OTHER_PF + "',RequestNo='" + ReqId + "')", {
                    urlParameters: {
                        "$expand": "AttachmentSet"
                    },
                    success: (that._fGetapprovalSuccess),
                    error: (that._fBackEndInvocationError)
                });



            },

            _fGetapprovalSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oBPFApprModel").setData(oData);
                that.getView().getModel("AttachModel").setData(oData.AttachmentSet.results);
            },

            // _fBackEndInvocationError: function (oData, response) {
            //     sap.ui.core.BusyIndicator.hide();
            //     var sMsg;
            //     if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
            //         sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;
            //     } else {
            //         sMsg = response.responseText;
            //     }
            //     sap.m.MessageBox.error(sMsg);
            // },

            //Error call fn
            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                
                try {
                    if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                        sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                    } else {
                        sMsg = oData.responseText;
                    }
                } catch (error) {
                    sMsg = oData.responseText;

                }
                sap.m.MessageBox.error(sMsg);
            },
            

            handleLinkPress: function (oEvent) {
                // var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                // window.open(obj.BdfUri);

                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                // window.open(obj.Uri);
                var Media = obj.__metadata.media_src;
                var sMedia = Media.substring(Media.indexOf("/sap/"),Media.length);
                window.open(sMedia);

            },

            //Date format
            dateForSap: function (exFormatDate) {
                if (exFormatDate !== undefined) {
                    var inDate = new Date(exFormatDate)
                    if (inDate.getFullYear() !== 1970) {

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
                    }
                }
            },

            onPressNavbutton: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Approval");
            },

            onPressSubmit: function (oEvent) {
                
                var dataModel = this.getView().getModel("oBPFApprModel");
                var jModel = new sap.ui.model.json.JSONModel();
                var Data = dataModel.getData();
                Data = dataModel.getJSON();
                jModel.setJSON(Data);

                delete jModel.oData.AttachmentSet;
                jModel.oData.ExpenseSet = [];
                jModel.oData.Header = {};

                jModel.oData.ClaimDate = this.dateForSap(jModel.oData.ClaimDate);
                jModel.oData.UniformExpenseDate = this.dateForSap(jModel.oData.UniformExpenseDate);
                jModel.oData.RequestDate = this.dateForSap(jModel.oData.RequestDate);
                // jModel.oData.AttachmentSet.results[0].Erdat = this.dateForSap(jModel.oData.AttachmentSet.results[0].Erdat);     

                this.submitFlag;

                if (oEvent.getSource().mProperties.text === "Approve") {
                    this.submitFlag = "A"
                    jModel.oData.ClaimStatus = "A"
                }
                else if (oEvent.getSource().mProperties.text === "Reject") {
                    this.submitFlag = "R"
                    jModel.oData.ClaimStatus = "R"
                }

                //If Approved
                if (that.submitFlag === "A") {
                    sap.ui.core.BusyIndicator.show(0);
                    this.getView().getModel("BDFModel").create("/BDFApprovalSet", jModel.oData, {
                        success: function (oData, response) {
                            sap.ui.core.BusyIndicator.hide();
                                if (response.statusCode == "204") {
                                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                                        sap.m.MessageBox.success("BDF has been Approved Successfully"
                                        , {
                                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                                            title: "Success",
                                            actions: [sap.m.MessageBox.Action.OK],
                                            onClose: function () {
                                                that.onPressBack();
                                            }
                                        });
                                    } 
                                    else {
                                        var sMsg = "Error occured at backend: unable to update";
                                        sap.m.MessageBox.error(sMsg, {
                                        title: "Error"
                                        });
                                    }
                        }.bind(this),
                        error: (that._fBackEndInvocationError)
                    });
                }

                //If Rejected
                else if (that.submitFlag === "R") {
                    sap.ui.core.BusyIndicator.show(0);
                    this.getView().getModel("BDFModel").create("/BDFApprovalSet", jModel.oData, {
                        success: function (oData, response) {
                            sap.ui.core.BusyIndicator.hide();
                            var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                            sap.m.MessageBox.information("BDF has been Rejected Successfully"
                                , {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                    title: "Error",
                                    actions: [sap.m.MessageBox.Action.OK],
                                    onClose: function () {
                                        that.onPressBack();
                                    }
                                });
                        }.bind(this),
                        error: (that._fBackEndInvocationError)
                    });

                }


            }

        });
    });
