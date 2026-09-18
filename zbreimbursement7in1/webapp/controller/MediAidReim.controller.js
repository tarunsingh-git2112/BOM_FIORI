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
  "sap/ui/core/routing/History",
  'sap/m/ButtonType',
  "sap/m/TextArea",
  'sap/ui/layout/form/SimpleForm',
  "zbreimbursement7in1/model/formatter"
],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller, JSONModel, MessageBox, Dialog, Label, Text, Input, Button, MobileLibrary, UploadCollectionParameter, Filter, FilterOperator, History, ButtonType, TextArea, SimpleForm, formatter) {
    "use strict";
    var that, oDialog1, MediAidReimLocalMDL, oDependentListModel, otherUser, oUser;
    return Controller.extend("zbreimbursement7in1.controller.MediAidReim", {
      onInit: function () {
    // iOS Added on 25.9.2025 (Adi)
    var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

    if (isIOS) {
        var oToolbar = this.byId("idFooterToolbar");
        if (oToolbar) {
            oToolbar.removeAllContentRight(); 

            var oHBox = new sap.m.HBox({
                justifyContent: "Center",
                width: "100%",
                items: [
                    new sap.m.Button({
                        text: "{i18n>Submit}",
                        type: "Emphasized",
                        enabled: "{MediAidReimLocalMDL>/submitEnable}",
                        press: this.onPressSubmit.bind(this),
                        layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                        class: "sapMBtn"
                    }),
                    new sap.m.Button({
                        text: "{i18n>Cancel}",
                        type: "Emphasized",
                        enabled: "{MediAidReimLocalMDL>/submitEnable}",
                        press: this.onPressCancel.bind(this),
                        layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                        class: "sapMBtn"
                    })
                ]
            });

            oToolbar.addContentRight(oHBox);
        }
    }

        that = this;
        MediAidReimLocalMDL = new JSONModel([]);
        this.getView().setModel(MediAidReimLocalMDL, "MediAidReimLocalMDL");
        MediAidReimLocalMDL.setSizeLimit("10000");
        this.getView().getModel("MediAidReimLocalMDL").setProperty("/fullScreen", true);
        this.getView().getModel("MediAidReimLocalMDL").setProperty("/exitFullScreen", false);
        this.getView().getModel("MediAidReimLocalMDL").setProperty("/DetailsVisible", false);
        var oMedAidReimModel = new sap.ui.model.json.JSONModel([]);
        this.getView().setModel(oMedAidReimModel, "oMedAidReimModel");
        var oClaimHistoryModel = new sap.ui.model.json.JSONModel([]);
        this.getView().setModel(oClaimHistoryModel, "oClaimHistoryModel");
        oDependentListModel = new sap.ui.model.json.JSONModel([]);
        this.getView().setModel(oDependentListModel, "oDependentListModel");
        var oMedAidReimListModel = new sap.ui.model.json.JSONModel();
        oMedAidReimListModel.setData([{
          "MDep": "",
          "MNameOfAilDis": "",
          "MConsulFee": "",
          "MClinicExamFee": "",
          "MMedicines": "",
          "TotalAmount": ""
        }])

        this.getView().setModel(oMedAidReimListModel, "oMedAidReimListModel");
        var AttachmentModel = new sap.ui.model.json.JSONModel();
        AttachmentModel.setData([]);
        this.getView().setModel(AttachmentModel, "AttachmentModel");
      },

      onAfterRendering: function () {
        if (sap.ushell) {
          var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
          oUser = fnGetuser.substring(2, 7);
        }
        else {
          // var oUser = "25468";
          // var oUser = "23234";
          // oUser = "25646";
        }
        otherUser = "";
        this.getMedReimDetails(oUser, otherUser);
        var date = new Date();
        this.getView().byId("idMediClaimDate").setMinDate(date);
        // this.getView().byId("idMediClaimDate").setSpecialDate(date);
        var year = date.getFullYear() - 3;
        date.setFullYear(year);
        //this.getView().byId("idMediClaimDate").setMaxDate(date);

        //   var filters = [];
        //   filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, oUser));
        //   this.getView().getModel("MedAidReimModel").read("/ClaimHistorySet", {
        //     filters: filters,
        //     success: function (oData, response) {
        //       this.getView().getModel("oClaimHistoryModel").setData(oData.results);
        //     }.bind(this),
        //     error: function (error, response) {
        //     }.bind(this)
        //   });
      },

      getMedReimDetails: function (oUser, otherUser) {
        var oDataModel = this.getView().getModel("MedAidReimModel");
        if (!oUser) {
          oUser = this.getView().getModel("MediAidReimLocalMDL").getProperty("/Pernr");
        }
        var ClaimDate = this.getView().byId("idMediClaimDate").getValue();
        if (!ClaimDate) {
          ClaimDate = "";
        }
        var Reqid = "";
        if (!otherUser) {
          otherUser = "";
        }
        var filters = [];
        filters.push(new Filter("ClaimDate", FilterOperator.EQ, ClaimDate));
        oDataModel.read("/MedicalAidHeadSet(ClaimDate='" + ClaimDate + "',OtherPfNo='" + otherUser + "',RequestId='" + Reqid + "',PfNo='" + oUser + "')", {
          filters: filters,
          success: this.getMedReimDetailsSuccess.bind(this),
          error: this.getMedReimDetailsError.bind(this)
        });
      },

      onPressCancel: function () {
        this.refreshData();
      },

      getMedReimDetailsError: function (oError) {
        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
        var sMessage = JSON.parse(oError.responseText).error.message.value;
        this._MessageBox(sMessage, bCompact);
        this.refreshData();
      },

      _MessageBox: function (pMessage, bCompact) {
        MessageBox.error(
          pMessage,
          {
            styleClass: bCompact ? "sapUiSizeCompact" : "",
          }
        );
      },

      getMedReimDetailsSuccess: function (oData) {
        var url = window.location.href.split('#')[0];
        if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
          that.OTP();
        } else {
          this.getView().getModel("MediAidReimLocalMDL").setProperty("/Name", oData.Name);
          this.getView().getModel("MediAidReimLocalMDL").setProperty("/Pernr", Number(oData.PfNo).toString());
          this.getView().getModel("MediAidReimLocalMDL").setProperty("/Cadre", oData.Cadre);
          this.getView().getModel("MediAidReimLocalMDL").setProperty("/CadreTxt", oData.CadreTxt);
          this.getView().getModel("MediAidReimLocalMDL").setProperty("/MediZone", oData.MediZone);
          this.getView().getModel("MediAidReimLocalMDL").setProperty("/MediZoneTxt", oData.MediZoneTxt);
          this.getView().getModel("MediAidReimLocalMDL").setProperty("/Branch", oData.Branch);
          this.getView().getModel("MediAidReimLocalMDL").setProperty("/MediAccNo", oData.MediAccNo);
          this.getView().getModel("MediAidReimLocalMDL").setProperty("/BranchTxt", oData.BranchTxt);
          this.getView().getModel("MediAidReimLocalMDL").setProperty("/MedEligblty", oData.MedEligblty);
          this.getView().getModel("MediAidReimLocalMDL").setProperty("/CurrYearBal", oData.CurrYearBal);

          var filters = [];
          filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, oUser));
          this.getView().getModel("MedAidReimModel").read("/ClaimHistorySet", {
            filters: filters,
            success: function (oData, response) {
              this.getView().getModel("oClaimHistoryModel").setData(oData.results);
            }.bind(this),
            error: function (error, response) {
            }.bind(this)
          });
        }
      },
      onNavToHomePage: function () {
        var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
        oCrossAppNavigator.isIntentSupported(["Shell-home"])
          .done(function (aResponses) { })
          .fail(function () { });
        var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
          target: {
            shellHash: "#Shell-home"
            // semanticObject: "Shell",
            // action: "home"
          }
        }));
        var url = window.location.href.split('#')[0] + hash;
        // sap.m.URLHelper.redirect(url, true);
        sap.m.URLHelper.redirect(url);
      },
      OTP: function () {
        var self = this;
        var oView = self.getView();
        var oDialog = new Dialog({
          title: '',
          type: 'Message',
          content: [
            new Text({
              text: 'Validate Captcha and OTP',
              labelFor: 'sOTP'
            }),
          ],
          beginButton: new Button({
            type: MobileLibrary.ButtonType.Yes,
            text: 'OK',
            press: function () {
              oDialog.destroy();
              that._fOTPSuccess();
            }
          }),
          endButton: new Button({
            text: 'Back',
            press: function () {
              that.onNavToHomePage();
              oDialog.destroy();
              // oDialog.close();
            }
          }),
          afterClose: function () {
            oDialog.destroy();
          }
        });
        oDialog.open();
      },

      _fOTPSuccess: function () {
        sap.ui.core.BusyIndicator.hide();

        var self = that;
        var oView = self.getView();

        oDialog1 = new Dialog({
          title: 'Validate your Captcha and OTP',
          contentWidth: "70%",
          contentHeight: "70%",
          content: [
            new SimpleForm({
              title: 'Validate your Captcha',
              layout: "ResponsiveGridLayout",
              editable: false,
              labelSpanXL: 3,
              labelSpanL: 3,
              labelSpanM: 3,
              labelSpanS: 12,
              adjustLabelSpan: true,
              emptySpanXL: 4,
              emptySpanL: 4,
              emptySpanM: 4,
              emptySpanS: 0,
              columnsXL: 1,
              columnsL: 1,
              columnsM: 1,
              singleContainerFullSize: false,
              content: [
                new TextArea({
                  editable: false,
                  id: 'generatecaptcha',
                }),
                new Button({
                  text: 'Refresh',
                  width: '80%',
                  id: 'idRefresh',
                  press: function () {
                    sap.ui.getCore().byId("idEotp").setVisible(false);
                    sap.ui.getCore().byId("sOTP").setVisible(false);
                    sap.ui.getCore().byId("idValidate").setVisible(false);
                    sap.ui.getCore().byId("captchacheck").setValue("");
                    var alpha = new Array("A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
                      "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
                      "U", "V", "W", "X", "Y", "Z", "a", "b", "c", "d",
                      "e", "f", "g", "h", "i", "j", "k", "l", "m", "n",
                      "o", "p", "q", "r", "s", "t", "u", "v", "w", "x",
                      "y", "z");
                    for (var i = 0; i < 6; i++) {
                      var a = alpha[Math.floor(Math.random() * alpha.length)];
                      var b = Math.ceil(Math.random() * 10) + "";
                      var c = alpha[Math.floor(Math.random() * alpha.length)];
                      var d = alpha[Math.floor(Math.random() * alpha.length)];
                      var e = Math.ceil(Math.random() * 10) + "";
                      var f = alpha[Math.floor(Math.random() * alpha.length)];
                      var g = alpha[Math.floor(Math.random() * alpha.length)];
                    }
                    self.code = a + " " + b + " " + " " + c + " " + d + " " + e + " " + f + " " + g;
                    self.bCode = self.code.split(" ").join("");
                    sap.ui.getCore().byId("generatecaptcha").setValue(self.bCode);
                  }
                }),
                new Label({
                  text: "Please Enter the Captcha"
                }),
                new TextArea('captchacheck', {
                  editable: true,
                  placeholder: 'Enter Captcha',
                  liveChange: function () {
                    $('#captchacheck').on("paste", function (e) {
                      e.preventDefault();
                    });

                  }
                }),
                new Button({
                  text: 'Check',
                  width: '80%',
                  id: 'idCheck',
                  press: function () {
                    self.Input1 = sap.ui.getCore().byId("generatecaptcha").getValue();
                    self.Input2 = sap.ui.getCore().byId("captchacheck").getValue();
                    if (self.Input1 === "") {
                      sap.m.MessageBox.error("Please enter the captcha");
                    }
                    else if (self.Input1 === self.Input2) {
                      sap.m.MessageBox.success("Enter captcha is correct", {
                        title: "Success",
                        actions: [sap.m.MessageBox.Action.OK],
                        EmphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                          if (oAction === "OK") {
                            sap.ui.getCore().byId("captchacheck").setEditable(false);
                            sap.ui.getCore().byId("idCheck").setEnabled(false);
                            sap.ui.getCore().byId("idRefresh").setEnabled(false);
                            var oBackEndModel = that.getOwnerComponent().getModel("MedAidReimModel");
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();

                            oBackEndModel.read("/OTPSet(Pernr='" + oUser + "',OTP_val='')", {
                              success: function (oData, response) {
                                sap.ui.core.BusyIndicator.hide();
                                sap.ui.getCore().byId("idEotp").setVisible(true);
                                sap.ui.getCore().byId("sOTP").setVisible(true);
                                sap.ui.getCore().byId("idValidate").setVisible(true);
                              }.bind(this),
                              error: (that._fBackEndInvocationError)
                            });
                          }
                        }
                      });
                    }
                    else {
                      sap.m.MessageBox.error("Enter captcha is wrong", {
                        title: "Error",
                        actions: [sap.m.MessageBox.Action.OK],
                        EmphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                          if (oAction === "OK") {
                            sap.ui.getCore().byId("captchacheck").setValue("");
                          }
                        }
                      });
                    }
                  }
                }),
                new Label({
                  text: 'Enter Your OTP',
                  labelFor: 'otp',
                  id: 'idEotp',
                  visible: false
                }),
                new TextArea('sOTP', {
                  width: '100%',
                  placeholder: 'Enter OTP',
                  maxLength: 6,
                  showExceededText: true,
                  visible: false
                })
              ]
            }),
          ],
          beginButton: new Button({
            type: MobileLibrary.ButtonType.Validate,
            text: 'Validate',
            id: 'idValidate',
            visible: false,
            press: function () {
              self._sOTP = sap.ui.getCore().byId('sOTP').getValue();
              if (self._sOTP == "") {
                sap.m.MessageBox.error("Please the OTP");
                return;
              }
              var regex = /^([0-9]+\.?[0-9]*|\.[0-9]+)$/;
              var sVal = self._sOTP;
              if (regex.test(sVal)) {
                self._sOTP;
              } else {
                sap.m.MessageBox.warning("Incorrect OTP", {
                  title: "Information",
                  actions: [MessageBox.Action.OK],
                  emphasizedAction: sap.m.MessageBox.Action.OK,
                  onClose: function (oAction) {
                    if (oAction === "OK") {
                      var url = window.location.href.split('#')[0];
                      if ((url.includes("testbomhrms.bankofmaharashtra.bank.in"))) {
                        window.location.href = "https://testbomhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=220";
                      }
                      if ((url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                        window.location.href = "https://bomstaffhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=420";
                      }
                    }
                  }
                });
                return;
              }
              var oBackEndModel = that.getOwnerComponent().getModel("MedAidReimModel");
              oBackEndModel.setUseBatch(false);
              sap.ui.core.BusyIndicator.show();
              oBackEndModel.read("/OTPSet(Pernr='" + oUser + "',OTP_val='" + self._sOTP + "')", {
                success: (that._fupdateOTPSuccess),
                error: (that._fBackEndInvocationError)
              });
              oDialog1.destroy();
              // } else {
              //     sap.m.MessageBox.error("Incorrect OTP", {
              //         title: "Error",
              //         actions: [sap.m.MessageBox.Action.OK],
              //         EmphasizedAction: sap.m.MessageBox.Action.OK,
              //         onClose: function (oAction) {
              //             if (oAction === "OK") {
              //                 window.location.href = "https://testbomhrms.bankofmaharashtra.in:44300/sap/public/bc/icf/logoff?sap-client=220";
              //             }
              //         }
              //     });
              // }
            }
          }),

          endButton: new Button({
            text: 'Cancel',
            press: function () {
              that.onNavToHomePage();
              oDialog1.destroy();
              // oDialog.close();
            }
          }),
          afterClose: function () {
            oDialog1.destroy();
          }
        });

        oDialog1.open();
        that.Captcha();
        that.CaptchaCopy();
      },

      Captcha: function () {
        var self = that;
        var alpha = new Array("A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
          "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
          "U", "V", "W", "X", "Y", "Z", "a", "b", "c", "d",
          "e", "f", "g", "h", "i", "j", "k", "l", "m", "n",
          "o", "p", "q", "r", "s", "t", "u", "v", "w", "x",
          "y", "z");
        for (var i = 0; i < 6; i++) {
          var a = alpha[Math.floor(Math.random() * alpha.length)];
          var b = Math.ceil(Math.random() * 10) + "";
          var c = alpha[Math.floor(Math.random() * alpha.length)];
          var d = alpha[Math.floor(Math.random() * alpha.length)];
          var e = Math.ceil(Math.random() * 10) + "";
          var f = alpha[Math.floor(Math.random() * alpha.length)];
          var g = alpha[Math.floor(Math.random() * alpha.length)];
        }
        var code = a + " " + b + " " + " " + c + " " + d + " " + e + " " + f + " " + g;
        var bCode = code.split(" ").join("");
        sap.ui.getCore().byId("generatecaptcha").setValue(bCode);
      },

      _fupdateOTPSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        var oUser = oData.Pernr;
        if (oData.Status == "X") {
          that.getMedReimDetails(oUser, otherUser);
        }
        else {
          sap.m.MessageBox.error("Incorrect OTP", {
            title: "Error",
            actions: [sap.m.MessageBox.Action.OK],
            EmphasizedAction: sap.m.MessageBox.Action.OK,
            onClose: function (oAction) {
              if (oAction === "OK") {
                var url = window.location.href.split('#')[0];
                if ((url.includes("testbomhrms.bankofmaharashtra.bank.in"))) {
                  window.location.href = "https://testbomhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=220";
                }
                if ((url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                  window.location.href = "https://bomstaffhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=420";
                }
              }
            }
          });
        }
      },

      CaptchaCopy: function () {
        $('#captchacheck').on("paste", function (e) {
          e.preventDefault();
        });
      },

      _fBackEndInvocationError: function (oData, response) {
        sap.ui.core.BusyIndicator.hide();
        var Mssg = oData.responseText.slice(72, 97);
        sap.m.MessageBox.error(Mssg, {
          title: "Error",
          actions: [sap.m.MessageBox.Action.OK],
          EmphasizedAction: sap.m.MessageBox.Action.OK,
          onClose: function (oAction) {
            if (oAction === "OK") {
              that.onNavToHomePage();
              oDialog1.destroy();
              // window.location.href = "https://testbomhrms.bankofmaharashtra.in:44300/sap/bc/ui5_ui5/ui2/ushell/shells/abap/FioriLaunchpad.html?sapclient=220#Zreimbursementall-display";
            }
          }
        });
      },
      onPressSelfUser: function () {
        if (sap.ushell) {
          var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
          var oUser = fnGetuser.substring(2, 7);
        }
        else {
          // var oUser = "25646";
        }
        var otherUser = "";
        this.getMedReimDetails(oUser, otherUser);
        var filters = [];
        filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, oUser));
        this.getView().getModel("MedAidReimModel").read("/ClaimHistorySet", {
          filters: filters,
          success: function (oData, response) {
            this.getView().getModel("oClaimHistoryModel").setData(oData.results);
          }.bind(this),
          error: function (error, response) {
          }.bind(this)
        });
      },
      onSwitchUserCancel: function () {
        this.oSwitchUserDialog.destroy();
        this.oSwitchUserDialog = null;

      },

      onSwitchUserOk: function (oEvent) {
        var otherUser = sap.ui.getCore().byId('idSwitchUserInput').getValue();
        if (otherUser) {
          this.oSwitchUserDialog.close();
          sap.ui.getCore().byId('idSwitchUserInput').setValue("");
          this.oSwitchUserDialog.destroy();
          this.oSwitchUserDialog = null;
          var oUser = this.getView().getModel("MediAidReimLocalMDL").getProperty("/Pernr");
          this.getMedReimDetails(oUser, otherUser);
          var filters = [];
          filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, otherUser));
          this.getView().getModel("MedAidReimModel").read("/ClaimHistorySet", {
            filters: filters,
            success: function (oData, response) {
              this.getView().getModel("oClaimHistoryModel").setData(oData.results);
            }.bind(this),
            error: function (error, response) {
            }.bind(this)
          });
        } else {
          this.oSwitchUserDialog.close();
        }
      },

      onPressSwitchUser: function (oEvent) {
        if (!this.oSwitchUserDialog) {
          this.oSwitchUserDialog = sap.ui.xmlfragment(
            "zbreimbursement7in1.Fragment.SwitchUserDialog", this);
          this.getView().addDependent(this.oSwitchUserDialog);
        }
        this.oSwitchUserDialog.open();
      },
      onDiseaseChange: function (oEvent) {
        var value = oEvent.getSource().getValue();
        if (value) {
          oEvent.getSource().setValueState("None");
          if (!isNaN(value)) {
            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
            var sMessage = "Enter a valid disease";
            sap.m.MessageBox.error(
              sMessage, {
              styleClass: bCompact ? "sapUiSizeCompact" : ""
            });
            oEvent.getSource().setValueState("Error");
          } else {
            oEvent.getSource().setValueState("None");
          }
        }
      },

      onDependantChange: function (oEvent) {
        if (oEvent.getSource().getValue()) {
          oEvent.getSource().setValueState("None");
        }
      },

      onConsFeeChange: function (oEvent) {
        var value = oEvent.getSource().getValue();
        var oRow = oEvent.getSource().getParent();
        var oCells = oRow.getCells();
        var total = 0;
        for (var i = 2; i < 5; i++) {
          var colVal = oCells[i].getValue();
          if (isNaN(colVal)) {
            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
            var sMessage = "Enter a numeric Value";
            sap.m.MessageBox.error(
              sMessage, {
              styleClass: bCompact ? "sapUiSizeCompact" : ""
            });
            oCells[i].setValueState("Error");

          } else {
            oCells[i].setValueState("None");
            if (colVal) {
              total = total + parseFloat(colVal);
            }
          }
        }

        oCells[5].setValue(total.toFixed(2).toString());
        this.calculateTotalAmount();
        if (value) {
          oEvent.getSource().setValue(parseFloat(value).toFixed(2).toString());
        }
      },

      onClinicFeeChange: function (oEvent) {
        var value = oEvent.getSource().getValue();
        var oRow = oEvent.getSource().getParent();
        var oCells = oRow.getCells();
        var total = 0;
        for (var i = 2; i < 5; i++) {
          var colVal = oCells[i].getValue();
          if (isNaN(colVal)) {
            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
            var sMessage = "Enter a numeric Value";
            sap.m.MessageBox.error(
              sMessage, {
              styleClass: bCompact ? "sapUiSizeCompact" : ""
            });
            oCells[i].setValueState("Error");

          } else {
            oCells[i].setValueState("None");
            if (colVal) {
              total = total + parseFloat(colVal);
            }
          }
        }

        oCells[5].setValue(total.toFixed(2));
        this.calculateTotalAmount();
        if (value) {
          oEvent.getSource().setValue(parseFloat(value).toFixed(2));
        }

      },
      onMedicineChange: function (oEvent) {
        var value = oEvent.getSource().getValue();
        var oRow = oEvent.getSource().getParent();
        var oCells = oRow.getCells();
        var total = 0;
        for (var i = 2; i < 5; i++) {
          var colVal = oCells[i].getValue();
          if (isNaN(colVal)) {
            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
            var sMessage = "Enter a numeric Value";
            sap.m.MessageBox.error(
              sMessage, {
              styleClass: bCompact ? "sapUiSizeCompact" : ""
            });
            oCells[i].setValueState("Error");

          } else {
            oCells[i].setValueState("None");

            if (colVal) {
              total = total + parseFloat(colVal);
            }
          }
        }

        oCells[5].setValue(total.toFixed(2));
        this.calculateTotalAmount();
        if (value) {
          oEvent.getSource().setValue(parseFloat(value).toFixed(2));
        }
      },
      calculateTotalAmount: function () {
        debugger;
        var items = this.getView().byId("idMedAidReimTable").getItems();
        if (items.length > 0) {
          var totalAmount = 0;
          for (var i = 0; i < items.length; i++) {
            var obj = items[i].getBindingContext("oMedAidReimListModel").getObject();
            totalAmount = parseFloat(totalAmount) + parseFloat(obj.TotalAmount);
          }
        }
        this.getView().getModel("MediAidReimLocalMDL").setProperty("/TotalAmount", totalAmount.toFixed(2));
      },

      _onMonthYearSelect: function (oEvent) {
        var selectedYear = oEvent.getSource().getValue().substring(6, 10);
        var oDateFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
          pattern: "yyyy"
        });
        var year = oDateFormat.format(new Date());
        var difference = Math.abs(year - selectedYear);
        var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
        if (selectedYear > year) {
          var sMessage = oResourceBundle.getText("futureDateError");
          this.getView().getModel("MediAidReimLocalMDL").setProperty("/DetailsVisible", false);
          sap.m.MessageBox.error(
            sMessage, {
            styleClass: bCompact ? "sapUiSizeCompact" : "",
            onClose: function (oAction) {
              if (oAction === "CLOSE") {
                that.getView().getModel("MediAidReimLocalMDL").setProperty("/DetailsVisible", false);
                that.getView().getModel("MediAidReimLocalMDL").setProperty("/submitEnable", false);

              }
            }
          });
        } else {
          if (difference > 3) {
            var sMessage = oResourceBundle.getText("3YearsError");
            this.getView().getModel("MediAidReimLocalMDL").setProperty("/DetailsVisible", false);
            sap.m.MessageBox.error(
              sMessage, {
              styleClass: bCompact ? "sapUiSizeCompact" : ""
            });
          }
          this.getView().getModel("MedAidReimModel").read("/DependentsSet", {
            success: function (oData, response) {
              this.getView().getModel("oDependentListModel").setData(oData.results);
            }.bind(this),
            error: function (error, response) {
            }.bind(this)
          });
        }

        this.getView().getModel("MediAidReimLocalMDL").setProperty("/DetailsVisible", true);
        var year = oEvent.getSource().getValue().substr(6, 9);
        this.getView().getModel("MediAidReimLocalMDL").setProperty("/ClaimYear", year);
        this.getView().getModel("MediAidReimLocalMDL").setProperty("/submitEnable", true);
        var oUser = "";
        var otherUser = "";
        this.getMedReimDetails(oUser, otherUser);
      },

      handleFullScreen: function () {
        var sLayout = "MidColumnFullScreen";
        this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
        this.getView().getModel("MediAidReimLocalMDL").setProperty("/fullScreen", false);
        this.getView().getModel("MediAidReimLocalMDL").setProperty("/exitFullScreen", true);
      },

      handleExitFullScreen: function () {
        var sLayout = "TwoColumnsMidExpanded";
        this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
        this.getView().getModel("MediAidReimLocalMDL").setProperty("/fullScreen", true);
        this.getView().getModel("MediAidReimLocalMDL").setProperty("/exitFullScreen", false);
      },

      handleClose: function () {
        var sLayout = "OneColumn";
        this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
      },

      onAddItem: function (oEvent) {
        var Model = this.getView().getModel("oMedAidReimListModel").getData();
        Model.push({
          "MDep": "",
          "MNameOfAilDis": "",
          "MConsulFee": "",
          "MClinicExamFee": "",
          "MMedicines": "",
          "TotalAmount": ""
        });
        this.getView().getModel("oMedAidReimListModel").setData(Model);
      },

      onDeleteItem: function (oEvent) {
        debugger;
        var selectedItem = this.getView().byId("idMedAidReimTable").getSelectedItem().getBindingContext("oMedAidReimListModel").getPath().split("/")[1];
        var oModel = this.getView().getModel("oMedAidReimListModel");
        var oData = oModel.getData();
        oData.splice(selectedItem, 1);
        this.getView().getModel("oMedAidReimListModel").setData(oData);
        this.calculateTotalAmount();
      },

      onCancel: function (oEvent) {
      },

      validateRequest: function () {
        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
        var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
        var items = this.getView().byId("idMedAidReimTable").getItems();
        if (items.length > 0) {

          for (var i = 0; i < items.length; i++) {
            var obj = items[i].getBindingContext("oMedAidReimListModel").getObject();
            if (!obj.MDep) {
              items[i].getCells()[0].setValueState("Error")
              var sMessage = oResourceBundle.getText("dependantError");
              sap.m.MessageBox.error(
                sMessage, {
                styleClass: bCompact ? "sapUiSizeCompact" : ""
              });
              return false;
            } else {
              if (!obj.MNameOfAilDis) {
                items[i].getCells()[1].setValueState("Error")
                var sMessage = oResourceBundle.getText("ailmentError");
                sap.m.MessageBox.error(
                  sMessage, {
                  styleClass: bCompact ? "sapUiSizeCompact" : ""
                });
                return false;
              } else {
                if ((!obj.MConsulFee) && (!obj.MClinicExamFee) && (!obj.MMedicines)) {
                  var sMessage = oResourceBundle.getText("amountError");
                  sap.m.MessageBox.error(
                    sMessage, {
                    styleClass: bCompact ? "sapUiSizeCompact" : ""
                  });
                  return false;
                }
              }
            }
          }

          var declaration = this.getView().getModel("MediAidReimLocalMDL").getProperty("/Declaration");
          if (declaration) {
            var EligibleAmount = this.getView().getModel("MediAidReimLocalMDL").getProperty("/CurrYearBal");
            var TotalAmount = this.getView().getModel("MediAidReimLocalMDL").getProperty("/TotalAmount");
            if (Number(TotalAmount) === 0) {
              var sMessage = "Total claim amount can't be zero"
              sap.m.MessageBox.error(
                sMessage, {
                styleClass: bCompact ? "sapUiSizeCompact" : ""
              });
              return false;
            } else {
              // commenting Validations for eligible amount
              // if (parseFloat(EligibleAmount) < parseFloat(TotalAmount)) {
              //     var sMessage = oResourceBundle.getText("eligibleAmountError");
              //     sap.m.MessageBox.error(
              //     sMessage, {
              //     styleClass: bCompact ? "sapUiSizeCompact" : ""
              //     });
              //     return false;
              // } else {
              // var oUploadCollection = this.getView().byId("UploadCollection");
              // var length = oUploadCollection.getItems().length;
              // if (length < 1) {
              // var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
              // var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
              // var sMessage = oResourceBundle.getText("validateBills");
              // MessageBox.error(
              //     sMessage,
              //     {
              //     styleClass: bCompact ? "sapUiSizeCompact" : "",
              //     });
              // return false;
              // }
              return true;
              // }
            }
          } else {
            var sMessage = oResourceBundle.getText("declarationError");
            sap.m.MessageBox.error(
              sMessage, {
              styleClass: bCompact ? "sapUiSizeCompact" : ""
            });
            return false;
          }

        } else {
          var sMessage = oResourceBundle.getText("noEntriesError");
          sap.m.MessageBox.error(
            sMessage, {
            styleClass: bCompact ? "sapUiSizeCompact" : ""
          });
        }
      },


      onPressSubmit: function (oEvent) {
        if (this.validateRequest()) {
          var busy = new sap.m.BusyDialog();
          busy.open();
          this.getView().getModel("MediAidReimLocalMDL").setProperty("/submitEnable", false);
          var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
            pattern: "yyyyMMddHHmmss"
          });
          var PfNo = this.getView().getModel("MediAidReimLocalMDL").getProperty("/Pernr");
          this.reqKey = "MED" + oDateTimeInstance.format(new Date()) + PfNo;
          var oModel = this.getView().getModel("oMedAidReimModel");
          var claimYear = this.getView().getModel("MediAidReimLocalMDL").getProperty("/ClaimYear");
          var itemData = this.getView().byId("idMedAidReimTable").getModel('oMedAidReimListModel').getData();
          var Name = this.getView().getModel("MediAidReimLocalMDL").getProperty("/Name");
          var Cadre = this.getView().getModel("MediAidReimLocalMDL").getProperty("/Cadre");
          var CadreTxt = this.getView().getModel("MediAidReimLocalMDL").getProperty("/CadreTxt");
          var MediZone = this.getView().getModel("MediAidReimLocalMDL").getProperty("/MediZone");
          var MediZoneTxt = this.getView().getModel("MediAidReimLocalMDL").getProperty("/MediZoneTxt");
          var Branch = this.getView().getModel("MediAidReimLocalMDL").getProperty("/Branch");
          var MediAccNo = this.getView().getModel("MediAidReimLocalMDL").getProperty("/MediAccNo");
          var BranchTxt = this.getView().getModel("MediAidReimLocalMDL").getProperty("/BranchTxt");
          var eligibility = this.getView().getModel("MediAidReimLocalMDL").getProperty("/MedEligblty");
          var currYearBalance = this.getView().getModel("MediAidReimLocalMDL").getProperty("/CurrYearBal");
          var claimDate = this.getView().getModel("MediAidReimLocalMDL").getProperty("/ClaimDate");
          var totalAmount = this.getView().getModel("MediAidReimLocalMDL").getProperty("/TotalAmount");
          var oData = {
            "PfNo": PfNo,
            "ClaimDate": claimDate,
            "ClaimAmnt": totalAmount,
            "RequestId": this.reqKey,
            "MedEligblty": eligibility,
            "PerClaimYr": claimYear,
            "CurrYearBal": currYearBalance,
            "MedAidItemNav": itemData,
            "Name": Name,
            "MediAccNo": MediAccNo,
            "Cadre": Cadre,
            "CadreTxt": CadreTxt,
            "MediZone": MediZone,
            "MediZoneTxt": MediZoneTxt,
            "Branch": Branch,
            "BranchTxt": BranchTxt,
            "ClaimStatus": "P"
          }
          this.submitAttachments();
          var oDataModel = this.getView().getModel("MedAidReimModel");
          oDataModel.create("/MedicalAidHeadSet", oData, {
            success: function (oData, response) {
              oDataModel.setUseBatch(true);
              var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
              sap.m.MessageBox.success(
                "Request " + this.reqKey + " has been successfully submitted", {
                styleClass: bCompact ? "sapUiSizeCompact" : ""
              });
              busy.close();
              this.refreshData();
            }.bind(this),
            error: function (oError) {
              busy.close();
              that.getView().getModel("MediAidReimLocalMDL").setProperty("/submitEnable", true);
              var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
              var sMessage = JSON.parse(oError.responseText).error.message.value;
              sap.m.MessageBox.error(
                sMessage, {
                styleClass: bCompact ? "sapUiSizeCompact" : ""
              });
            }.bind(this)
          });
        }
      },

      refreshData: function () {
        this.getView().getModel("MediAidReimLocalMDL").setProperty("/DetailsVisible", false);
        this.getView().getModel("MediAidReimLocalMDL").setProperty("/submitEnable", false);
        this.getView().getModel("MediAidReimLocalMDL").setProperty("/ClaimDate", "");
        this.getView().getModel("MediAidReimLocalMDL").setProperty("/Claimyear", "");
        this.getView().getModel("oMedAidReimListModel").setData([]);
        this.getView().getModel("AttachmentModel").setData([]);
        this.getView().getModel("MediAidReimLocalMDL").setProperty("/Declaration", false);
        this.getView().getModel("MediAidReimLocalMDL").setProperty("/TotalAmount", "");
        var attachModel = this.getView().getModel("AttachmentModel").setData([]);
        this.getView().byId("UploadCollection").removeAllItems();
        this.onAddItem();
        var filters = [];
        var pernr = this.getView().getModel("MediAidReimLocalMDL").getProperty("/Pernr");
        filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, pernr));
        this.getView().getModel("MedAidReimModel").read("/ClaimHistorySet", {
          filters: filters,
          success: function (oData, response) {
            this.getView().getModel("oClaimHistoryModel").setData(oData.results);
          }.bind(this),
          error: function (error, response) {
          }.bind(this)
        });
      },

      submitAttachments: function () {
        var attachments = [];
        var attachData = this.getView().getModel("AttachmentModel").getData();
        var Uploaddata = this.getView().byId("UploadCollection").getItems();
        var oDataModel = this.getView().getModel("MedAidReimModel");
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
            this.slug = attachments[i].Pernr + "|" + this.reqKey + "|" + attachments[i].FileName + "|" + "MedAid";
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
              },
              error: function (error, response) {
              }
            })
          }
        }
      },

      onChange: function (oEvent) {
        var oDataModel = this.getView().getModel("FestAdvModel");
        var oData = oDataModel.getData();
        var oUploadCollection = oEvent.getSource();
        var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
        oDataModel.refreshSecurityToken();
        // Header Token
        var oCustomerHeaderToken = new UploadCollectionParameter({
          name: "x-csrf-token",
          value: "securityTokenFromModel"
        });
        oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
        var attachments = [];
        attachments.push(oEvent.getParameters().files[0]);

        var token = oCustomerHeaderToken.getProperty("value");
        var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
          pattern: "yyyyMMddHHmmss"
        });
        var pernr = this.getView().getModel("MediAidReimLocalMDL").getProperty("/Pernr");
        var RequestId = "MED" + oDateTimeInstance.format(new Date()) + pernr;
        attachments[0].Pernr = pernr;
        attachments[0].ReqId = RequestId;
        attachments[0].CreateDate = attachments[0].lastModifiedDate;
        attachments[0].FileName = attachments[0].name;
        attachments[0].Size = attachments[0].size;
        attachments[0].MimeType = attachments[0].type;
        attachments[0].AppName = attachments[0].name;
        attachments[0].Value = this.oUser;
        var data = JSON.parse(JSON.stringify(attachments));
        var attachModel = this.getView().getModel("AttachmentModel").getData();
        attachModel.push(attachments[0]);
      },

      onFileDeleted: function (oEvent) {
        this.deleteItemById(oEvent.getParameter("documentId"));
      },

      onStartUpload: function (oEvent) {
        var oUploadCollection = this.getView().byId("UploadCollection");
        var cFiles = oUploadCollection.getItems().length;
        var uploadInfo = cFiles + " file(s)";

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
      }
    });
  });