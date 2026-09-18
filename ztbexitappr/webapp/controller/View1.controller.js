sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageBox) {
        "use strict";

        var that,
            sPernr,
            sReqId,
            oBackEndModel,
            oViewModel,
            oHeaderMDL,
            oExitDetailsMDL,
            oSelectMDL,
            oAdvancesAddMDL,
            sIndex,
            PreValidateFlag,
            Msg,
            Actions = [];

        return Controller.extend("ztbexitappr.controller.View1", {

            onInit: function () {
                that = this;
                that.getOwnerComponent().getRouter().getRoute("View1").attachPatternMatched(that.onObjectMatched, that);
            },

            onObjectMatched: async function (oEvent) {

                sReqId = oEvent.getParameter('arguments').ReqId;
                sPernr = oEvent.getParameter('arguments').Pernr;

                oBackEndModel = that.getOwnerComponent().getModel();

                oViewModel = new JSONModel({
                    busyPage: false,
                    busyExitDetails: false,
                    DateOfProposedExitVisible: true,
                    DateOfActualExitVisible: true,
                    DateOfActualExitEditable: true,
                    TableEditable: true,
                    DeceasedDateVisible: false,
                    AdvancesTableLength: 0,
                    AddAdvancesTable: true,
                    AdvancesAddTableLength: 0,
                    DeclarationEditable: true,
                    BtnVisible: true,        // Accept, Reject button visible
                });
                that.getView().setModel(oViewModel, "ViewModel");

                oHeaderMDL = new JSONModel([]);
                that.getView().setModel(oHeaderMDL, "HeaderMDL");

                oExitDetailsMDL = new JSONModel([]);
                that.getView().setModel(oExitDetailsMDL, "ExitDetailsMDL");

                oSelectMDL = new JSONModel([]);
                that.getView().setModel(oSelectMDL, "SelectMDL");

                oAdvancesAddMDL = new JSONModel([]);
                that.getView().setModel(oAdvancesAddMDL, "AdvancesAddMDL");

                await that.fnGetHeaderDetails(sPernr);
            },

            fnGetHeaderDetails: async function (sPernr) {
                oViewModel.setProperty("/busyPage", true);
                var ScreenType = "APP";
                await new Promise((resolve, reject) => {
                    oBackEndModel.read("/EmployeeInfoSet(Pernr=" + sPernr + ",ScreenType='" + ScreenType + "')", {
                        success: function (oData, response) {
                            oHeaderMDL.setData(oData);
                            oViewModel.setProperty("/busyPage", false);
                            that.fnGetExitDetails(sReqId, sPernr);
                            return resolve(oData);
                        },
                        error: function (error, response) {
                            sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                            oViewModel.setProperty("/busyPage", false);
                            return reject(error);
                        }
                    })
                });
            },

            fnGetExitDetails: async function (sReqId, sPernr) {
                oViewModel.setProperty("/busyExitDetails", true);
                await new Promise((resolve, reject) => {
                    oBackEndModel.read("/ExitDetails(ReqId='" + sReqId + "',Pernr='" + sPernr + "',Tab='',Dec='')", {
                        urlParameters: {
                            "$expand": "ExitNocSet,Feedback,AttachmentSet"
                        },
                        success: function (oData, response) {
                            oExitDetailsMDL.setData(oData);
                            oViewModel.setProperty("/AdvancesTableLength", oData.ExitNocSet.results.length);
                            for (var i = 0; i < oExitDetailsMDL.oData.ExitNocSet.results.length; i++) {
                                if (oExitDetailsMDL.oData.ExitNocSet.results[i].ReqStatus == "X") {
                                    oExitDetailsMDL.oData.ExitNocSet.results[i].ReqStatusText = "Cleared";
                                }
                                if (oExitDetailsMDL.oData.ExitNocSet.results[i].ReqStatus == "Y") {
                                    oExitDetailsMDL.oData.ExitNocSet.results[i].ReqStatusText = "Not Cleared";
                                }
                                if (oExitDetailsMDL.oData.ExitNocSet.results[i].ReqStatus == "C") {
                                    oExitDetailsMDL.oData.ExitNocSet.results[i].ReqStatusText = "To be Continued after Exit";
                                }
                                if (oExitDetailsMDL.oData.ExitNocSet.results[i].AppSatatus == "X") {
                                    oExitDetailsMDL.oData.ExitNocSet.results[i].AppSatatusText = "Cleared";
                                }
                                if (oExitDetailsMDL.oData.ExitNocSet.results[i].AppSatatus == "Y") {
                                    oExitDetailsMDL.oData.ExitNocSet.results[i].AppSatatusText = "Not Cleared";
                                }
                                if (oExitDetailsMDL.oData.ExitNocSet.results[i].AppSatatus == "C") {
                                    oExitDetailsMDL.oData.ExitNocSet.results[i].AppSatatusText = "To be Continued after Exit";
                                }
                            }
                            if (oExitDetailsMDL.oData.Rqsts == "A" || oExitDetailsMDL.oData.Rqsts == "R") {
                                oViewModel.setProperty("/DateOfActualExitEditable", false);
                                oViewModel.setProperty("/TableEditable", false);
                                oViewModel.setProperty("/AddAdvancesTable", false);
                                oViewModel.setProperty("/BtnVisible", false);
                                oViewModel.setProperty("/DeclarationEditable", false);
                                if (oData.Reqty == "SUP") {
                                    oExitDetailsMDL.oData.ReqtyText = "Superannuation";
                                }
                                if (oData.Reqty == "TER") {
                                    oExitDetailsMDL.oData.ReqtyText = "Termination";
                                }
                                if (oData.Reqty == "DIS") {
                                    oExitDetailsMDL.oData.ReqtyText = "Dismissal";
                                }
                                if (oData.Reqty == "CRS") {
                                    oExitDetailsMDL.oData.ReqtyText = "Compulsory Retirement from Service";
                                }
                                if (oData.Reqty == "VRS") {
                                    oExitDetailsMDL.oData.ReqtyText = "Voluntary Retirement from Service";
                                }
                                if (oData.Reqty == "RES") {
                                    oExitDetailsMDL.oData.ReqtyText = "Resignation";
                                }
                                if (oData.Reqty == "DEC") {
                                    oExitDetailsMDL.oData.ReqtyText = "Deceased";
                                }
                            }
                            else {
                                oViewModel.setProperty("/DateOfActualExitEditable", true);
                                oViewModel.setProperty("/TableEditable", true);
                                oViewModel.setProperty("/AddAdvancesTable", true);
                                oViewModel.setProperty("/BtnVisible", true);
                                oViewModel.setProperty("/DeclarationEditable", true);
                                if (oData.Reqty == "SUP") {
                                    oExitDetailsMDL.oData.ReqtyText = "Superannuation";
                                    oViewModel.setProperty("/DateOfActualExitEditable", false);
                                }
                                if (oData.Reqty == "TER") {
                                    oExitDetailsMDL.oData.ReqtyText = "Termination";
                                }
                                if (oData.Reqty == "DIS") {
                                    oExitDetailsMDL.oData.ReqtyText = "Dismissal";
                                }
                                if (oData.Reqty == "CRS") {
                                    oExitDetailsMDL.oData.ReqtyText = "Compulsory Retirement from Service";
                                }
                                if (oData.Reqty == "VRS") {
                                    oExitDetailsMDL.oData.ReqtyText = "Voluntary Retirement from Service";
                                }
                                if (oData.Reqty == "RES") {
                                    oExitDetailsMDL.oData.ReqtyText = "Resignation";
                                }
                                if (oData.Reqty == "DEC") {
                                    oExitDetailsMDL.oData.ReqtyText = "Deceased";
                                    oViewModel.setProperty("/DateOfProposedExitVisible", false);
                                    oViewModel.setProperty("/DateOfActualExitVisible", false);
                                    oViewModel.setProperty("/DeceasedDateVisible", true);
                                }
                            }
                            oExitDetailsMDL.refresh();
                            oViewModel.refresh();
                            oViewModel.setProperty("/busyExitDetails", false);
                            return resolve(oData);
                        },
                        error: function (error, response) {
                            sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                            oViewModel.setProperty("/busyExitDetails", false);
                            return reject(error);
                        }
                    })
                });
            },

            onChangeActualExitDate: function (oEvent) {
                var ActualExitDate = oEvent.getSource().getDateValue();
                var joiningDate = new Date(oExitDetailsMDL.oData.JoiningDate);
                that.calculateDateDifference(joiningDate, ActualExitDate);
            },

            calculateDateDifference(startDate, endDate) {
                let yearsDiff = endDate.getFullYear() - startDate.getFullYear();
                let monthsDiff = endDate.getMonth() - startDate.getMonth();
                let daysDiff = endDate.getDate() - startDate.getDate();

                // Adjust for negative differences
                if (daysDiff < 0) {
                    monthsDiff--;
                    let daysInLastMonth = new Date(endDate.getFullYear(), endDate.getMonth(), 0).getDate();
                    daysDiff = daysInLastMonth - startDate.getDate() + endDate.getDate();
                }

                if (monthsDiff < 0) {
                    yearsDiff--;
                    monthsDiff += 12;
                }

                // Adjust for leap years
                var leapYearCounter = 0;
                for (var i = startDate.getFullYear(); i < endDate.getFullYear(); i++) {
                    if (that.isLeapYear(i)) {
                        leapYearCounter++;
                    }
                }
                daysDiff += leapYearCounter;

                // return yearsDiff + " Years " + monthsDiff + " months " + daysDiff + " days";
                oExitDetailsMDL.oData.TotalServiceY = yearsDiff.toString();
                oExitDetailsMDL.oData.TotalServiceM = monthsDiff.toString();
                oExitDetailsMDL.oData.TotalServiceD = daysDiff.toString();
                oExitDetailsMDL.refresh();
            },

            // Function to check if a year is a leap year
            isLeapYear(year) {
                return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
            },

            onPressValueHelp: function (oEvent) {
                sIndex = oEvent.oSource.oPropagatedProperties.oBindingContexts.ExitDetailsMDL.sPath.split("/")[3];
                if (oExitDetailsMDL.oData.ExitNocSet.results[sIndex].Continue == "X") {
                    var model = [];
                    model.push(
                        {
                            Key: "X",
                            Value: "Cleared"
                        },
                        {
                            Key: "C",
                            Value: "To be Continued after Exit"
                        }
                    )
                    oSelectMDL.oData = model;
                }
                else {
                    var model = [];
                    model.push(
                        {
                            Key: "X",
                            Value: "Cleared"
                        },
                        {
                            Key: "Y",
                            Value: "Not Cleared"
                        }
                    )
                    oSelectMDL.oData = model;
                }
                oSelectMDL.refresh();
                if (!that.ValueHelpStatus) {
                    that.ValueHelpStatus = sap.ui.xmlfragment("ValueHelpStatus",
                        "ztbexitappr.fragment.Status", that);
                    that.getView().addDependent(that.ValueHelpStatus);
                }
                that.ValueHelpStatus.open();
            },

            onPressStatus: function (oEvent) {
                oExitDetailsMDL.oData.ExitNocSet.results[sIndex].AppSatatus = oEvent.getSource().getBindingContext("SelectMDL").getProperty("Key");
                oExitDetailsMDL.oData.ExitNocSet.results[sIndex].AppSatatusText = oEvent.getSource().getBindingContext("SelectMDL").getProperty("Value");
                oExitDetailsMDL.refresh();
                that.ValueHelpStatus.destroy();
                that.ValueHelpStatus = null;
            },

            onPressCancelValueHelp: function (oEvent) {
                that.ValueHelpStatus.destroy();
                that.ValueHelpStatus = null;
            },

            onPressAddTable: function (oEvent) {

                var Model = that.getView().getModel("AdvancesAddMDL").getData();
                Model.push({
                    "Pernr": sPernr,
                    "ReqType": "",
                    "Type": "",
                    "Amount": "",
                    "ReqStatus": "",
                    "Reqcomm": ""
                });
                that.getView().getModel("AdvancesAddMDL").setData(Model);
                oAdvancesAddMDL.refresh();
                oViewModel.setProperty("/AdvancesAddTableLength", oAdvancesAddMDL.oData.length);
                oViewModel.refresh();
            },

            onPressDeleteTable: function (oEvent) {
                var selectedIndex = that.getView().byId("idAdvancesAddDetails").getSelectedIndex();
                var oModel = that.getView().getModel("AdvancesAddMDL");
                var oData = oModel.getData();
                oData.splice(selectedIndex, 1);
                that.getView().getModel("AdvancesAddMDL").setData(oData);
                oAdvancesAddMDL.refresh();
                oViewModel.setProperty("/AdvancesAddTableLength", oAdvancesAddMDL.oData.length);
                oViewModel.refresh();
            },

            onChangeAmount: function (oEvent) {
                var index = oEvent.oSource.oPropagatedProperties.oBindingContexts.AdvancesAddMDL.sPath.split("/")[1];
                var regex = /^[+-]?([0-9]+([.][0-9]*)?|[.][0-9]+)$/;
                if (regex.test(oEvent.getSource().getValue())) {
                    oAdvancesAddMDL.oData[index].Amount = parseFloat(oEvent.getSource().getValue()).toFixed(2);
                }
                else {
                    sap.m.MessageBox.warning("Please enter numeric values only");
                    oAdvancesAddMDL.oData[index].Amount = "";
                }
            },

            onAttachmentItemOpen: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("ExitDetailsMDL").getObject();
                if (obj.__metadata) {
                    var Media = obj.__metadata.media_src;
                    var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                    window.open(sMedia);
                } else {
                    const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                    const url = URL.createObjectURL(blob);
                    window.open(url);
                }
            },

            base64ToBlob: function (base64, type) {
                const binStr = atob(base64);
                const len = binStr.length;
                const arr = new Uint8Array(len);
                for (let i = 0; i < len; i++) {
                    arr[i] = binStr.charCodeAt(i);
                }
                return new Blob([arr], { type: type });
            },

            onValidate: async function (Value) {

                if (oExitDetailsMDL.oData.ExitDate == null) {
                    Msg = "Kindly enter the exit date to submit the request!";
                    Actions = ["Ok"];
                    await that.fnDeclarationConfirm(Msg, Actions);
                    return PreValidateFlag;
                }

                if (oExitDetailsMDL.oData.ExitNocSet.results.length > 0) {
                    for (var i = 0; i < oExitDetailsMDL.oData.ExitNocSet.results.length; i++) {
                        if (Value == "A") {
                            if (oExitDetailsMDL.oData.ExitNocSet.results[i].AppSatatus == "Y" || oExitDetailsMDL.oData.ExitNocSet.results[i].AppSatatus == "") {
                                Msg = "If any Dues are not cleared, Kindly do not Approve the Request!";
                                Actions = ["Ok"];
                                await that.fnDeclarationConfirm(Msg, Actions);
                                return PreValidateFlag;
                            }
                        }

                        if (oExitDetailsMDL.oData.ExitNocSet.results[i].Appcomm == "") {
                            Msg = "Comments cannot be blank!";
                            Actions = ["Ok"];
                            await that.fnDeclarationConfirm(Msg, Actions);
                            return PreValidateFlag;
                        }
                    }
                }
                if (oAdvancesAddMDL.oData.length > 0) {
                    for (var i = 0; i < oAdvancesAddMDL.oData.length; i++) {
                        if (oAdvancesAddMDL.oData[i].ReqType == "" || oAdvancesAddMDL.oData[i].Type == "" || oAdvancesAddMDL.oData[i].Amount == "" || oAdvancesAddMDL.oData[i].AppSatatus == "" || oAdvancesAddMDL.oData[i].Appcomm == "") {
                            Msg = "Kindly enter all the advance details in the 'All Other Advances/Liabilites' table to Approve/Reject the request!";
                            Actions = ["Ok"];
                            await that.fnDeclarationConfirm(Msg, Actions);
                            return PreValidateFlag;
                        }
                        if (Value == "A") {
                            if (oAdvancesAddMDL.oData[i].AppSatatus == "Y") {
                                Msg = "If any Dues are not cleared, Kindly do not Approve the Request!";
                                Actions = ["Ok"];
                                await that.fnDeclarationConfirm(Msg, Actions);
                                return PreValidateFlag;
                            }
                        }
                    }
                }
                if (oExitDetailsMDL.oData.Declaration2 == false) {
                    Msg = "Kindly select the declarations to submit the request!";
                    Actions = ["Ok"];
                    await that.fnDeclarationConfirm(Msg, Actions);
                    return PreValidateFlag;
                }
                else {
                    return true;
                }
            },

            fnDeclarationConfirm: async function (Msg, Actions) {
                await new Promise((resolve, reject) => {
                    sap.m.MessageBox.warning(Msg, {
                        actions: Actions,
                        onClose: async function (sAction) {
                            if (sAction == "Ok") {
                                PreValidateFlag = false;
                            }
                            return resolve(PreValidateFlag);
                        }
                    })
                })
            },

            onPressApprove: async function () {
                var Value = "A";
                var Flag = await that.onValidate(Value);
                if (Flag) {
                    oViewModel.setProperty("/busyPage", true);

                    // Advnace tables
                    if (oAdvancesAddMDL.oData.length > 0) {
                        for (var i = 0; i < oAdvancesAddMDL.oData.length; i++) {
                            oExitDetailsMDL.oData.ExitNocSet.results.push(oAdvancesAddMDL.oData[i]);
                        }
                    }

                    // Advnace tables
                    if (oExitDetailsMDL.oData.ExitNocSet.results.length > 0) {
                        for (var i = 0; i < oExitDetailsMDL.oData.ExitNocSet.results.length; i++) {
                            delete oExitDetailsMDL.oData.ExitNocSet.results[i].ReqStatusText;
                            delete oExitDetailsMDL.oData.ExitNocSet.results[i].AppSatatusText;
                        }
                    }

                    delete oExitDetailsMDL.oData.ReqtyText;

                    oExitDetailsMDL.refresh();

                    var oPayload = {};
                    oPayload = oExitDetailsMDL.oData;
                    oPayload.ScreenType = "APP";
                    oPayload.Rqsts = "A";

                    // added on 5/8/2023 get date of separation 
                    var newDate = oExitDetailsMDL.oData.ExitDate;
                    newDate.setDate(newDate.getDate() + 1);
                    oPayload.ExitDate = newDate;

                    oBackEndModel.setUseBatch(true);
                    oBackEndModel.create("/ExitDetails()", oPayload, {
                        success: function (oData, response) {
                            oViewModel.setProperty("/busyPage", false);
                            if (response.statusCode == "201") {
                                sap.m.MessageBox.success("Exit Request is Approved successfully!", {
                                    onClose: function () {
                                        that.onPressBack();
                                    }
                                });
                            }
                        },
                        error: function (error, response) {
                            oViewModel.setProperty("/busyPage", false);
                            sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value, {
                                onClose: function () {
                                    that.onPressBack();
                                }
                            });
                        }
                    });
                }
            },

            onPressReject: async function () {
                var Value = "R";
                var Flag = await that.onValidate(Value);
                if (Flag) {
                    oViewModel.setProperty("/busyPage", true);

                    // Advnace tables
                    if (oAdvancesAddMDL.oData.length > 0) {
                        for (var i = 0; i < oAdvancesAddMDL.oData.length; i++) {
                            oExitDetailsMDL.oData.ExitNocSet.results.push(oAdvancesAddMDL.oData[i]);
                        }
                    }

                    // Advnace tables
                    // if (oExitDetailsMDL.oData.ExitNocSet.results.length > 0) {
                    //     for (var i = 0; i < oExitDetailsMDL.oData.ExitNocSet.results.length; i++) {
                    //         delete oExitDetailsMDL.oData.ExitNocSet.results[i].ReqStatusText;
                    //     }
                    // }
                     
                    if (oExitDetailsMDL.oData.ExitNocSet.results.length > 0) {
                   for (var i = 0; i < oExitDetailsMDL.oData.ExitNocSet.results.length; i++) {
                   delete oExitDetailsMDL.oData.ExitNocSet.results[i].ReqStatusText;
                   delete oExitDetailsMDL.oData.ExitNocSet.results[i].AppSatatusText; 
                }
                     }
                    delete oExitDetailsMDL.oData.ReqtyText;

                    oExitDetailsMDL.refresh();

                    var oPayload = {};
                    oPayload = oExitDetailsMDL.oData;
                    oPayload.ScreenType = "APP";
                    oPayload.Rqsts = "R";
                     console.log("Payload", JSON.stringify(oPayload))

                    oBackEndModel.setUseBatch(true);
                    oBackEndModel.create("/ExitDetails()", oPayload, {
                        success: function (oData, response) {
                            oViewModel.setProperty("/busyPage", false);
                            if (response.statusCode == "201") {
                                sap.m.MessageBox.success("Exit Request is Rejected successfully!", {
                                    onClose: function () {
                                        that.onPressBack();
                                    }
                                });
                            }
                        },
                        error: function (error, response) {
                            oViewModel.setProperty("/busyPage", false);
                            sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value, {
                                onClose: function () {
                                    that.onPressBack();
                                }
                            });
                        }
                    });
                }
            },

            onPressBack: function () {
                that.getOwnerComponent().getRouter().navTo("Approverlist");
            },

        });
    });
