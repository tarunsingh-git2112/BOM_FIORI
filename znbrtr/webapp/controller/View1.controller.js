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

        return BaseController.extend("znbrtr.controller.View1", {
            formatter: formatter,
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("View1").attachPatternMatched(this._onObjectMatched, this);
            },
            _onObjectMatched: function () {
                // URL Restrictions for out of BOM Network
                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                        title: "Error",
                    });
                    this.getView().byId("idOthersSwitchUserBtn").setVisible(false);
                    this.getView().byId("idSelfSwitchUserBtn").setVisible(false);
                    this.getView().byId("idSubmit").setVisible(false);
                    this.getView().byId("idCancel").setVisible(false);
                    this.getView().byId("idReqCancel").setVisible(false);
                    return;
                }
                var oModel = new JSONModel([]);
                this.getView().setModel(oModel, "oReqModel");
                var localModel = new JSONModel([]);
                this.getView().setModel(localModel, "localModel");
                var HCancelModel = new JSONModel([]);
                this.getView().setModel(HCancelModel, "HCancelModel");
                this._fnAPICall("");
                // this._validateUser(); //password fn
            },

            //Passwordd fn
            // _validateUser: function () {
            //     if (!this._ValidateDialog) {
            //         this._ValidateDialog = sap.ui.xmlfragment(
            //             "zfcasttransfer.Fragment.Auth",
            //             this
            //         );
            //         this.getView().addDependent(this._ValidateDialog);
            //     }
            //     this._ValidateDialog.open();
            // },

            // Password fn
            // onPressPassword: function () {
            //     var Enteredvalue = sap.ui.getCore().byId('idpassword').getValue();
            //         var PW = "TRA@REQ";
            //         if (Enteredvalue === PW) {
            //             this._ValidateDialog.close();
            //             sap.ui.getCore().byId('idpassword').setValueState("None");
            //             sap.ui.getCore().byId('idpassword').setValue("");
            //         } else {
            //             sap.ui.getCore().byId('idpassword').setValue("");
            //             sap.ui.getCore().byId('idpassword').setValueState("Error");
            //         }
            // },



            _fnAPICall: function (sParam) {
                var sPernr, sKey;
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (fnGetuser !== 'DEFAULT_USER') {
                        sPernr = fnGetuser.substr(1, fnGetuser.length);
                    } else
                        // sPernr = "35236";
                        sPernr = "32791"; //Officer
                    // sPernr = "12070"; //Awardstaff 

                }
                else {
                    // sPernr = "35236";
                    // sPernr = "15440"; //Officer
                    // sPernr = "12070"; //Awardstaff                
                }

                if (sParam !== "") {
                    sPernr = sParam;
                }
                sKey = this.getOwnerComponent().getModel().createKey("/HEADERSet", {
                    "RequestId": '',
                    "Pernr": sPernr,
                    "NewBranch": 'X',
                    "AdmReq": '',
                });
                this.getView().setBusy(true);
                this.getOwnerComponent().getModel().read(sKey, {
                    urlParameters: {
                        "$expand": 'ClaimHistorySet'
                    },
                    success: function (oData, response) {
                        debugger;
                        this.getView().setBusy(false);
                        if (oData.Error.length > 0) {
                            MessageBox.error(oData.Error);
                        }
                        oData.ClaimHistorySet.results = oData.ClaimHistorySet.results.filter(function (row) {
                            if (row.RequestId.includes("NB") === true) {
                                // oData.ClaimHistorySet.results.push(row);
                                return row;
                            }
                        });
                        this.getView().getModel("oReqModel").setProperty("/", oData);
                        this.getView().getModel("oReqModel").refresh(true);
                        this.onSelectApptype();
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
            _fnDisplayOtherPernr: function (otherUser) {
                this._fnAPICall(otherUser);
            },

            onPressSelfUser: function () {
                this.getView().byId("idReasonD").setValue("");
                this._fnAPICall("");
            },

            //New change 04.04.2023 dropdown
            onSelectApptype: function () {
                if (this.getView().byId("idAptype").getSelectedKey() === "Modified") {
                    this.getView().byId("idAtreqid").setVisible(true);
                }
                else {
                    this.getView().byId("idAtreqid").setVisible(false);
                }
            },

            //Atachaments
            onBeforeUploadStarts: function (oEvent) {
                var oModel = this.getView().getModel("oReqModel");
                var sPernr = oModel.getProperty("/Pernr");
                var oCustomHeaderToken, oCustomHeaderString,
                    sCSRFToken = this.getOwnerComponent().getModel().getSecurityToken(),
                    oFileName = oEvent.getParameter("fileName");
                oCustomHeaderToken = new UploadCollectionParameter({
                    name: "X-CSRF-Token",
                    value: sCSRFToken
                });
                oCustomHeaderString = new UploadCollectionParameter({
                    name: "slug",
                    value: sPernr + "|" + this.getView().getModel("localModel").getProperty("/RequestId") + "|" + oFileName
                });
                oEvent.getParameters().addHeaderParameter(oCustomHeaderString);
                oEvent.getParameters().addHeaderParameter(oCustomHeaderToken);
                //         this.handleFileSelect(oEvent);

            },

            _uploadAttachments: function (sReqID, sPernr) {
                var that = this,
                    oFlag = 0,
                    sID = this.getView().byId("UploadCollection");
                //sID.setUploadUrl();
                this.getView().setBusy(true);
                sID.attachUploadComplete(function (data) {
                    oFlag++;
                    that.getView().setBusy(false);
                    if (oFlag === 1) {
                        if (data.mParameters.files[0].status >= 400) {
                            var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                            sap.m.MessageBox.success("Request: " + sReqID + " submitted and sent for approval"
                                , {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                    title: "Success",
                                    actions: [sap.m.MessageBox.Action.OK],
                                    onClose: function () {
                                        that._fnGoBack();
                                    }
                                });
                        } else {
                            var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                            sap.m.MessageBox.success("Request: " + sReqID + " submitted and sent for approval"
                                , {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                    title: "Success",
                                    actions: [sap.m.MessageBox.Action.OK],
                                    onClose: function () {
                                        that._fnGoBack();
                                    }
                                });
                        }
                        //sID.setItems([]);
                        // that._fnAPICall(sPernr);
                        that.getView().byId("UploadCollection").removeAllItems();
                        that.getView().byId("idReasonD").setValue("");
                    }
                });
                sID.upload();
            },

            //F4 for Zone and Branch
            onValueHelpReqZB: function (oEvent, sKey) {
                debugger;
                var oField, oSearch, oZone, oBranch, sTitle,
                    oModel = this.getView().getModel("oReqModel");
                this.F4Key = sKey;
                this.getView().getModel("localModel").setProperty("/okey", sKey);
                var oIdzb = oEvent.getSource().getId().split("-")[8];
                this.getView().getModel("localModel").setProperty("/oId", oIdzb);
                if (this.F4Key === "Z") {
                    oField = "Z";
                    oBranch = "";
                    oZone = "";
                    sTitle = "Employee Zone";
                } else if (this.F4Key === "BP") {
                    oField = "BP";
                    oZone = ""
                    oBranch = "";
                    sTitle = "Employee Branch";
                }
                else if (this.F4Key === "R") {
                    oField = "R";
                    oZone = ""
                    oBranch = "";
                    sTitle = "Reason";
                }
                else if (this.F4Key === "C") {
                    oField = "C";
                    oZone = ""
                    oBranch = "";
                    sTitle = "Cluster";
                }
                else {
                    oField = "";
                    oSearch = "";
                }
                this._oValueHelpDialogF4Help = sap.ui.xmlfragment("EmpZoneBranchFrag",
                    "znbrtr.Fragment.EmployeeF4Help",
                    this
                );

                this.getView().addDependent(this._oValueHelpDialogF4Help);
                var oUrlParams = {
                    "Field": oField,
                    "Search": "",
                    "Zone": oZone,
                    "Flag": "",
                    "Branch": oBranch,
                    "AppType": ""
                };

                var oModel = this.getOwnerComponent().getModel();
                sap.ui.core.Fragment.byId("EmpZoneBranchFrag", "F4DialogID").setBusy(true);
                oModel.callFunction("/Valuehelp", {
                    method: "GET",
                    urlParameters: oUrlParams,
                    success: function (oData) {
                        sap.ui.core.Fragment.byId("EmpZoneBranchFrag", "F4DialogID").setBusy(false);
                        var oModel = new JSONModel();
                        if (oData.results.length > 0) {
                            oModel.setSizeLimit(oData.results.length);
                            oModel.setProperty("/", oData.results);
                        }
                        this.getView().setModel(oModel, "GlobalF4HelpModel");
                        sap.ui.core.Fragment.byId("EmpZoneBranchFrag", "F4DialogID").setTitle(sTitle);
                        sap.ui.core.Fragment.byId("EmpZoneBranchFrag", "idF4Search").setValue(oSearch);
                        this._oValueHelpDialogF4Help.open();
                    }.bind(this),
                    error: function (oError) {
                        sap.ui.core.Fragment.byId("EmpZoneBranchFrag", "F4DialogID").setBusy(false);
                    }.bind(this)
                });
                sap.ui.core.Fragment.byId("EmpZoneBranchFrag", "F4DialogID").setTitle(sTitle);
                this._oValueHelpDialogF4Help.open();

            },
            onZoneSearch: function (oEvent) {
                // var sValue = oEvent.getParameter("value");
                var sValue = oEvent.mParameters.query;
                var oField, oSearch;
                if (this.F4Key === "Z") {
                    oField = "Z";
                    oSearch = sValue;
                } else if (this.F4Key === "B") {
                    oField = "B";
                    oSearch = sValue;
                } else if (this.F4Key === "BP") {
                    oField = "BP";
                    oSearch = sValue;
                }
                else if (this.F4Key === "R") {
                    oField = "R";
                    oSearch = sValue;
                }
                else if (this.F4Key === "C") {
                    oField = "C";
                    oSearch = sValue;
                }
                else {
                    oField = "";
                    oSearch = "";
                }
                var oUrlParams = {
                    "Field": oField,
                    "Search": oSearch,
                    "Zone": "",
                    "Flag": "",
                    "Branch": "",
                    "AppType": ""
                };

                var oModel = this.getOwnerComponent().getModel();
                this.getView().setBusy(true);
                oModel.callFunction("/Valuehelp", {
                    method: "GET",
                    urlParameters: oUrlParams,
                    success: function (oData) {
                        this.getView().setBusy(false);
                        var oModel = new JSONModel();
                        if (oData.results.length > 0) {
                            oModel.setSizeLimit(oData.results.length);
                            oModel.setProperty("/", oData.results);
                        }
                        this.getView().setModel(oModel, "GlobalF4HelpModel");
                    }.bind(this),
                    error: function (oError) {
                        this.getView().setBusy(false);

                    }.bind(this)
                });
            },

            onPressConfirmF4: function (oEvt) {
                var sObj = oEvt.getSource().getBindingContext("GlobalF4HelpModel").getObject(),
                    oModel = this.getView().getModel("oReqModel"),
                    oLModel = this.getView().getModel("localModel");
                this.oIdInput = oLModel.getProperty("/oId");
                switch (this.F4Key) {
                    case "C":
                        oModel.setProperty("/ZoneCluster", sObj.TEXT);
                        break;
                    case 'R':
                        oModel.setProperty("/Reason", sObj.TEXT);
                        break;
                    case 'Z':
                        switch (this.oIdInput) {
                            case 'idZone1':
                                oModel.setProperty("/Zzone1", sObj.CODE);
                                oModel.setProperty("/ZoneText1", sObj.TEXT);
                                break;
                            case 'idZone2':
                                oModel.setProperty("/Zzone2", sObj.CODE);
                                oModel.setProperty("/ZoneText2", sObj.TEXT);
                                break;
                            case 'idZone3':
                                oModel.setProperty("/Zzone3", sObj.CODE);
                                oModel.setProperty("/ZoneText3", sObj.TEXT);
                                break;

                        }

                        break;
                    case 'BP':
                        switch (this.oIdInput) {
                            case "idBranch1":
                                oModel.setProperty("/Zbranch1", sObj.CODE);
                                oModel.setProperty("/BranchText1", sObj.TEXT);
                                oModel.setProperty("/CityAgglom1", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText1", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone1", sObj.ZCODE);
                                oModel.setProperty("/ZoneText1", sObj.ZTEXT);
                                break;
                            case "idBranch2":
                                oModel.setProperty("/Zbranch2", sObj.CODE);
                                oModel.setProperty("/BranchText2", sObj.TEXT);
                                oModel.setProperty("/CityAgglom2", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText2", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone2", sObj.ZCODE);
                                oModel.setProperty("/ZoneText2", sObj.ZTEXT);
                                break;
                            case "idBranch3":
                                oModel.setProperty("/Zbranch3", sObj.CODE);
                                oModel.setProperty("/BranchText3", sObj.TEXT);
                                oModel.setProperty("/CityAgglom3", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText3", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone3", sObj.ZCODE);
                                oModel.setProperty("/ZoneText3", sObj.ZTEXT);
                                break;
                            case "idBranch4":
                                oModel.setProperty("/Zbranch4", sObj.CODE);
                                oModel.setProperty("/BranchText4", sObj.TEXT);
                                oModel.setProperty("/CityAgglom4", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText4", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone4", sObj.ZCODE);
                                oModel.setProperty("/ZoneText4", sObj.ZTEXT);

                                break;
                            case "idBranch5":
                                oModel.setProperty("/Zbranch5", sObj.CODE);
                                oModel.setProperty("/BranchText5", sObj.TEXT);
                                oModel.setProperty("/CityAgglom5", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText5", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone5", sObj.ZCODE);
                                oModel.setProperty("/ZoneText5", sObj.ZTEXT);

                                break;
                            case "idBranch6":
                                oModel.setProperty("/Zbranch6", sObj.CODE);
                                oModel.setProperty("/BranchText6", sObj.TEXT);
                                oModel.setProperty("/CityAgglom6", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText6", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone6", sObj.ZCODE);
                                oModel.setProperty("/ZoneText6", sObj.ZTEXT);

                                break;
                            case "idBranch7":
                                oModel.setProperty("/Zbranch7", sObj.CODE);
                                oModel.setProperty("/BranchText7", sObj.TEXT);
                                oModel.setProperty("/CityAgglom7", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText7", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone7", sObj.ZCODE);
                                oModel.setProperty("/ZoneText7", sObj.ZTEXT);
                                break;
                            case "idBranch8":
                                oModel.setProperty("/Zbranch8", sObj.CODE);
                                oModel.setProperty("/BranchText8", sObj.TEXT);
                                oModel.setProperty("/CityAgglom8", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText8", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone8", sObj.ZCODE);
                                oModel.setProperty("/ZoneText8", sObj.ZTEXT);
                                break;
                            case "idBranch9":
                                oModel.setProperty("/Zbranch9", sObj.CODE);
                                oModel.setProperty("/BranchText9", sObj.TEXT);
                                oModel.setProperty("/CityAgglom9", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText9", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone9", sObj.ZCODE);
                                oModel.setProperty("/ZoneText9", sObj.ZTEXT);

                                break;
                            case "idBranch10":
                                oModel.setProperty("/Zbranch10", sObj.CODE);
                                oModel.setProperty("/BranchText10", sObj.TEXT);
                                oModel.setProperty("/CityAgglom10", sObj.ZCITY);
                                oModel.setProperty("/CityAgglomText10", sObj.ZCITY_TEXT);
                                oModel.setProperty("/Zzone10", sObj.ZCODE);
                                oModel.setProperty("/ZoneText10", sObj.ZTEXT);

                                break;
                        }

                        break;
                }
                oModel.refresh(true);
                this.fnOnF4Cancel();


            },

            fnOnF4Cancel: function () {
                this.F4Key = "";
                this._oValueHelpDialogF4Help.destroy();

            },
            _fnValidateError: function (oEvent) {
                var oMes = "", oBranchFlag = false, oZoneFlag = false, oReqId,
                    oModel = this.getView().getModel("oReqModel"),

                    oIdB1 = oModel.getProperty("/Zbranch1"),
                    oIdB2 = oModel.getProperty("/Zbranch2"),
                    oIdB3 = oModel.getProperty("/Zbranch3"),
                    oIdB4 = oModel.getProperty("/Zbranch4"),
                    oIdB5 = oModel.getProperty("/Zbranch5"),
                    oIdB6 = oModel.getProperty("/Zbranch6"),
                    oIdB7 = oModel.getProperty("/Zbranch7"),
                    oIdB8 = oModel.getProperty("/Zbranch8"),
                    oIdB9 = oModel.getProperty("/Zbranch9"),
                    oIdB10 = oModel.getProperty("/Zbranch10"),
                    oPersk = oModel.getProperty("/Persk"),
                    oArrayBId = [oIdB1, oIdB2, oIdB3, oIdB4, oIdB5, oIdB6, oIdB7, oIdB8, oIdB9, oIdB10],
                    oIdZ1 = oModel.getProperty("/Zzone1"),
                    oIdZ2 = oModel.getProperty("/Zzone2"),
                    oIdZ3 = oModel.getProperty("/Zzone3"),
                    oArrayZId = [oIdZ1, oIdZ3, oIdZ2],
                    oThrowError = false,
                    throwError = false,
                    oThrowErr = false,
                    oReasonD = this.getView().byId("idReasonD").getValue(),
                    oReason = this.getView().byId("idReason").getValue();
                if (this.getView().byId("idAtreqid").getVisible() === true) {
                    oReqId = this.getView().byId("idAtreqid").getValue();
                };

                if (oPersk === "SU" || oPersk === "SP" || oPersk === "CL" || oPersk === "PT" || oPersk === "G1" || oPersk === "G2" || oPersk === "G3" || oPersk === "G4"
                    || oPersk === "G5" || oPersk === "G6" || oPersk === "G7") {
                    oArrayBId.forEach(function (ele, index) {
                        if (ele.length > 0) {
                            oBranchFlag = true;
                            var lastIndex = oArrayBId.lastIndexOf(ele);
                            if (lastIndex !== index) {
                                throwError = true;
                                return throwError;
                            }
                        }
                    });
                    if (throwError == true) {
                        oMes = oMes + "can't select the same branch again" + "\n";
                    }

                    if (!oBranchFlag) {
                        oMes = oMes + "Please select atleast one Branch to submit" + "\n";
                    }
                }

                if (oReqId === "" || oReqId === null) {
                    oMes = oMes + "Request Id can't be Empty" + "\n";

                }

                if (oReason === "" || oReason === null) {
                    oMes = oMes + "Reason can't be Empty" + "\n";

                }
                // if(oReasonD===""){
                //     oMes=oMes+"Reason Description can't be Empty"+ "\n" ;

                // }



                return oMes;
            },

            onAttachmentPress: function (oEvt) {
                var that = this,
                    oFlag = false,
                    sUploadedFileName = oEvt.getParameter("files"),
                    ouploadEvt = oEvt.getSource();
                setTimeout(function () {
                    var oUploadCollection = this.byId("UploadCollection");
                    var oLength = sUploadedFileName.length;
                    if (oUploadCollection.getItems().length > 1) {


                        var uniqueFileNames = [];
                        oUploadCollection.getItems().forEach(function (ele, index) {
                            if (uniqueFileNames.includes(ele.getFileName())) {
                                oFlag = true;
                                oUploadCollection.removeItem(oUploadCollection.getItems()[index]);
                            } else {
                                uniqueFileNames.push(ele.getFileName());
                            }
                        });
                    }
                    if (oFlag) {
                        MessageBox.error("Same file names are not allowed to upload");
                    }
                }.bind(this));

            },
            onFilenameLengthExceed: function () {
                MessageBox.error("Length of File Name is Too Long");

            },

            onPressSubmit: function (oEvent) {
                debugger;
                var that = this;


                var oValid = this._fnValidateError();
                // var oValidZone=this.onZoneError();
                if (oValid !== "") {
                    MessageBox.error(oValid);
                    return false;
                }
                var oUpload = this.getView().byId('UploadCollection');
                var oModel = this.getView().getModel("oReqModel");
                var oPayload = oModel.getProperty("/");
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);
                var sprnr = formatter.removeLeadingZeros(oModel.getProperty("/Pernr"));
                var sReqId = "NB" + oDatTime + sprnr;
                var sPernr = JSON.parse(JSON.stringify(oModel.getProperty("/Pernr")));
                //Reference of ReqId in Model for Attachment
                this.getView().getModel("localModel").setProperty("/RequestId", sReqId);
                oPayload.ClaimHistorySet = [];
                oPayload.ReasonText = this.getView().byId("idReasonD").getValue();
                oPayload.RequestId = sReqId;
                oPayload.InputFlag = "H";
                oPayload.NewBranch = "X";
                oPayload.Pernr = sPernr;
                that.getView().setBusy(true);
                this.getOwnerComponent().getModel().create("/HEADERSet", oPayload, {
                    success: function (oData) {
                        that.getView().setBusy(false);
                        if (oData.Error.length > 0) {
                            MessageBox.error(oData.Error);
                            return false;
                        }
                        if (oUpload.getItems().length > 0) {
                            MessageToast.show("Uploading Attachment");
                            that._uploadAttachments(sReqId, sPernr);
                        } else {
                            //     MessageBox.success("Request: " + sReqId + " submitted and sent for approval ");
                            //     that.getView().byId("idReasonD").setValue("");
                            //     that.getView().byId("UploadCollection").removeAllItems();
                            //     // that._fnAPICall(sPernr);
                            //     this._fnGoBack();

                            // }
                            // sap.ui.core.BusyIndicator.hide();
                            // sap.m.MessageBox.success("Second Stage Advice Completed");
                            var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                            sap.m.MessageBox.success("Request: " + sReqId + " submitted and sent for approval "
                                , {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                    title: "Success",
                                    actions: [sap.m.MessageBox.Action.OK],
                                    onClose: function () {
                                        that._fnGoBack();
                                    }
                                });
                        }
                    },
                    error: function (oError) {
                        that.getView().setBusy(false);
                        var oMes = "Something went wrong while submiting the Data,Please try again";
                        // that._fnHide();
                        if (!!oError.response) {
                            if (!!oError.response.body) {
                                oMes = JSON.parse(oError.response.body).error.message.value;
                            }
                        }
                        if (!!oError.responseText) {
                            oMes = JSON.parse(oError.responseText).error.message.value;
                        }
                        MessageBox.error(oMes);
                    }

                });
            },
            onPressCancel: function () {
                var that = this;
                MessageBox.confirm("Do you want cancel", {
                    actions: ["OK", "CANCEL"],
                    emphasizedAction: "OK",
                    onClose: function (sAction) {
                        if (sAction === "OK") {
                            that.getView().byId("idReasonD").setValue("");
                            that.getView().byId("UploadCollection").removeAllItems();
                            that._fnAPICall("");
                            // this.getOwnerComponent().getRouter().navTo("View1");
                        }
                    }

                });
            },

            onSearchTable: function (oEvent) {
                var that = this;
                var aFilter = [];
                var orFilter = [];
                var sValue = oEvent.getParameters().newValue.trim();
                orFilter.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("CreateDate", sap.ui.model.FilterOperator.Contains, sValue));
                //  orFilter.push(new sap.ui.model.Filter("ApprovalStatus", sap.ui.model.FilterOperator.Contains, sValue));


                aFilter.push(new sap.ui.model.Filter(orFilter, false));
                this.getView().byId("idHistoryTable").getBinding("rows").filter(aFilter);


            },
            onPress: function (oEvent) {

                var oSelectedItem = oEvent.getSource().getBindingContext("oReqModel").getObject();
                this.getView().byId("idReqCancel").setVisible(true);
                this.getView().getModel("HCancelModel").setProperty("/", oSelectedItem);

            },

            onChangeSection: function (oEvent) {
                var selectedsection = oEvent.getSource().getSelectedSection();
                //  if (selectedsection == "container-mybankdetails---View1--newaccount") {
                if (selectedsection.includes('ObjectPageSectionId1') === true) {
                    this.getView().byId("idCancel").setVisible(false);
                    this.getView().byId("idSubmit").setVisible(false);

                } else {
                    this.getView().byId("idCancel").setVisible(true);
                    this.getView().byId("idSubmit").setVisible(true);
                    this.getView().byId("idReqCancel").setVisible(false);
                    var oRows = this.getView().byId("idHistoryTable").getRows();
                    if (oRows.length > 0) {
                        oRows.forEach(function (ele) {
                            ele.getCells()[0].setSelected(false);
                        });
                    }


                }

            },

            onReqCancel: function () {
                var that = this, oTableObj;
                var oRows = this.getView().byId("idHistoryTable").getRows();
                if (oRows.length > 0) {
                    oRows.forEach(function (ele) {
                        ele.getCells()[0].setSelected(false);
                    });
                }
                this.getView().byId("idReqCancel").setVisible(false);
                var oModel = this.getView().getModel("HCancelModel");
                var oPayload = oModel.getProperty("/");
                oPayload.RequestStatus = "C";
                var sPernr = oPayload.Pernr;
                sap.ui.core.BusyIndicator.show();
                that.getOwnerComponent().getModel().create("/ClaimHistorySet", oPayload, {
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        sap.m.MessageBox.success(
                            "Request Cancelled", {
                            title: "Success",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    //  that.getView().byId("ObjectPageLayout").fireNavigate();
                                    // that._fnAPICall(sPernr);
                                    this._fnGoBack();
                                }
                            }
                        });

                    },
                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
                        var oMes = "Something went wrong while submiting the Data,Please try again";
                        // that._fnHide();
                        if (!!oError.response) {
                            if (!!oError.response.body) {
                                oMes = JSON.parse(oError.response.body).error.message.value;
                            }
                        }
                        if (!!oError.responseText) {
                            oMes = JSON.parse(oError.responseText).error.message.value;
                        }
                        MessageBox.error(oMes);
                    }

                });
            },
            onPressHis: function (oEvent) {
                debugger;
                var Obj = oEvent.getSource().getBindingContext("oReqModel").getObject();
                var RequestId = Obj.RequestId;
                var PfNo = Obj.Pernr;
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("History", {
                    RequestId: RequestId,
                    Pernr: PfNo
                });

            },

            //Fn to go back after submitting the request
            _fnGoBack: function () {
                debugger;
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                oCrossAppNavigator.isIntentSupported(["Transfer-manage"])
                    .done(function (aResponses) { })
                    .fail(function () { });
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        semanticObject: "Transfer",
                        action: "manage"
                    }
                }));

                var url = window.location.href.split('#')[0] + hash;
                sap.m.URLHelper.redirect(url, true);
            },

        });
    });
