sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter"
],
	/**
	 * @param {typeof sap.ui.core.mvc.Controller} Controller
	 */
	function (Controller, JSONModel, MessageBox, Filter, FilterOperator, MessageToast, UploadCollectionParameter) {
		"use strict";
        var that, BDELocalMDL, oGlobalModel, BDEHeaderLocalMDL, sPernr, sOthersPerrn, sReqId, oServiceModel, excelContent = [];
		return Controller.extend("zbreimbursement7in1.controller.BDEReim1", {
			onInit: function () {
                // sap.ui.core.BusyIndicator.show();

                // BDELocalMDL = new JSONModel([]);
                // this.getView().setModel(BDELocalMDL, "BDELocalMDL");
                // BDELocalMDL.setSizeLimit("10000");

                // var obj = {
                //     "Attachments": []
                // };
                // var oModel = new JSONModel(obj);
                // this.getView().setModel(oModel, "ProjectData");
                // oServiceModel = this.getOwnerComponent().getModel("BDEOData");

                // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");

                // this.getView().getModel("BDELocalMDL").setProperty("/fullScreen", true);
                // this.getView().getModel("BDELocalMDL").setProperty("/exitFullScreen", false);

                this.getOwnerComponent().getRouter().getRoute("BDEReim1").attachPatternMatched(this._onObjectMatched, this);
            },
            
            //handling full screen layout
            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                // oGlobalModel = this.getView().getModel("oGlobalModel");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("BDELocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("BDELocalMDL").setProperty("/exitFullScreen", true);
                // this.getOwnerComponent().getRouter().navTo("tourReq");
            },

            //handling two column layout
            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("BDELocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("BDELocalMDL").setProperty("/exitFullScreen", false);

            },

            //close button will appear on mobile device - for master-detail navigation
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _onObjectMatched: function () {
                that = this;

                BDELocalMDL = new JSONModel([]);
                this.getView().setModel(BDELocalMDL, "BDELocalMDL");
                BDELocalMDL.setSizeLimit("10000");

                this.getView().getModel("BDELocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("BDELocalMDL").setProperty("/exitFullScreen", false);
                
                this.getView().getModel("BDELocalMDL").setProperty("/BDECreateReqVisible", false);
                this.getView().getModel("BDELocalMDL").setProperty("/BDEClaimHisVisible", false);
                this.getView().getModel("BDELocalMDL").setProperty("/SubmitVisible", false);
                this.getView().getModel("BDELocalMDL").setProperty("/MonthYearVisible", true);

                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel("BDEOData");


                //Header
                BDEHeaderLocalMDL = new JSONModel();
                this.getView().setModel(BDEHeaderLocalMDL, "BDEHeaderLocalMDL");
                BDEHeaderLocalMDL.setSizeLimit("10000");

                //Load initial fields of line items 
                this._onInitAppData();

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);
                // sPernr = "00030125";
                // sPernr = "00001";
                // sPernr = "12775";
                // sPernr = "35846";
                // sPernr = "33956";
                // sPernr = "20582";
                // sPernr = "22924";
                // sPernr = "30085";
                sOthersPerrn = "";

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                var oBackEndModel = this.getOwnerComponent().getModel("BDEOData");
                sap.ui.core.BusyIndicator.show();

                // oBackEndModel.read("/BDEHeadSet(Pernr='" + sPernr + "',OtherPernr='" + sOthersPerrn + "')", {
                //     urlParameters: {
                //     	"$expand": "HeaderToAttachNav,HeaderToApprovNav,HeaderToMsgNav"
                //     },
                //     success: (this._fGetHeaderSuccess),
                //     error: (this._fBackEndInvocationError)
                // });

                //Displaying Header details
                oBackEndModel.read("/BDEHeadSet()", {
                    filters: aFilters,
                    success: (that._fGetBDEHeadSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            //Header 
            _fGetBDEHeadSuccess: function(oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("BDEHeaderLocalMDL").setData(oData.results[0]);

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("BDEHeaderLocalMDL").getProperty("/Pernr");
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("BDEHeaderLocalMDL").setProperty("/Pernr", HeaderPF);
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            //BDE item
            _BDEExpenseEmptyModel: function (oEvt) {
                return [
                    {
                        "ExpenseDate": '',
                        "ExpenseClaimAmount": ''
                    }
                ]
            },

            //Fuel item
            _FuelEmptyModel: function (oEvt) {
                return [
                    {
                        "BillNo": '',
                        "BillDate": '',
                        "Litres": '',
                        "Rates": '',
                        "FuelClaim": ''
                    }
                ]
            },

            //initial loading of line items
            _onInitAppData: function (oEvt) {
                var aBDETabData = this._BDEExpenseEmptyModel(),
                    aFuelTabData = this._FuelEmptyModel(),

                    oBDEModel = new JSONModel(),
                    oFuelModel = new JSONModel();

                oBDEModel.setData(aBDETabData);
                oFuelModel.setData(aFuelTabData);

                this.getView().byId("idBDEExpenseTable").setModel(oBDEModel, "BDETabModel");
                this.getView().byId("idFuelTable").setModel(oFuelModel, 'FuelTabModel');
            },

            //Add button - BDE Table
            _onAddBDEExpenseTRow: function (oEvt) {
                var aBDEData = this._BDEExpenseEmptyModel(), arrFiltered = [],
                    bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length,
                    arrData = this.getView().byId("idBDEExpenseTable").getModel('BDETabModel').getData(),
                    oBDEModel = new JSONModel(), sMessage;

                arrFiltered = arrData.filter(function (val, indx, ares) {
                    return val.ExpenseClaimAmount == '';
                })
                if (arrFiltered.length) {
                    sMessage = "Please enter the Empty Row to add new Row!";
                    MessageBox.success(sMessage, bCompact);

                } else {
                    arrData.push(aBDEData[0]);
                }
                oBDEModel.setData(arrData);
                this.getView().byId("idBDEExpenseTable").setModel(oBDEModel, 'BDETabModel');
            },

            //Add button - Fuel Table
            _onAddFuelTabRow: function (oEvt) {
                var aFuelData = this._FuelEmptyModel(), arrFiltered = [],
                    bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length,
                    arrData = this.getView().byId("idFuelTable").getModel('FuelTabModel').getData(),
                    oFuelModel = new JSONModel(), sMessage;

                arrFiltered = arrData.filter(function (val, indx, ares) {
                    return val.Rates == '';
                })
                if (arrFiltered.length) {
                    sMessage = "Please enter the Empty Row to add new Row!";
                    MessageBox.success(sMessage, bCompact);

                } else {
                    arrData.push(aFuelData[0]);
                }
                oFuelModel.setData(arrData);
                this.getView().byId("idFuelTable").setModel(oFuelModel, 'FuelTabModel');
            },

            //BDE table - Amount input field
            _onBDEAmtChange: function (oEvt) {
                var oVal = oEvt.getSource().getValue();
                var ValidateFlag = false;
                var sMsg = "";

                // //only numeric value allowed
                if (isNaN(oVal)) {
                    ValidateFlag = true;
                    oEvt.getSource().setValue('');
                    sMsg = "Only Numeric values allowed";
                    MessageBox.success(sMsg, {
                        title: "Information"
                    });
                }

                //calculate Fuel Amount
                this.calculateBDEAmount(ValidateFlag);

            },

            //calculate amount for BDE Table
            calculateBDEAmount: function (ValidateFlag) {
                var arrData = this.getView().byId("idBDEExpenseTable").getModel("BDETabModel").getData(),
                    sTotal = 0, stotalClaimAmt = 0;

                for (var indx = 0; indx < arrData.length; indx++) {
                    if (parseFloat(arrData[indx].ExpenseClaimAmount) && ValidateFlag == false) {
                        // if (parseFloat(arrData[indx].Litres) <= 60 && parseFloat(arrData[indx].Rates) <= Number(Maxpric)) {
                            arrData[indx].ExpenseClaimAmount = parseFloat(arrData[indx].ExpenseClaimAmount);
                            arrData[indx].ExpenseClaimAmount = (arrData[indx].ExpenseClaimAmount.toFixed(2)).toString();
                            sTotal = sTotal + parseFloat(arrData[indx].ExpenseClaimAmount);
                        // }
                    // } else {
                    //     arrData[indx].ExpenseClaimAmount = '';
                    }
                    if (this.getView().getModel("BDELocalMDL").getProperty("/FuelBillTotalAmt")) {
                        var stotalFuelBill = this.getView().getModel("BDELocalMDL").getProperty("/FuelBillTotalAmt");
                        stotalClaimAmt = sTotal + parseFloat(stotalFuelBill);
                    } else {
                        stotalClaimAmt = sTotal;
                    }
                    this.getView().getModel("BDELocalMDL").setProperty("/BDEExpenseTTotalAmt", (sTotal.toFixed(2)).toString());
                    this.getView().getModel("BDELocalMDL").setProperty("/TotalClaimAmt", (stotalClaimAmt.toFixed(2)).toString());
                }
            },

            //Delete Button - BDE table
            _onDeleteBDEExpenseTRow: function () {
                var arrData = [], arrSelectedPaths = [],
                    oModel = new JSONModel(), index, indx, arrDeleteRecs = [], arrFinalData = [], arrFilteredData = [],
                    sTotal = 0, stotalClaimAmt = 0;

                //calculate index of deleted row
                arrSelectedPaths = this.getView().byId("idBDEExpenseTable").getSelectedContextPaths();
                arrData = this.getView().byId("idBDEExpenseTable").getModel('BDETabModel').getData();

                //removing the row
                for (index = 0; index < arrSelectedPaths.length; index++) {
                    arrFilteredData = arrData.filter(function (val, ind, res) {
                        return ind == parseInt(arrSelectedPaths[index].slice(1));
                    });
                    arrDeleteRecs.push(arrFilteredData[0]);
                }
                for (indx = 0; indx < arrDeleteRecs.length; indx++) {
                    arrData = arrData.filter(function (val, ind, res) {
                        return val.ExpenseDate !== arrDeleteRecs[indx].ExpenseDate;
                    });
                }
                oModel.setData(arrData);
                this.getView().byId("idBDEExpenseTable").setModel(oModel, 'BDETabModel');
                
                //Re-calculating BDE and Total Amount
                var ValidateFlag = false;
                if (arrData.length == 0) {
                    //BDE table is made empty
                    this.getView().getModel("BDELocalMDL").setProperty("/BDEExpenseTTotalAmt", (sTotal.toFixed(2)).toString());
                    if (this.getView().getModel("BDELocalMDL").getProperty("/FuelBillTotalAmt")) {
                        var Fueltot = this.getView().getModel("BDELocalMDL").getProperty("/FuelBillTotalAmt");
                        stotalClaimAmt = stotalClaimAmt + parseFloat(Fueltot);
                        this.getView().getModel("BDELocalMDL").setProperty("/TotalClaimAmt", (stotalClaimAmt.toFixed(2)).toString());
                    } else {
                        this.getView().getModel("BDELocalMDL").setProperty("/TotalClaimAmt", (stotalClaimAmt.toFixed(2)).toString());
                    }
                } else {
                    this.calculateBDEAmount(ValidateFlag);
                }
            },

            //Fuel table - Litre input field
            _onChangeLitre: function (oEvt) {
                var oVal = oEvt.getSource().getValue();
                var ValidateFlag = false;
                var sMsg = "";

                // //only numeric value allowed
                if (isNaN(oVal)) {
                    ValidateFlag = true;
                    oEvt.getSource().setValue('');
                    sMsg = "Only Numeric values allowed";
                    MessageBox.success(sMsg, {
                        title: "Information"
                    });
                }

                //calculate Fuel Amount
                this.calculateFuelAmount(ValidateFlag);

                // this.getView().getModel("BDELocalMDL").setProperty("/ValidateFlag", ValidateFlag);
            },

            //Fuel Table - Rate input field
            _onChangeRate: function (oEvt) {
                var oVal = oEvt.getSource().getValue();
                var ValidateFlag = false;
                var sMsg = "";

                // //only numeric value allowed
                if (isNaN(oVal)) {
                    ValidateFlag = true;
                    oEvt.getSource().setValue('');
                    sMsg = "Only Numeric values allowed";
                    MessageBox.success(sMsg, {
                        title: "Information"
                    });
                }

                //calculate Fuel Amount
                this.calculateFuelAmount(ValidateFlag);

                // this.getView().getModel("BDELocalMDL").setProperty("/ValidateFlag", ValidateFlag);

            },

            //calculate amount for Fuel table
            calculateFuelAmount: function (ValidateFlag) {
                var arrData = this.getView().byId("idFuelTable").getModel("FuelTabModel").getData(),
                    sTotal = 0, stotalClaimAmt = 0;
                for (var indx = 0; indx < arrData.length; indx++) {
                    if (arrData[indx].Rates && parseFloat(arrData[indx].Litres) && ValidateFlag == false) {
                        // if (parseFloat(arrData[indx].Litres) <= 60 && parseFloat(arrData[indx].Rates) <= Number(Maxpric)) {
                            arrData[indx].FuelClaim = parseFloat(arrData[indx].Rates) * parseFloat(arrData[indx].Litres);
                            arrData[indx].FuelClaim = (arrData[indx].FuelClaim.toFixed(2)).toString();
                            sTotal = sTotal + parseFloat(arrData[indx].FuelClaim);
                        // }
                    } else {
                        // if (sMsg.indexOf("Litre") !== -1) {
                        //     arrData[indx].Litres = '';
                        //     MessageBox.success(sMsg, {
                        //         title: "Information"
                        //     });
                        // } else if (sMsg.indexOf("Rate") !== -1) {
                        //     arrData[indx].Rates = '';
                        //     MessageBox.success(sMsg, {
                        //         title: "Information"
                        //     });
                        // }
                        arrData[indx].FuelClaim = '';
                    }
                    if (this.getView().getModel("BDELocalMDL").getProperty("/BDEExpenseTTotalAmt")) {
                        var stotalBDEExp = this.getView().getModel("BDELocalMDL").getProperty("/BDEExpenseTTotalAmt");
                        stotalClaimAmt = sTotal + parseFloat(stotalBDEExp);
                    } else {
                        stotalClaimAmt = sTotal;
                    }
                    this.getView().getModel("BDELocalMDL").setProperty("/FuelBillTotalAmt", (sTotal.toFixed(2)).toString());
                    this.getView().getModel("BDELocalMDL").setProperty("/TotalClaimAmt", (stotalClaimAmt.toFixed(2)).toString());
                }
            },

            //Delete Button - Fuel table
            _onDeleteFuelTabrow: function () {
                var arrData = [], arrSelectedPaths = [],
                    oModel = new JSONModel(), index, indx, arrDeleteRecs = [], arrFinalData = [], arrFilteredData = [],
                    sTotal = 0, stotalClaimAmt = 0;

                //calculate index of deleted row
                arrSelectedPaths = this.getView().byId("idFuelTable").getSelectedContextPaths();
                arrData = this.getView().byId("idFuelTable").getModel('FuelTabModel').getData();

                //removing the row
                for (index = 0; index < arrSelectedPaths.length; index++) {
                    arrFilteredData = arrData.filter(function (val, ind, res) {
                        return ind == parseInt(arrSelectedPaths[index].slice(1));
                    });
                    arrDeleteRecs.push(arrFilteredData[0]);
                }
                for (indx = 0; indx < arrDeleteRecs.length; indx++) {
                    arrData = arrData.filter(function (val, ind, res) {
                        return val.BillNo !== arrDeleteRecs[indx].BillNo;
                    });
                }
                oModel.setData(arrData);
                this.getView().byId("idFuelTable").setModel(oModel, 'FuelTabModel');
                
                //Re-calculating Fuel and Total Amount
                var ValidateFlag = false;
                if (arrData.length == 0) {
                    //Fuel table is made empty
                    this.getView().getModel("BDELocalMDL").setProperty("/FuelBillTotalAmt", (sTotal.toFixed(2)).toString());
                    if (this.getView().getModel("BDELocalMDL").getProperty("/BDEExpenseTTotalAmt")) {
                        var BDEtot = this.getView().getModel("BDELocalMDL").getProperty("/BDEExpenseTTotalAmt");
                        stotalClaimAmt = stotalClaimAmt + parseFloat(BDEtot);
                        this.getView().getModel("BDELocalMDL").setProperty("/TotalClaimAmt", (stotalClaimAmt.toFixed(2)).toString());
                    } else {
                        this.getView().getModel("BDELocalMDL").setProperty("/TotalClaimAmt", (stotalClaimAmt.toFixed(2)).toString());
                    }
                } else {
                    this.calculateFuelAmount(ValidateFlag);
                }
            },

            //upload Collection
            onChange: function (oEvent) {
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                // oEvent.getSource().removeAllItems(); // allowing multiple file upload
                
                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
                //  MessageToast.show("Event change triggered");
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();

                //files with same name - not allowed
                var uploadedFileNam = fileContent.name;
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (uploadedFileNam == UI_items[a].getFileName()) {
                        var msg = "Files cannot be uploaded with same name";
                        MessageBox.success(msg, {
                            title: "Information"
                        });
                        oEvent.getSource().removeItem(a);
                        return;
                    }
                }

                var obj = {
                    "FileContent": fileContent,
                    "FileID": Math.floor(Math.random() * 143143),
                };
                // oModelData.Attachments = []; // allowing multiple file upload
                oModelData.Attachments.push(obj);
            },

            onFileDeleted: function (oEvent) {
                MessageToast.show("Event fileDeleted triggered");
            },

            onStartUpload: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";

                var UI_items = oUploadCollection.getItems();
                var oModelData = this.getView().getModel("ProjectData").getData();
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
                var oModel = this.getView().getModel("ProjectData");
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
                    this.slug = sPernr + "|" + oModelData.Attachments[k].FileContent.name + "|" + sReqId;
                    var e = {
                        "x-csrf-token": this.token,
                        slug: this.slug
                    };
                    sap.ui.core.BusyIndicator.show(0);
                    jQuery.ajax({
                        type: "POST",
                        url: oServiceModel.sServiceUrl + "/AttachmentUploadSet",
                        headers: e,
                        cache: false,
                        contentType: false,
                        processData: false,
                        data: oModelData.Attachments[k].FileContent,
                        async: true,
                        success: function (e) {
                            p++;
                            // if (iLength === p) {
                                sap.ui.core.BusyIndicator.hide();
                                oModelData.Attachments = [];
                                // MessageToast.show("Uploaded successfully");
                            // }
                        },
                        error: function (e) {
                            sap.ui.core.BusyIndicator.hide();
                            var o = new DOMParser;
                            var a = o.parseFromString(e.responseText, "application/xml");
                            MessageToast.show(a.documentElement.textContent);
                            //d.getView().getModel("ProjectData").getData().Description = "";
                            d.getView().getModel("ProjectData").refresh(true);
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

            //Payload Attachment
            onAttachmentPress: function (oEvent) {
                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                //files with same name - not allowed
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var uploadedFileNam = fileContent.name;
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (uploadedFileNam == UI_items[a].getFileName()) {
                        var msg = "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                        MessageBox.success(msg, {
                            title: "Information"
                        });
                        oEvent.getSource().removeItem(a);
                        return;
                    }
                }

                sap.m.MessageToast.show("File Selected");
                // For Files to base64 string array-----
                //	var j = 0;
                //	var filedata = [];
                excelContent = [];
                that = this;
                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    // var viewId = this.getView().getId();
                    // var b = document.getElementById(viewId + "--UploadCollection");
                    //	b.addEventListener('change', handleFileSelect, false);
                    this.handleFileSelect(oEvent);
                } else {
                    //alert('The File APIs are not fully supported in this browser.');
                }
            },

            handleFileSelect: function (evt) {
                var ftype1;
                var filedata = [];
                var j = 0;
                //	var files = evt.target.files;
                var files = evt.getParameters().files;
                for (var i = 0; i < files.length; i++) {
                    var file = files[i];
                    var reader = new FileReader();
                    var Linum = j;
                    /*	var fname = files.item(name).name;
                        var fileName = files.item(name).name;
                        var ftype = files.item(name).type;*/
                    var fname = file.name;
                    var ftype = file.type;

                    if (ftype === "image/jpeg") {
                        ftype1 = ".JPG";
                    } else if (ftype === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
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
                            Fdata: base64
                        };
                        filedata.push(xfdata);
                        excelContent.push(filedata);
                        // aUploadedAtttachArray.push(xfdata);
                        var oModel = that.getView().getModel("ProjectData");
                        var oModelData = oModel.getData();
                        oModelData.Attachments.push(xfdata);
                    };
                    if (FileReader.prototype.readAsBinaryString === undefined) {
                        FileReader.prototype.readAsBinaryString = function (
                            fileData) {
                            var binary = "";
                            var pt = this;
                            var reader = new FileReader();
                            reader.onload = function (readerEvt) {
                                var bytes = new Uint8Array(
                                    reader.result);
                                var length = bytes.byteLength;
                                for (var i = 0; i < length; i++) {
                                    binary += String.fromCharCode(bytes[i]);
                                }
                                pt.content = binary;
                                $(pt).trigger('onload');
                            };
                            reader.readAsArrayBuffer(fileData);
                            excelContent.push(filedata);
                            //		var fileName = filedata[0].Fname;

                        };
                    }
                    reader.readAsBinaryString(file);
                    j = j + 1;

                }
            },

            // switch user - for others
            onPressSwitchUser: function() {
                if (!this._idOpenDialogSwitchUser) {
                    this._idOpenDialogSwitchUser = sap.ui.xmlfragment(
                        "zbreimbursement7in1.Fragment.SwitchUser", this);
                    this.getView().addDependent(this._idOpenDialogSwitchUser);
                }
                this._idOpenDialogSwitchUser.open();
            },

            onPressOKSwitchUser: function() {
                sOthersPerrn = sap.ui.getCore().byId("idOthersPerrn").getValue();
                // oGlobalModel = this.getView().getModel("oGlobalModel");
                // this.getView().getModel("oGlobalModel").setProperty("/OtherPernr", sOthersPerrn);
                if (sOthersPerrn.trim() !== "") {
                    // oModelData.OtherPerrn = sOthersPerrn;
                    // oModel.updateBindings(true);     
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    sap.ui.getCore().byId("idOthersPerrn").setValue("");
                    this._idOpenDialogSwitchUser.close();
                    this.resetPageData();
                } else {
                    MessageToast.show("Enter Employee Number");
                }
            },

            onPressSelfUser: function(oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    sOthersPerrn = "";
                    // oGlobalModel = this.getView().getModel("oGlobalModel");
                    // this.getView().getModel("oGlobalModel").setProperty("/OtherPernr", sOthersPerrn);
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.resetPageData();
                } else {
                    MessageToast.show("Already in self mode");
                }
            },

            resetPageData: function() {
                var oBackEndModel = this.getOwnerComponent().getModel("BDEOData");
                sap.ui.core.BusyIndicator.show();

                var aFilters = [];
                if (sOthersPerrn !== "") {
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOthersPerrn));
                } else {
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                }

                //Displaying Header details
                // oBackEndModel.read("/BDEHeadSet(Pernr='" + sPernr + "',OtherPernr='" + sOthersPerrn + "')", {
                oBackEndModel.read("/BDEHeadSet()", {
                    // urlParameters: {
                    // 	"$expand": "HeaderToAttachNav,HeaderToApprovNav,HeaderToMsgNav"
                    // },
                    filters: aFilters,
                    success: (this._fGetBDEHeadSuccess),
                    error: (this._fBackEndInvocationError)
                });
            },
        
            onPressCancelSwitchUser: function() {
                sap.ui.getCore().byId("idOthersPerrn").setValue("");
                this._idOpenDialogSwitchUser.close();
                // this.getView().byId("idSwtchUserBtn").setState(false);
            },

            //switch sections on details page
            onChangeSection: function (oEvent) {
                var oTitle = oEvent.getParameters().section._sInternalTitle;
                if (oTitle == "Create Request") {
                    this.getView().getModel("BDELocalMDL").setProperty("/SubmitVisible", true);
                }
                if (oTitle == "Claim History") {
                    this.getView().getModel("BDELocalMDL").setProperty("/SubmitVisible", false);
                }
            },

            //Select Month-Year Date
            _onMonthYearSelect: function (oEvent) {
                this.getView().getModel("BDELocalMDL").setProperty("/BDECreateReqVisible", true);
                this.getView().getModel("BDELocalMDL").setProperty("/BDEClaimHisVisible", false);
                this.getView().getModel("BDELocalMDL").setProperty("/SubmitVisible", true);
            },

            //Segmented Button - Create Request/Claim History
            _onCreateNewClaimORrefPres: function (oEvent) {
                var aSelectedKey = oEvent.getSource().getSelectedKey();
                if (aSelectedKey == "CreateNew") {
                    this.getView().getModel("BDELocalMDL").setProperty("/BDECreateReqVisible", false);
                    this.getView().getModel("BDELocalMDL").setProperty("/BDEClaimHisVisible", false);
                    this.getView().getModel("BDELocalMDL").setProperty("/SubmitVisible", false);
                    this.getView().getModel("BDELocalMDL").setProperty("/MonthYearVisible", true);
                }
                if (aSelectedKey == "History") {
                    this.getView().getModel("BDELocalMDL").setProperty("/BDECreateReqVisible", false);
                    this.getView().getModel("BDELocalMDL").setProperty("/BDEClaimHisVisible", true);
                    this.getView().getModel("BDELocalMDL").setProperty("/SubmitVisible", false);
                    this.getView().getModel("BDELocalMDL").setProperty("/MonthYearVisible", false);
                    this.getView().getModel("BDELocalMDL").setProperty("/MonthYearVal", "");
                }
            },

            //Submit button
            onPressSubmit: function () {
                var oBDEHeadData = {}, aBDEItemData = [], aFuelItemData = [],
                    index, arrData = [], atabData = [];

                //Req ID
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);
                sReqId = "BDE" + oDatTime + sPernr;

                //Header Data
                oBDEHeadData.Pernr = sPernr;
                oBDEHeadData.RequestId = sReqId;
                oBDEHeadData.ClaimType = "";
                oBDEHeadData.Name = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/Name");
                oBDEHeadData.Cadre = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/Cadre");
                oBDEHeadData.CadreDesignation = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/CadreDesignation");
                oBDEHeadData.Zzone = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/Zzone");
                oBDEHeadData.ZzoneText = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/ZzoneText");
                oBDEHeadData.Branch = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/Branch");
                oBDEHeadData.ZbranchText = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/ZbranchText");
                oBDEHeadData.Zposition = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/Zposition");
                oBDEHeadData.AvailBal = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/AvailBal");
                oBDEHeadData.Bdeeligibility = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/Bdeeligibility");
                oBDEHeadData.BdeAmtLastMonth = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/BdeAmtLastMonth");
                oBDEHeadData.FuelEligibility = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/FuelEligibility");
                oBDEHeadData.FuelExpBde = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/FuelExpBde");
                oBDEHeadData.AccountNo = this.getView().getModel("BDEHeaderLocalMDL").getProperty("/AccountNo");
                oBDEHeadData.TotalBdeAmt = this.getView().getModel("BDELocalMDL").getProperty("/BDEExpenseTTotalAmt");
                oBDEHeadData.TotalFuelAmt = this.getView().getModel("BDELocalMDL").getProperty("/FuelBillTotalAmt");

                //BDE Item Data
                aBDEItemData = this.getView().byId("idBDEExpenseTable").getModel('BDETabModel').getData();
                // oBDEHeadData.BDE_ExpenseItemSet = aBDEItemData;
                oBDEHeadData.HeaderToBDENav = aBDEItemData;

                //Fuel Item Data
                aFuelItemData = this.getView().byId("idFuelTable").getModel('FuelTabModel').getData();
                // oBDEHeadData.BDE_BillItemsSet = aFuelItemData;
                oBDEHeadData.HeaderToBillItemsNav = aFuelItemData;

                arrData = []; atabData = [], aBDEItemData = [], aFuelItemData = [];

                //Attachments
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";
                //Remove deleted Attachments
                var UI_items = oUploadCollection.getItems();
                var oModelData = this.getView().getModel("ProjectData").getData();
                if (oModelData.Attachments.length > 0) {
                    for (var i = 0; i < oModelData.Attachments.length; i++) {
                        var attachFound = false;
                        var oModelData_fileName = oModelData.Attachments[i].Fname;
                        for (var j = 0; j < UI_items.length; j++) {
                            if (oModelData.Attachments[i].Fname == UI_items[j].getFileName()) {
                                attachFound = true;
                            }
                        }
                        if (attachFound == false) {
                            oModelData.Attachments.splice(i, 1);
                        }
                    }
                }

                //final attachment list - to be pushed with payload
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var aFinalAttachArray = [];
                for (var k = 0; k < oModelData.Attachments.length; k++) {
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
                        Pernr: sPernr,
                        ReqId: sReqId,
                        CreateDate: oDate.toString(),
                        CreateTime: oTime.toString(),
                        AppName: "BDE",
                        FileName: oModelData.Attachments[k].Fname,
                        Value: oModelData.Attachments[k].Fdata,
                        MimeType: oModelData.Attachments[k].Ftype,
                        Priority: "",
                        Slart: ""
                    };
                    aFinalAttachArray.push(aAttachObj);
                }

                oBDEHeadData.HeaderToAttachmentsNav = aFinalAttachArray;

                var oBackEndModel = this.getOwnerComponent().getModel("BDEOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.create(
                "/BDEHeadSet", oBDEHeadData, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });

            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "201") {
                    // that.onStartUpload(); //upload Attachment 
                    sap.m.MessageToast.show("Request Submitted and sent for approval");
                    that.onPressCancel(); //clearing the fields, post submission
                    // that.onSetDependentJsonModel();
                    // that.getOwnerComponent().getRouter().navTo("RouteView1");
                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }

            },

            //cancel button
            onPressCancel: function () {
                this._onInitAppData();

                var sTotal = 0;
                this.getView().getModel("BDELocalMDL").setProperty("/BDEExpenseTTotalAmt", (sTotal.toFixed(2)).toString());
                this.getView().getModel("BDELocalMDL").setProperty("/FuelBillTotalAmt", (sTotal.toFixed(2)).toString());
                this.getView().getModel("BDELocalMDL").setProperty("/TotalClaimAmt", (sTotal.toFixed(2)).toString());

                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                oModelData.Attachments = [];
            }
            
		});
	});