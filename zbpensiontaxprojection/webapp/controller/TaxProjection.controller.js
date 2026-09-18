sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast",
  "sap/m/MessageBox",
  'sap/m/Dialog',
  'sap/m/Button',
  'sap/m/Text',
  "sap/m/Label",
  "sap/m/TextArea",
  "sap/m/library",
  'sap/ui/layout/form/SimpleForm',
],

  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */

  function (Controller, JSONModel, MessageToast, MessageBox, Dialog, Button, Text, Label, TextArea, MobileLibrary, SimpleForm) {
    "use strict";
    var ButtonType = MobileLibrary.ButtonType;
    var oTaxProjMDL, pernr, OtherPernr, that, oDialog1;
    return Controller.extend("zbpensiontaxprojection.controller.TaxProjection", {
      onAfterRendering: function () {
        this.getView().byId("idFull").setVisible(true);
        this.getView().byId("idExitFull").setVisible(false);
        if (sap.ushell) {
          var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
          pernr = fnGetuser.substring(2, 7);
        }
        else {
          // pernr = "10331";
        }
         pernr = "33343";

        OtherPernr = "";
        this.getEmployeeDetails(pernr, OtherPernr);
        that = this;
      },
      handleFullScreen: function () {
        var sLayout = "MidColumnFullScreen";
        this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
        this.getView().byId("idFull").setVisible(false);
        this.getView().byId("idExitFull").setVisible(true);
      },

      handleExitFullScreen: function () {
        var sLayout = "TwoColumnsMidExpanded";
        this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
        this.getView().byId("idFull").setVisible(true);
        this.getView().byId("idExitFull").setVisible(false);
      },
      //close button will appear on mobile device - for master-detail navigation
      handleClose: function () {
        var sLayout = "OneColumn";
        this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
      },
      getEmployeeDetails: function (pernr, OtherPernr) {
        this.getView().getModel().read("/HeaderSet(Pernr='" + pernr + "',OtherPernr='" + OtherPernr + "')", {
          success: function (oData, response) {
            var url = window.location.href.split('#')[0];
            if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in")) || (oData.Status == "LOGOUT") && ((url.includes("bomstaffhrms.bankofmaharashtra.in")))) {
              that.OTP();
            } else {
              oTaxProjMDL = new JSONModel(oData);
              this.getView().setModel(oTaxProjMDL, "oTaxProjMDL");
              oTaxProjMDL.setDefaultBindingMode("TwoWay");
              oTaxProjMDL.setSizeLimit("10000");
            }
          }.bind(this),
          error: function (oError, response) {
            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
            var sMessage = JSON.parse(oError.responseText).error.message.value;
            sap.m.MessageBox.error(
              sMessage, {
              styleClass: bCompact ? "sapUiSizeCompact" : ""
            });
          }.bind(this)
        });
      },
      //Navigate to Home Page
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
                            var oBackEndModel = that.getOwnerComponent().getModel();
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();

                            oBackEndModel.read("/OTPSet(Pernr='" + pernr + "',OTP_val='')", {
                              success: function (oData, response) {
                                sap.ui.core.BusyIndicator.hide();
                                sap.ui.getCore().byId("idEotp").setVisible(true);
                                sap.ui.getCore().byId("sOTP").setVisible(true);
                                sap.ui.getCore().byId("idValidate").setVisible(true);
                              }.bind(this),
                              error: (that._fBackEndInvocationError1)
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
              // if (OTP == self._sOTP) {
              if (self._sOTP == "") {
                sap.m.MessageBox.error("Please the OTP");
                return;
              }
              var oBackEndModel = that.getOwnerComponent().getModel();
              oBackEndModel.setUseBatch(false);
              sap.ui.core.BusyIndicator.show();
              oBackEndModel.read("/OTPSet(Pernr='" + pernr + "',OTP_val='" + self._sOTP + "')", {
                success: (that._fupdateOTPSuccess),
                error: (that._fBackEndInvocationError1)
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
        if (oData.Status == "X") {
          that.getEmployeeDetails(OtherPernr);
        }
        else {
          sap.m.MessageBox.error("Incorrect OTP", {
            title: "Error",
            actions: [sap.m.MessageBox.Action.OK],
            EmphasizedAction: sap.m.MessageBox.Action.OK,
            onClose: function (oAction) {
              var url = window.location.href.split('#')[0];
              if ((url.includes("testbomhrms.bankofmaharashtra.in"))) {
                window.location.href = "https://testbomhrms.bankofmaharashtra.in:44300/sap/public/bc/icf/logoff?sap-client=220";
              }
              if ((url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                window.location.href = "https://bomstaffhrms.bankofmaharashtra.in/sap/public/bc/icf/logoff?sap-client=420";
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

      _fBackEndInvocationError1: function (oData, response) {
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
            }
          }
        });
      },

      onPressPreview: function () {
        var Pernr = this.getView().getModel("oTaxProjMDL").getProperty("/Pernr");
        var year = this.getView().byId("idSelectYear").getSelectedKey();
        if (year) {
          var opdfViewer = new sap.m.PDFViewer();
          var sServiceURL = this.getView().getModel().sServiceUrl;
          var type = 'P';
          var sSource = sServiceURL + "/TaxProjSet(Pernr='" + Pernr + "',Year='" + year + "',CallType='" + type + "')/$value";
          // window.open(sSource);
          var url1 = window.location.href.split('#')[0];
          if ((sap.ui.Device.system.phone) || (sap.ui.Device.system.phone) && (url1.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.phone) && (url1.includes("bomstaffhrms.bankofmaharashtra.in"))) {
            window.open(sSource);
          } else {
            window.open(sSource, '_parent');
          }
          // opdfViewer.setSource(sSource);
          // opdfViewer.setShowDownloadButton(false);
          // opdfViewer.setTitle("Tax Projection Sheet");
          // opdfViewer.open();
        } else {
          this.getView().byId("idSelectYear").setValueState("Error");
          var sMessage = "Please select a valid Year to proceed";
          var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
          sap.m.MessageBox.error(
            sMessage, {
            styleClass: bCompact ? "sapUiSizeCompact" : ""
          });
        }
      },

      onPressDownload: function () {
        var Pernr = this.getView().getModel("oTaxProjMDL").getProperty("/Pernr");
        var year = this.getView().byId("idSelectYear").getSelectedKey();
        if (year) {
          var sServiceURL = this.getView().getModel().sServiceUrl;
          var type = 'D';
          var url = sServiceURL + "/TaxProjSet(Pernr='" + Pernr + "',Year='" + Year + "',CallType='" + type + "')/$value";
          var url1 = window.location.href.split('#')[0];
          if ((sap.ui.Device.system.phone) || (sap.ui.Device.system.phone) && (url1.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.phone) && (url1.includes("bomstaffhrms.bankofmaharashtra.in"))) {
            window.open(url);
          } else {
            window.open(url, '_parent');
          }
          // window.open(url);
        } else {
          this.getView().byId("idSelectYear").setValueState("Error");
          var sMessage = "Please select a valid Year to proceed";
          var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
          sap.m.MessageBox.error(
            sMessage, {
            styleClass: bCompact ? "sapUiSizeCompact" : ""
          });
        }
      },

      onPressSelfUser: function () {
        if (sap.ushell) {
          var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
          pernr = fnGetuser.substring(2, 7);
        }
        else {
          pernr = "25646";
        }
        //  pernr = "25265";
        OtherPernr = "";

        this.getEmployeeDetails(pernr, OtherPernr);

      },

      // Get details of other user
      onPressSwitchUser: function (oEvent) {
        if (!this.oSwitchUserDialog) {
          this.oSwitchUserDialog = sap.ui.xmlfragment(
            "zincometax.Fragments.SwitchUserDialog", this);
          this.getView().addDependent(this.oSwitchUserDialog);
        }
        this.oSwitchUserDialog.open();
      },
      onSwitchUserOk: function (oEvent) {
        var otherUser = sap.ui.getCore().byId('idSwitchUserInput').getValue();
        if (otherUser) {
          this.oSwitchUserDialog.close();
          sap.ui.getCore().byId('idSwitchUserInput').setValue("");
          this.oSwitchUserDialog.destroy();
          this.oSwitchUserDialog = null;
          var oUser = this.getView().getModel("oTaxProjMDL").getProperty("/Pernr");
          this.getEmployeeDetails(oUser, otherUser);
        } else {
          this.oSwitchUserDialog.close();
        }
      }

    });
  });
