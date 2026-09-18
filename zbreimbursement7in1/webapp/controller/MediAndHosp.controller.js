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
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageBox, Dialog, Label, Text, Input, Button, MobileLibrary, UploadCollectionParameter) {
        "use strict";
        var that, MediAndHospLocalMDL, oGlobalModel, Ousernum;
        return Controller.extend("zbreimbursement7in1.controller.MediAndHosp", {
            onInit: function () {
                that = this;
                MediAndHospLocalMDL = new JSONModel([]);
                this.getView().setModel(MediAndHospLocalMDL, "MediAndHospLocalMDL");
                MediAndHospLocalMDL.setSizeLimit("10000");

                // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MediAndHospLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("MediAndHospLocalMDL").setProperty("/exitFullScreen", false);

                var oHosremModel = new sap.ui.model.json.JSONModel();
                oHosremModel.setData([{
                    "Sno": "001",
                    "depent": "",
                    "depentname": "",
                    "Billno": "",
                    "billtype": "",
                    "billdate": "",
                    "Billamount": "",
                    "Doctor": "",
                    "Hospital": "",
                    "Camount": "",
                    "Attachment": "",
                    "depenttxt": ""

                }]);
                this.getView().setModel(oHosremModel, "oHosremModel");

                var oHistoryModel = new sap.ui.model.json.JSONModel();
                oHistoryModel.setData([]);
                this.getView().setModel(oHistoryModel, "oHistoryModel");

                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");
                var relJSONModel = new sap.ui.model.json.JSONModel();
                var Localdata = {
                    "Data": [{
                        "text": "Self",
                        "key": "Self"
                    }, {
                        "text": "Father",
                        "key": "Father"
                    }, {
                        "text": "Mother",
                        "key": "Mother"
                    }, {
                        "text": "Spouse",
                        "key": "Spouse"
                    }, {
                        "text": "Child",
                        "key": "Child"
                    }

                    ],
                    "ClaimType": [{
                        "text": "Medicine",
                        "key": "Medicine"
                    }, {
                        "text": "Hospitalization",
                        "key": "Hospitalization"
                    }, {
                        "text": "Diagnostic",
                        "key": "Diagnostic"
                    }, {
                        "text": "Consulation",
                        "key": "Consulation"
                    }

                    ]
                };
                relJSONModel.setData(Localdata);
                this.getView().setModel(relJSONModel, "relModel");


            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                // oGlobalModel = this.getView().getModel("oGlobalModel");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("MediAndHospLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("MediAndHospLocalMDL").setProperty("/exitFullScreen", true);
                // this.getOwnerComponent().getRouter().navTo("tourReq");
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("MediAndHospLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("MediAndHospLocalMDL").setProperty("/exitFullScreen", false);

            },
            onAfterRendering: function () {
                this.custattacharray = [];
                var oDependentModel = new sap.ui.model.json.JSONModel();
                oDependentModel.setData([]);
                this.getView().setModel(oDependentModel, "oDependentModel");

                var SalAdvCreateLocalMDL = new sap.ui.model.json.JSONModel();
                SalAdvCreateLocalMDL.setData([]);
                this.getView().setModel(SalAdvCreateLocalMDL, "SalAdvCreateLocalMDL");
                SalAdvCreateLocalMDL.setSizeLimit("10000");

                var DateModel = new sap.ui.model.json.JSONModel();
                DateModel.setData([]);
                this.getView().setModel(DateModel, "DateModel");

                var date = new Date();
                var Count = "12";
                var datecount = date.getMonth() + 1;
                var acount = (Count - (Count - datecount)) - 1;

                this.getView().getModel("DateModel").setProperty("/minDateMonthYr", new Date(date.getFullYear() - 1, date.getMonth() - acount, '01'));
                this.getView().getModel("DateModel").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth(), date.getDate()));
                //this.byId("idCurrentbillDate").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth(), '01')); //setting initial focus at start to override default current selected Date/Month behavior

                var self = this;
                this._loadData(self);
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var Pfno = fnGetuser.substring(2, 7);
                }
                else {
                    var Pfno = "16858";
                }
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss"
                });
                var reqKey = oDateTimeInstance.format(new Date());

                this.RequestId = "HOS" + reqKey + Pfno;
                this.onHistorydata(Pfno);

            },
            onHistorydata: function (Pfno) {
                var filters = [];
                var user = Pfno;
                filters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, user));
                this.getView().getModel("HospitalModel").read("/HospitalHeadSet", {
                    filters: filters,
                    success: function (oData, response) {
                        this.getView().getModel("oHistoryModel").setData(oData.results);
                    }.bind(this),
                    error: function (error, response) {

                    }.bind(this)

                });
            },
            _loadData: function (self) {
                Ousernum = "";
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var Pfno = fnGetuser.substring(2, 7);
                }
                else {
                    // var Pfno = "16858";
                }
                var reqid = "";
                var OtherPern = "";
                var selDate = "";
                this.HeaderArray = [];
                this._onGetdependecedetails(Pfno);
                this.getView().getModel("HospitalModel").read("/HospitalHeadSet(RequestId='" + reqid + "',ClaimDate='" + selDate + "',PfNo='" + Pfno + "',OtherPernr='" + OtherPern + "')", {
                    success: function (oData, response) {
                        this.HeaderArray.push(oData);
                        this.getView().byId("idEmpApptext").setText("Name :" + oData.Name);
                        this.getView().byId("idEmpApptextsnapped").setText(oData.Name);
                        this.getView().byId("idempAppId").setText(Number(oData.PfNo).toString());
                        this.getView().byId("idBankBranchCode").setText(oData.ZbranchText + " (" + oData.Branch + ")");
                        this.getView().byId("idDesignation").setText(oData.CadreText);
                        this.getView().byId("idZone").setText(oData.ZzoneText + " (" + oData.Zzone + ")");
                        this.getView().byId("idAccount").setText(oData.AccountNo);
                        if (oData.Retiree === "Yes") {
                            this.getView().byId("idretireetxt").setText("Yes");
                        } else {
                            this.getView().byId("idretireetxt").setText("No");
                        }

                    }.bind(this),
                    error: function (error, response) {
                        var data = JSON.parse(error.responseText);
                        var Mssg = data.error.message.value;
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            Mssg, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                    }.bind(this)

                });
            },
            handleChange: function (oEvent) {
                var curdate = new Date();
                var Count = "12";
                var datecount = curdate.getMonth() + 1;
                var acount = (Count - (Count - datecount)) - 1;
                var selDate = oEvent.getSource().getValue();
                var date = this.getView().byId("idCurrentbillDate").getDateValue();
                var selMonth = this.getView().byId("idCurrentbillDate").getDateValue().getMonth();
                this.getView().getModel("SalAdvCreateLocalMDL").setProperty("/minDateMonthYr", new Date(curdate.getFullYear() - 1, curdate.getMonth() - acount, '01'));

                this.getView().getModel("SalAdvCreateLocalMDL").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1));

                this.byId("idCurrentbillDate").setInitialFocusedDateValue(new Date(curdate.getFullYear(), curdate.getMonth(), curdate.getDate()));
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var pfnum = fnGetuser.substring(2, 7);
                } else {
                    //var pfnum = this.getView().byId("idempAppId").getText();
                    var pfnum = "16858";
                }
                var RequestId = "";
                this.getView().getModel("HospitalModel").read("/HospitalHeadSet(RequestId='" + RequestId + "',ClaimDate='" + selDate + "',PfNo='" + pfnum + "',OtherPernr='" + Ousernum + "')", {

                    success: function (oData, response) {
                        this.getView().byId("idretireelbl").setVisible(true);
                        this.getView().byId("idretireetxt").setVisible(true);
                        this.getView().byId("idHosreimbershpanel").setVisible(true);
                        this.getView().byId("idAttachpanel").setVisible(true);
                        this.getView().byId("idtotflexbox").setVisible(true);
                        this.getView().byId("idCurrentbillDate").setEditable(false);
                    }.bind(this),
                    error: function (error, response) {
                        this.getView().byId("idCurrentbillDate").setEditable(true);
                        this.getView().byId("idretireelbl").setVisible(false);
                        this.getView().byId("idretireetxt").setVisible(false);
                        this.getView().byId("idHosreimbershpanel").setVisible(false);
                        this.getView().byId("idAttachpanel").setVisible(false);
                        var data = JSON.parse(error.responseText);
                        var Mssg = data.error.message.value;
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            Mssg, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                    }.bind(this)

                });

                // var date = oEvent.getSource().getValue();

            },
            _onGetdependecedetails: function (pfnum) {

                var filters = [];
                filters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, pfnum));
                this.getView().getModel("HospitalModel").read("/Dependent_nameSet", {
                    filters: filters,
                    success: function (oData, response) {
                        this.getView().getModel("oDependentModel").setData(oData.results);
                    }.bind(this),
                    error: function (error, response) {
                        debugger;
                    }.bind(this)

                });
            },
            _onGetDetails: function (oUser) {
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var Pfno = fnGetuser.substring(2, 7);
                }
                else {
                    // var Pfno = "16858";
                }
                var reqid = "";
                var selDate = "";
                var OtherPernr = oUser;
                this.HeaderArray = [];
                this.getView().getModel("HospitalModel").read("/HospitalHeadSet(RequestId='" + reqid + "',ClaimDate='" + selDate + "',PfNo='" + Pfno + "',OtherPernr='" + OtherPernr + "')", {
                    success: function (oData, response) {
                        // this.HeaderArray.push(oData);
                        this.getView().byId("idEmpApptext").setText("Name :" + oData.Name);
                        this.getView().byId("idEmpApptextsnapped").setText(oData.Name);
                        this.getView().byId("idempAppId").setText(Number(oData.PfNo).toString());
                        this.getView().byId("idBankBranchCode").setText(oData.ZbranchText + " (" + oData.Branch + ")");
                        this.getView().byId("idDesignation").setText(oData.CadreText);
                        this.getView().byId("idZone").setText(oData.ZzoneText + " (" + oData.Zzone + ")");
                        this.getView().byId("idAccount").setText(oData.AccountNo);

                    }.bind(this),
                    error: function (error, response) {
                        var data = JSON.parse(error.responseText);
                        var Mssg = data.error.message.value;
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            Mssg, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                    }.bind(this)

                });
            },
            onNavigate: function (oEvent) {
                var SelText = oEvent.getParameters().section.getTitle();
                var datevalue = this.getView().byId("idCurrentbillDate").getValue();
                if (SelText === "Medical and Hospital Reimbursement") {
                    this.getView().byId("idBtnSubmit").setVisible(true);
                    this.getView().byId("idBtnCancel").setVisible(true);
                    if (datevalue) {
                        this.getView().byId("idAttachpanel").setVisible(true);
                        this.getView().byId("idClimeTable").setVisible(false);
                        this.getView().byId("iddateflexbox").setVisible(true);
                        this.getView().byId("idretireelbl").setVisible(true);
                        this.getView().byId("idretireetxt").setVisible(true);
                        this.getView().byId("idHosreimbershpanel").setVisible(true);
                    } else {

                        this.getView().byId("idClimeTable").setVisible(false);
                        this.getView().byId("iddateflexbox").setVisible(true);
                    }

                } else {
                    this.getView().byId("idClimeTable").setVisible(true);
                    this.getView().byId("iddateflexbox").setVisible(false);
                    this.getView().byId("idretireelbl").setVisible(false);
                    this.getView().byId("idretireetxt").setVisible(false);
                    this.getView().byId("idHosreimbershpanel").setVisible(false);
                    this.getView().byId("idAttachpanel").setVisible(false);
                    this.getView().byId("idBtnSubmit").setVisible(false);
                    this.getView().byId("idBtnCancel").setVisible(false);

                    if (sap.ushell) {
                        var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                        var Pfno = fnGetuser.substring(2, 7);
                    }
                    else {
                        var Pfno = "16858";
                    }
                    var filters = [];
                    var user = Pfno;
                    filters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, user));
                    this.getView().getModel("HospitalModel").read("/HospitalHeadSet", {
                        filters: filters,
                        success: function (oData, response) {
                            this.getView().getModel("oHistoryModel").setData(oData.results);
                        }.bind(this),
                        error: function (error, response) {

                        }.bind(this)

                    });
                }
            },
            onStatuschange: function (oEvent) {
                if (oEvent === "A") {
                    return "Approved"
                }
                if (oEvent === "R") {
                    return "Rejected"
                }
                if (oEvent === "P") {
                    return "Pending"
                }
            },

            handleCloseAttachments: function () {
                var oUploadCollection = sap.ui.core.Fragment.byId("Attach", "UploadCollection");
                oUploadCollection.setValue("");
                this._AttacmentDialog.close();
            },
            handleSaveAttachments: function (oEvent) {
                debugger;
                var Pfno = this.getView().byId("idempAppId").getText();
                // var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                //     pattern: "yyyyMMddHHmmss"
                // });
                // var reqKey = oDateTimeInstance.format(new Date());

                // this.RequestId = "HOS" + reqKey + Pfno;

                this.custattacharray.push({
                    "path": this.path

                })
                var oUploadCollection = sap.ui.core.Fragment.byId("Attach", "UploadCollection");
                var Data = oUploadCollection.FUEl.files[0];
                var array = [];
                array.push(Data);
                var pernr = this.getView().byId("idempAppId").getText();
                var reqKey = this.RequestId;
                var depnt = this.dependent;
                array[0].pernr = pernr;
                array[0].depnt = depnt;
                array[0].ReqId = reqKey;
                array[0].CreateDate = array[0].lastModifiedDate;
                array[0].FileName = array[0].name;
                array[0].Size = array[0].size;
                array[0].MimeType = array[0].type;
                array[0].CreateTime = reqKey;
                array[0].AppName = array[0].name;
                array[0].Value = pernr;
                var data = JSON.parse(JSON.stringify(array));
                var jmodel = this.getView().getModel("AttachModel").getData();
                jmodel.push(array[0]);
                this.getView().getModel("AttachModel").setData(jmodel);
                oUploadCollection.setValue("");
                this._AttacmentDialog.close();
                this.getView().getModel("oHosremModel").setProperty(this.path + "/Attachment", "true");
            },
            _iTemValidation: function () {
                var itemMessages = "";
                var NEWLINE = "\r\n";
                var items = this.getView().getModel("oHosremModel").getData();
                for (var i in items) {
                    var currItem = items[i];
                    //  if(currItem.billtype === "02"){
                    //    if(currItem.Doctor === ""){  
                    //     itemMessages = itemMessages + "Item - " + (parseInt(i) + 1) + " -Please Enter Doctor Name" + NEWLINE;
                    //  }
                    //  if(currItem.Hospital === ""){  
                    //     itemMessages = itemMessages + "Item - " + (parseInt(i) + 1) + " -Please Enter Hospital Name" + NEWLINE;
                    //  }
                    // }
                    if (currItem.depent === "") {
                        itemMessages = itemMessages + "Item - " + (parseInt(i) + 1) + " -Please Enter Self/Dependant" + NEWLINE;
                    }
                    if (currItem.Billno === "") {
                        itemMessages = itemMessages + "Item - " + (parseInt(i) + 1) + " -Please Enter Bill Number" + NEWLINE;
                    }
                    if (currItem.billtype === "") {
                        itemMessages = itemMessages + "Item - " + (parseInt(i) + 1) + " -Please Enter Bill Type" + NEWLINE;
                    }
                    if (currItem.billdate === "") {
                        itemMessages = itemMessages + "Item - " + (parseInt(i) + 1) + " -Please Enter Bill Date" + NEWLINE;
                    }
                    if (currItem.Billamount === "") {
                        itemMessages = itemMessages + "Item - " + (parseInt(i) + 1) + " -Please Enter Bill Amount" + NEWLINE;
                    }
                    if (currItem.Attachment === "") {
                        itemMessages = itemMessages + "Item - " + (parseInt(i) + 1) + " -Please Add Attachment" + NEWLINE;
                    }
                }
                return itemMessages;
            },
            onPressSubmit: function () {
                debugger;
                var itemresult = this._iTemValidation();
                if (itemresult === "") {
                    var attachdata = this.getView().getModel("AttachModel").getData();
                    var oServiceModel = this.getView().getModel("HospitalModel");
                    if (attachdata.length > 0) {
                        for (var i in attachdata) {
                            this.slug = attachdata[i].pernr + "|" + attachdata[i].ReqId + "|" + attachdata[i].FileName + "|" + attachdata[i].depnt;
                            var e = {
                                "x-csrf-token": oServiceModel.getSecurityToken(),
                                slug: this.slug
                            }

                            jQuery.ajax({

                                type: "POST",

                                url: oServiceModel.sServiceUrl + "/AttachmentSet",

                                headers: e,

                                cache: false,

                                contentType: false,

                                processData: false,

                                data: attachdata[i],

                                async: true,

                                success: function (oData, response) {

                                },
                                error: function (error, response) {

                                }

                            })
                        }
                        this.onSubitData();
                    } else {
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            "Please Upload Attachment", {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                    }
                } else {
                    var oDialog = new sap.m.Dialog({
                        title: 'Error',
                        type: 'Message',
                        state: 'Error',
                        draggable: true,
                        resizable: true,
                        content: new sap.m.Text({
                            text: itemresult
                        }),
                        beginButton: new sap.m.Button({
                            type: sap.m.ButtonType.Emphasized,
                            text: 'OK',
                            press: function () {
                                oDialog.close();
                            }
                        }),
                        afterClose: function () {
                            oDialog.destroy();
                        }
                    });

                    oDialog.open();
                }
            },
            handleDependentchange: function (oEvent) {
                var Selkey = oEvent.getSource().getSelectedKey();
                var Stext = oEvent.getSource().getSelectedItem().getText();
                var Path = oEvent.getSource().getBindingContext("oHosremModel").getPath();
                var Modeldata = oEvent.getSource().getModel("oDependentModel").getData();
                this.getView().getModel("oHosremModel").setProperty(Path + "/depent", Selkey);
                this.getView().getModel("oHosremModel").setProperty(Path + "/depenttxt", Stext);
                for (var i in Modeldata) {
                    if (Modeldata[i].Subkey === Selkey) {
                        this.getView().getModel("oHosremModel").setProperty(Path + "/depentname", Modeldata[i].DepName);
                    }
                }
            },
            handleBilltypechange: function (oEvent) {
                var Selkey = oEvent.getSource().getSelectedKey();
                var Path = oEvent.getSource().getBindingContext("oHosremModel").getPath();
                this.getView().getModel("oHosremModel").setProperty(Path + "/billtype", Selkey);
            },
            onSubitData: function () {
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMdd",
                });
                var pfno = this.getView().byId("idempAppId").getText();
                var TableData = this.getView().getModel("oHosremModel").getData();
                var date = this.getView().byId("idCurrentbillDate").getValue();
                // var Claimdate1 = oFormatDate.format(date);
                this.newdatevalue = new Date();
                if (TableData.length > 0) {
                    this.getView().byId("idBtnSubmit").setEnabled(false);
                    this.HeaderArray[0].RequestId = this.RequestId;
                    this.HeaderArray[0].ClaimDate = date;
                    var Totamount = this.getView().byId("idtotinput").getValue();
                    this.HeaderArray[0].ClaimAmount = Totamount;
                    var Results = [];
                    for (var i in TableData) {
                        Results.push({
                            "SrNo": TableData[i].Sno,
                            "RequestId": this.RequestId,
                            "Dependant": TableData[i].depent,
                            "PfNo": pfno,
                            "DependantName": TableData[i].depentname,
                            "BillNo": TableData[i].Billno,
                            "BillType": TableData[i].billtype,
                            "BillDate": TableData[i].billdate,
                            "BillAmount": TableData[i].Billamount,
                            "Doctor": TableData[i].Doctor,
                            "Hospital": TableData[i].Hospital,

                        });

                    }
                    this.HeaderArray[0].HeadToItemNav = {
                        "results": Results

                    };
                    var oEntry = {
                        "d": this.HeaderArray[0]
                    };

                    var oModel = this.getView().getModel("HospitalModel");
                    oModel.setUseBatch(false);
                    var busy = new sap.m.BusyDialog();
                    busy.open();
                    oModel.create("/HospitalHeadSet", oEntry, {
                        success: function (oData, response) {
                            oModel.setUseBatch(true);
                            busy.close();
                            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                            sap.m.MessageBox.success(
                                this.RequestId + " Successfully Submitted", {
                                styleClass: bCompact ? "sapUiSizeCompact" : ""
                            }
                            );
                            this.getView().byId("idCurrentbillDate").setValue("");
                            this.getView().byId("idtotinput").setValue("");
                            this.getView().byId("idAttachpanel").setVisible(false);
                            // this.getView().byId("idclimeHispanel").setVisible(false);
                            this.getView().byId("idHosreimbershpanel").setVisible(false);
                            this.getView().byId("idtotflexbox").setVisible(false);
                            this.getView().byId("idretireelbl").setVisible(false);
                            this.getView().byId("idretireetxt").setVisible(false);
                            this.getView().byId("idCurrentbillDate").setEditable(true);
                            this.getView().getModel("oHosremModel").setData([]);
                            this.getView().getModel("AttachModel").setData([]);
                            var Pfno = this.getView().byId("idempAppId").getText();
                            this.getView().byId("idBtnSubmit").setEnabled(true);
                            this.custattacharray = [];
                            var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                                pattern: "yyyyMMddHHmmss"
                            });
                            var reqKey = oDateTimeInstance.format(this.newdatevalue);

                            this.RequestId = "HOS" + reqKey + Pfno;
                            this.onHistorydata(this.HeaderArray[0].PfNo);

                        }.bind(this),
                        error: function (oError) {
                            busy.close();
                            that.getView().byId("idBtnSubmit").setEnabled(false);
                            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                            var sMessage = JSON.parse(oError.responseText).error.message.value;
                            sap.m.MessageBox.error(
                                sMessage, {
                                styleClass: bCompact ? "sapUiSizeCompact" : ""
                            }
                            );

                        }.bind(this)
                    });
                } else {
                    that.getView().byId("idBtnSubmit").setEnabled(false);
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Enter the Required Data", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                }
            },
            onPressCancel: function () {
                var Pfno = this.getView().byId("idempAppId").getText();
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss"
                });
                var reqKey = oDateTimeInstance.format(new Date());

                this.RequestId = "HOS" + reqKey + Pfno;

                this.getView().byId("idCurrentbillDate").setValue("");
                this.getView().byId("idtotinput").setValue("");
                this.getView().byId("idCurrentbillDate").setEditable(true);
                this.getView().byId("idAttachpanel").setVisible(false);
                // this.getView().byId("idclimeHispanel").setVisible(false);
                this.getView().byId("idHosreimbershpanel").setVisible(false);
                this.getView().byId("idtotflexbox").setVisible(false);
                this.getView().byId("idretireelbl").setVisible(false);
                this.getView().byId("idretireetxt").setVisible(false);
                this.getView().getModel("oHosremModel").setData([]);
                this.getView().getModel("AttachModel").setData([]);
                this.OnaddItem();
                this.custattacharray = [];
            },

            onCurrencychange: function (oEvent) {
                var regex = /^[0-9., ]+$/;
                var oInput = oEvent.getSource();
                var oInputValue = oEvent.getSource().getValue();
                if (regex.test(oInputValue)) {
                    var selectedValues = this.getView().byId("idHosremTable").getItems();
                    if (selectedValues.length > 0) {
                        var totalNetValue = 0;
                    }
                    for (var i = 0; i < selectedValues.length; i++) {
                        var selectedObject = selectedValues[i].getBindingContext("oHosremModel").getObject();
                        if (selectedValues.length === 1) {
                            totalNetValue = parseFloat(totalNetValue) + parseFloat(selectedObject.Billamount.toString().replace(/\,/g, ""));
                        } else {
                            totalNetValue = parseFloat(totalNetValue) + parseFloat(selectedObject.Billamount.toString().replace(/\,/g, ""));


                        }

                    }
                    this.getView().byId("idtotinput").setValue(totalNetValue);
                } else {
                    oInput.setValue("0.00");
                }
            },
            OndeleteItem: function () {
                var selActData = this.getView().byId("idHosremTable").getSelectedItem().getBindingContext("oHosremModel").getPath().split("/")[1];
                var accModel = this.getView().getModel("oHosremModel");
                var accData = accModel.getData();
                accData.splice(selActData, 1);
                this.getView().getModel("oHosremModel").setData(accData);
                var acctModel = this.getView().getModel("AttachModel");
                var acctModel = acctModel.getData();
                for (var i in this.custattacharray) {
                    var path = this.custattacharray[i].path.split("/")[1];
                    if (selActData === path) {
                        acctModel.splice(i, 1);
                        this.getView().getModel("AttachModel").setData(acctModel);
                        this.custattacharray.splice(i, 1);
                    }


                }

                var selectedValues = this.getView().byId("idHosremTable").getItems();
                if (selectedValues.length > 0) {
                    var totalNetValue = 0;
                }
                for (var i = 0; i < selectedValues.length; i++) {
                    var selectedObject = selectedValues[i].getBindingContext("oHosremModel").getObject();
                    if (selectedValues.length === 1) {
                        totalNetValue = parseFloat(totalNetValue) + parseFloat(selectedObject.Billamount.toString().replace(/\,/g, ""));
                    } else {
                        totalNetValue = parseFloat(totalNetValue) + parseFloat(selectedObject.Billamount.toString().replace(/\,/g, ""));


                    }

                }
                this.getView().byId("idtotinput").setValue(totalNetValue);
                var AppModeldata = this.getView().getModel("oHosremModel").getData();
                var data = [];
                for (var i in AppModeldata) {
                    AppModeldata[i].Sno = ("00" + (parseInt(i) + 1)).slice(-3);
                    data.push(AppModeldata[i]);
                }
                this.getView().getModel("oHosremModel").setData(data);
            },
            handleDeleteattachments: function (oEvent) {
                var path = oEvent.getParameters().listItem.getBindingContext("AttachModel").getPath();
                var Data = this.getView().getModel("oHosremModel").getData();
                var Deletedvalue = oEvent.getParameters().listItem.getBindingContext("AttachModel").getObject().depnt;
                var selActData = oEvent.getParameters().listItem.getBindingContext("AttachModel").getPath().split("/")[1];
                var accModel = this.getView().getModel("AttachModel");
                var accData = accModel.getData();
                accData.splice(selActData, 1);
                this.getView().getModel("AttachModel").setData(accData);
                this.getView().getModel("oHosremModel").setProperty(this.custattacharray[selActData].path + "/Attachment", "");
                this.custattacharray.splice(selActData, 1);
                for (var i in this.custattacharray) {

                    this.getView().getModel("oHosremModel").setProperty(this.custattacharray[i].path + "/Attachment", "true");
                }

            },
            onAttachsubmit: function (oEvent) {
                debugger;
                this.dependent = oEvent.getSource().getBindingContext("oHosremModel").getObject().depenttxt;
                this.path = oEvent.getSource().getBindingContext("oHosremModel").getPath();
                var Atachflag = this.getView().getModel("oHosremModel").getProperty(this.path).Attachment;
                if (Atachflag === "true") {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Allow only one Attachment", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                    return;
                }
                if (this.dependent) {
                    if (!this._AttacmentDialog) {
                        this._AttacmentDialog = sap.ui.xmlfragment("Attach",
                            "zbreimbursement7in1.Fragment.CustomAttachments",
                            this
                        );
                        this.getView().addDependent(this._AttacmentDialog);
                    }
                    this._AttacmentDialog.open();
                } else {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please select Self/Dependant", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                }
            },
            OnaddItem: function () {
                var Model = this.getView().getModel("oHosremModel").getData();
                var lenghth = Model.length;
                debugger;
                Model.push({
                    "Sno": ("00" + (parseInt(lenghth) + 1)).slice(-3),
                    "depent": "",
                    "depentname": "",
                    "Billno": "",
                    "billtype": "",
                    "billdate": "",
                    "Billamount": "",
                    "Doctor": "",
                    "Hospital": "",
                    "Camount": "",
                    "Attachment": "",
                    "depenttxt": ""

                });
                this.getView().getModel("oHosremModel").setData(Model);
            },
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },
            onPressSwitchUser: function () {
                // var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                //   var sPernr = fnGetuser.substring(2, 7);
                //var User = "99999999";

                var self = this;
                var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: oResourceBundle.getText("SwitchUser"),
                    type: 'Message',
                    content: [
                        new Label({
                            text: oResourceBundle.getText("EmployeeNumber"),
                            labelFor: 'SwitchDialogTextarea',
                            required: true
                        }),
                        new Input('SwitchDialogTextarea', {
                            width: '100%',
                            maxLength: 6,
                            showExceededText: true
                        })
                    ],
                    beginButton: new Button({
                        //type: MobileLibrary.ButtonType.Accept,
                        text: oResourceBundle.getText("Ok"),
                        press: function () {
                            self._sAprComments = sap.ui.getCore().byId('SwitchDialogTextarea').getValue();
                            var oUser = self._sAprComments;
                            if (self._sAprComments.trim() === "") {
                                sap.ui.getCore().byId('SwitchDialogTextarea').setValueState("Error");
                            } else {
                                sap.ui.getCore().byId('SwitchDialogTextarea').setValueState("None");
                                oDialog.close();
                                Ousernum = oUser;
                                self._onGetDetails(oUser);

                            }
                        }
                    }),
                    endButton: new Button({
                        text: oResourceBundle.getText("cancel"),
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
            onPressSelfUser: function () {
                this._loadData();
            }

        });
    });