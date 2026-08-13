sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/routing/History",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/m/library",
    "sap/ui/comp/valuehelpdialog/ValueHelpDialog"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, History, Filter, FilterOperator, Dialog, Label, Text, TextArea, Button, MessageToast, MessageBox, MobileLibrary) {
        "use strict";
        var that, CrecheMDL, CrecheLocalMDL, CrecheHistoryMDL, sPernr, sRequestId, sOthersPerrn, oServiceModel;
        return Controller.extend("zwelfareapr.controller.Creche", {
            onInit: function () {
                // IOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idCrFooterToolbar");
                    if (oToolbar) {
                        oToolbar.removeAllContent();
                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button({
                                    text: "Approve",
                                    type: "Accept",
                                    visible: true,
                                    id: "idCrBtnApprove",
                                    press: this.onPressApprove.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject",
                                    type: "Reject",
                                    id: "idCrBtnReject",
                                    visible: true,
                                    press: this.onPressReject.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute('creche').attachPatternMatched(this._onObjectMatched, this);

            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },

            _onObjectMatched: function (oEvent) {

                that = this;
                var sEmptyUC = [];

                //Main Model
                CrecheMDL = new JSONModel([]);
                this.getView().setModel(CrecheMDL, "CrecheMDL");

                CrecheLocalMDL = new JSONModel([]);
                this.getView().setModel(CrecheLocalMDL, "CrecheLocalMDL");

                //AttachTable
                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.CrecheData = [];
                that.getView().setModel(AttachModel, "AttachModel");


                //Attachment
                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "AttachData");
                oServiceModel = this.getOwnerComponent().getModel("CrecheApprOData");

                sRequestId = oEvent.getParameter('arguments').RequestId,
                    sPernr = oEvent.getParameter('arguments').PfNo;


                //   var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                //     sPernr = fnGetuser.substring(2, 7);

                // sPernr = "16987";
                // sPernr = "16893";
                // sPernr = "31106";
                // sPernr = "25804";    
                // sPernr = "35572";

                // var aFilters = [];
                // aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                var oBackEndModel = this.getOwnerComponent().getModel("CrecheApprOData");
                sap.ui.core.BusyIndicator.show();


                //Read call for data
                oBackEndModel.read("/crecheSet(Reqid='" + sRequestId + "',Pernr='" + sPernr + "',zflag='A')", {

                    success: (that._fGetCreSuccess),
                    error: (that._fBackEndInvocationError)
                });

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("ReqId", sap.ui.model.FilterOperator.EQ, sRequestId));

                oBackEndModel.read("/AttachSet()", {
                    filters: aFilters,
                    success: (that._fGetAttachSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetCreSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("CrecheMDL").setData(oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("CrecheMDL").getProperty("/Pernr");
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("CrecheMDL").setProperty("/Pernr", HeaderPF);

                //Setting input data
                that.getView().getModel("CrecheMDL").setProperty("/App_pfno", '');
                that.CrecheData.push(oData);

            },

            //Attachment table
            _fGetAttachSuccess: function (oData) {
                that.getView().getModel("AttachModel").setData(oData.results);
                that.getView().getModel("AttachModel").updateBindings();

            },

            //Attachment Download Table
            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.Uri);
            },

            // Attachment
            onAttachmentPress: function (oEvent) {
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                // oEvent.getSource().removeAllItems(); //Not allowing multiple file upload

                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
                //  MessageToast.show("Event change triggered");
                var oModel = this.getView().getModel("AttachData");
                var oModelData = oModel.getData();

                //files with same name - not allowed
                // var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                // var uploadedFileNam = fileContent.name;
                // var UI_items = oEvent.getSource().getItems();
                // for (var a = 0; a < UI_items.length; a++) {
                //     if (uploadedFileNam == UI_items[a].getFileName()) {
                //         var msg = "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                //         MessageBox.success(msg, {
                //             title: "Information"
                //         });
                //         oEvent.getSource().removeItem(a);
                //         return;
                //     }
                // }

                var obj = {
                    "FileContent": fileContent,
                    "FileID": Math.floor(Math.random() * 143143),
                };
                // oModelData.Attachments = []; //Not allowing multiple file upload
                oModelData.Attachments.push(obj);
            },
            //     sap.m.MessageToast.show("File Selected");
            //     // For Files to base64 string array-----
            //     //	var j = 0;
            //     //	var filedata = [];
            //     var excelContent = [];
            //     // that = this;
            //     if (window.File && window.FileReader && window.FileList && window.Blob) {
            //         // var viewId = this.getView().getId();
            //         // var b = document.getElementById(viewId + "--UploadCollection");
            //         //	b.addEventListener('change', handleFileSelect, false);
            //         this.handleFileSelect(oEvent);
            //     } else {
            //         //alert('The File APIs are not fully supported in this browser.');
            //     }
            // },

            onFileDeleted: function (oEvent) {
                MessageToast.show("Event fileDeleted triggered");
            },

            //File length exceeds
            onFilenameLengthExceed: function () {
                MessageToast.show("Maximum characters of length 50 is allowed for file name");
            },

            onStartUpload: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";

                var UI_items = oUploadCollection.getItems();
                var oModelData = this.getView().getModel("AttachData").getData();
                if (oModelData.Attachments.length > 0) {
                    for (var i = 0; i < oModelData.Attachments.length; i++) {
                        var attachFound = false;
                        var oModelData_fileName = oModelData.Attachments[i].FileContent.name;
                        for (var j = 0; j < UI_items.length; j++) {
                            if (oModelData.Attachments[i].FileContent.name == UI_items[j].getFileName()) {
                                attachFound = true;
                            }
                        }
                        if (attachFound == false) {
                            oModelData.Attachments.splice(i, 1);
                            // i = -1; //should always start the first for-loop from i=0, if an item unmatches and removed
                        }
                    }
                }

                if (cFiles > 0) {
                    oUploadCollection.upload();
                    //MessageToast.show("Method Upload is called (" + uploadInfo + ")");
                    // MessageBox.information("Uploaded " + uploadInfo);
                }
            },

            onBeforeUploadStarts: function (oEvent) {
                var oModel = this.getView().getModel("AttachData");
                var oModelData = oModel.getData();
                var iLength = oModelData.Attachments.length;
                for (var k = 0; k < iLength; k++) {
                    var p = 0;
                    // Header Slug
                    var oCustomerHeaderSlug = new UploadCollectionParameter({
                        name: "slug",
                        value: oEvent.getParameter("fileName")
                    });
                    oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
                    var that = this;
                    var i = this.getView().getModel();
                    var c = new sap.m.UploadCollectionParameter({
                        name: "x-csrf-token",
                        value: i.getSecurityToken()
                    });
                    this.token = c.getProperty("value");
                    // this.slug = oModelData.Pernr + "," + oModelData.SelectedAddressKey + "," + oModelData.OtherPernr + "," + oModelData.Attachments[k].FileContent.name;
                    var oPf_No = this.getView().getModel("CrecheMDL").getProperty("/Pernr");
                    this.slug = oPf_No + "|" + sRequestId + "|" + oModelData.Attachments[k].FileContent.name + "|" + "Creche";
                    var e = {
                        "x-csrf-token": this.token,
                        slug: this.slug
                    };
                    sap.ui.core.BusyIndicator.show(0);
                    jQuery.ajax({
                        type: "POST",
                        url: oServiceModel.sServiceUrl + "/AttachSet",
                        headers: e,
                        cache: false,
                        contentType: false,
                        processData: false,
                        data: oModelData.Attachments[k].FileContent,
                        async: true,
                        success: function (e) {
                            p++;
                            if (iLength === p) {
                                sap.ui.core.BusyIndicator.hide();
                                oModelData.Attachments = [];
                                // MessageToast.show("Uploaded successfully");
                            }
                        },
                        error: function (e) {
                            sap.ui.core.BusyIndicator.hide();
                            var o = new DOMParser;
                            var a = o.parseFromString(e.responseText, "application/xml");
                            MessageToast.show(a.documentElement.textContent);
                            //d.getView().getModel("ProjectData").getData().Description = "";
                            that.getView().getModel("AttachData").refresh(true);
                        }
                    })
                }
            },

            onUploadComplete: function (oEvent) {
                var sUploadedFileName = oEvent.getParameter("files")[0].fileName;
                setTimeout(function () {
                    var oUploadCollection = this.getView().byId("UploadCollection");

                    for (var i = 0; i < oUploadCollection.getItems().length; i++) {
                        if (oUploadCollection.getItems()[i].getFileName() === sUploadedFileName) {
                            oUploadCollection.removeItem(oUploadCollection.getItems()[i]);
                            break;
                        }
                    }

                    // delay the success message in order to see other messages before
                    // MessageToast.show("Event uploadComplete triggered");
                }.bind(this), 8000);
            },

            onSelectChange: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.setShowSeparators(oEvent.getParameters().selectedItem.getProperty("key"));
            },

            onChangeAPF: function (oEvt) {
                var regex = /^([0-9]+\.?[0-9]*|\.[0-9]+)$/,
                    sVal = oEvt.getSource();
                if (regex.test(this.getView().getModel("CrecheMDL").getProperty("/App_pfno"))) {
                    this.getView().byId("idAppPF").setValueState("None");
                } else {
                    this.getView().byId("idAppPF").setValueState("Error");
                    // this.getView().byId("idAppPF").setValueStateText("Invalid Entry for PF");

                    sap.m.MessageBox.warning("Invalid Entry for PF Number", {
                        title: "Information",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                sVal.setValue('');
                            }
                        }
                    });
                }
            },


            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = response.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            //Approve Button
            onPressApprove: function () {
                var value = "APPROVE";
                this.onUpdateApprdata(value);
            },

            //Approve post/update call
            onUpdateApprdata: function (value) {
                this.getView().byId("idCrBtnApprove").setEnabled(false);
                // var LocalModel = this.getView().getModel("CrecheMDL");
                // var oModel = new sap.ui.model.json.JSONModel();
                // var sData = LocalModel.getJSON();
                // oModel.setJSON(sData);

                this.CrecheData[0].ClaimStatus = value;
                // oModel.RejectionReason = "";
                // this.CrecheData[0].Reqid = (this.getView().getModel("CrecheMDL").getProperty("/Reqid"));
                this.CrecheData[0].Reqid = sRequestId;
                this.CrecheData[0].Pernr = (this.getView().getModel("CrecheMDL").getProperty("/Pernr"));
                this.CrecheData[0].RejectionReason = "";
                this.CrecheData[0].App_pfno = (this.getView().getModel("CrecheMDL").getProperty("/App_pfno"));



                var oBackEndModel = this.getOwnerComponent().getModel("CrecheApprOData");
                oBackEndModel.setUseBatch(false);
                // sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/crecheSet(Reqid='" + this.CrecheData[0].Reqid + "',Pernr='" + this.CrecheData[0].Pernr + "',zflag='A')", this.CrecheData[0], {
                    success: jQuery.proxy(this._fupdateApprSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError1, this)
                });

            },

            _fupdateApprSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "204") {
                    // that.onStartUpload(); //Upload attachment
                    that.getView().byId("idCrBtnApprove").setEnabled(true);
                    sap.m.MessageBox.success("Request has been Approved", {
                        title: "Success",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getOwnerComponent().getRouter().navTo("RouteView1");
                            }
                        }
                    });

                } else {
                    var sMsg = "Error occured at backend: unable to update";
                    sap.m.MessageBox.error(sMsg, {
                        title: "Error"
                    });
                }
            },

            _fBackEndInvocationError1: function (oData, response) {
                // sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idCrBtnApprove").setEnabled(true);
                sap.m.MessageToast.show("Error");
                var sMsg;
                if (JSON.parse(oData.responseText)) {
                    // sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                    sMsg = JSON.parse(oData.responseText).error.message.value;
                } else {
                    sMsg = oData.responseText;
                }

                sap.m.MessageBox.error(sMsg, {
                    title: "Error",
                    actions: [MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.getOwnerComponent().getRouter().navTo("RouteView1");
                        }
                    }
                });

            },

            //Reject Button
            onPressReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Reject Creche Reimbursement',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Creche Reimbursement',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 100,
                            showExceededText: true
                        })
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Reject,
                        text: 'Reject',
                        press: function () {
                            self._sAprComments = sap.ui.getCore().byId('rejectDialogTextarea').getValue();

                            if (self._sAprComments.trim() === "") {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("Error");
                            } else {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("None");
                                oDialog.close();
                                self.onPressRejectcall(self._sAprComments);
                            }
                        }
                    }),
                    endButton: new Button({
                        text: 'Cancel',
                        press: function () {
                            oDialog.close();
                        }
                    }),
                    afterClose: function () {
                        oDialog.destroy();
                    }
                });

                oDialog.open();
            },

            onPressRejectcall: function (rejecttxt) {
                // var LocalModel = this.getView().getModel("CrecheMDL");
                // var oModel = new sap.ui.model.json.JSONModel();
                // var sData = LocalModel.getJSON();
                // oModel.setJSON(sData);

                // this.CrecheData[0].Reqid = (this.getView().getModel("CrecheMDL").getProperty("/Reqid"));
                this.CrecheData[0].Reqid = sRequestId;
                this.CrecheData[0].Pernr = (this.getView().getModel("CrecheMDL").getProperty("/Pernr"));
                this.CrecheData[0].App_pfno = (this.getView().getModel("CrecheMDL").getProperty("/App_pfno"));
                this.CrecheData[0].ClaimStatus = "REJECT";
                this.CrecheData[0].RejectionReason = rejecttxt;

                var oBackEndModel = this.getOwnerComponent().getModel("CrecheApprOData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/crecheSet(Reqid='" + this.CrecheData[0].Reqid + "',Pernr='" + this.CrecheData[0].Pernr + "',zflag='A')", this.CrecheData[0], {
                    success: jQuery.proxy(this._fupdateRejSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError1, this)
                });
            },

            _fupdateRejSuccess: function (oData, response) {
                // sap.ui.core.BusyIndicator.hide();
                // that.onStartUpload();
                sap.m.MessageBox.success("Request has been Rejected", {
                    title: "Information",
                    actions: [MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.getOwnerComponent().getRouter().navTo("RouteView1");
                        }
                    }
                });
            }


        });
    });