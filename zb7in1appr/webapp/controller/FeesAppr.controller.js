
sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/m/MessageBox",
  "sap/ui/model/json/JSONModel"
], function (Controller, MessageBox, JSONModel) {
  "use strict";
  var ES_HEADER = "/CoursePriorApproveSet";
  var NAV_ATTACH = "ToATTACHSet";

  function safeDecode(v) {
    try { return decodeURIComponent(v); } catch (e) { return v; }
  }

  return Controller.extend("zb7in1appr.controller.FeesAppr", {

    onInit: function () {

      this.getView().setModel(new JSONModel([]), "AttachModel");

      var oModel = this.getView().getModel("FeesModel");
      if (oModel && oModel.setUseBatch) {
        oModel.setUseBatch(false);
      }

      this.getOwnerComponent().getRouter().getRoute("FeesAppr")
        .attachPatternMatched(this._onObjectMatched, this);
    },

    _onObjectMatched: async function (oEvent) {
      var sPfNo = safeDecode(String(oEvent.getParameter("arguments").PfNo || "").trim());
      var sReqId = safeDecode(String(oEvent.getParameter("arguments").RequestId || "").trim());

      if (!sPfNo) {
        MessageBox.error("Invalid navigation parameters: Missing PfNo (PF_NO).");
        return;
      }

      var oModel = this.getView().getModel("FeesModel");
      if (!oModel) {
        MessageBox.error("Model 'FeesModel' is not set on the view/component.");
        return;
      }

      this._sPfNo = sPfNo;
      this._sReqId = sReqId;

      this.getView().setBusy(true);

      try {
        await oModel.metadataLoaded();
      } catch (e) {
        this.getView().setBusy(false);
        MessageBox.error("Failed to load service metadata. Please refresh and try again.");
        return;
      }
      var sKeyPath;
      try {
        sKeyPath = oModel.createKey(ES_HEADER, { PF_NO: sPfNo });
      } catch (e) {
        this.getView().setBusy(false);
        MessageBox.error("Unable to build key for CoursePriorApproveSet.");
        return;
      }
      oModel.read(sKeyPath, {
        urlParameters: {
          "$expand": NAV_ATTACH,
          "$format": "json"
        },
        success: function (oData /*, response */) {
          this._applyHeader(oData || {});
          var aAttach = [];
          if (oData && oData[NAV_ATTACH] && Array.isArray(oData[NAV_ATTACH].results)) {
            aAttach = oData[NAV_ATTACH].results;
          }
          if (this._sReqId && aAttach.length) {
            var sReqIdLocal = this._sReqId;
            aAttach = aAttach.filter(function (row) {
              return String(row.REQ_ID || "") === sReqIdLocal;
            });
          }

          this.getView().getModel("AttachModel").setData(aAttach);
          this.getView().setBusy(false);
        }.bind(this),
        error: function (oErr) {
          this.getView().setBusy(false);
          var msg = "Unable to load Fees (header + attachments).";
          try {
            if (oErr && oErr.responseText) {
              var j = JSON.parse(oErr.responseText);
              if (j && j.error && j.error.message && j.error.message.value) {
                msg = j.error.message.value;
              }
            }
          } catch (ignore) { }
          MessageBox.error(msg);
        }.bind(this)
      });
    },
    _applyHeader: function (oData) {
      this.byId("idEmpApptext").setText("Name : " + (oData.NAME || ""));
      this.byId("idEmpApptextsnapped").setText(oData.NAME || "");
      this.byId("idempAppId").setText(oData.PF_NO || "");

      var sBranch = (oData.BRANCH || "");
      var sBranchTxt = (oData.BRANCH_TEXT || "");
      this.byId("idBankBranchCode").setText(sBranchTxt + (sBranch ? " (" + sBranch + ")" : ""));

      var sCadre = (oData.CADRE || "");
      var sCadreTxt = (oData.CADRE_TEXT || "");
      this.byId("idDesignation").setText(sCadreTxt + (sCadre ? " (" + sCadre + ")" : ""));

      var sZone = (oData.ZZONE || "");
      var sZoneTxt = (oData.ZZONE_TEXT || "");
      this.byId("idZone").setText(sZoneTxt + (sZone ? " (" + sZone + ")" : ""));

      this.byId("idtotinput").setText(oData.AMOUNT || "");
    },

    
onPressStatus: function (oEvent) {
  var oButton = oEvent.getSource();
  var sBtnId = oButton.getId();
  var sStatus = "";
  if (sBtnId.indexOf("idBtnApprove") !== -1) {
    sStatus = "A"; 
  } else if (sBtnId.indexOf("idBtnReject") !== -1) {
    sStatus = "R";  
  } else if (sBtnId.indexOf("idBtnSB") !== -1) {
    sStatus = "B";  
  }

  var sPfNo = this._sPfNo;        
  var sReqId = this._sReqId;       
  var oModel = this.getView().getModel("FeesModel");

  if (!oModel) {
    sap.m.MessageBox.error("Model 'FeesModel' is not set.");
    return;
  }
  if (sStatus === "R") {
    var that = this;
    var oDialog = new sap.m.Dialog({
      title: "Reject Reason",
      type: "Message",
      content: [
        new sap.m.TextArea("idRejectReason", {
          width: "100%",
          placeholder: "Enter rejection reason...",
          maxLength: 200
        })
      ],
      beginButton: new sap.m.Button({
        text: "Submit",
        press: function () {
          var sReason = sap.ui.getCore().byId("idRejectReason").getValue().trim();
          if (!sReason) {
            sap.ui.getCore().byId("idRejectReason").setValueState("Error");
            return;
          }
          oDialog.close();
          that._doUpdateCourseFee(sStatus, sReason);
        }
      }),
      endButton: new sap.m.Button({
        text: "Cancel",
        press: function () { oDialog.close(); }
      })
    });
    oDialog.open();
  } else {
    this._doUpdateCourseFee(sStatus, "");
  }
},
_doUpdateCourseFee: function (sStatus, sReason) {
  var oModel = this.getView().getModel("FeesModel");
  var sPfNo = this._sPfNo;
  var sKeyPath;

  try {
    sKeyPath = oModel.createKey("/CoursePriorApproveSet", { PF_NO: sPfNo });
  } catch (e) {
    sap.m.MessageBox.error("Unable to build update key for CoursePriorApproveSet.");
    return;
  }

  var oPayload = {
    PF_NO: sPfNo,
    APPROVAL_STATUS: sStatus,     
    REJECTION_REASON: sReason    
  };

  sap.ui.core.BusyIndicator.show(0);

  oModel.update(sKeyPath, oPayload, {
    success: function () {
      sap.ui.core.BusyIndicator.hide();
      var msg = (sStatus === "A") ? "Approved Successfully"
              : (sStatus === "R") ? "Rejected Successfully"
              : "Sent Back Successfully";

      sap.m.MessageBox.success(msg, {
        onClose: function () {
          sap.ui.core.UIComponent.getRouterFor(this).navTo("Approval");
        }.bind(this)
      });
    }.bind(this),

    error: function (oErr) {
      sap.ui.core.BusyIndicator.hide();
      var msg = "Update failed.";
      try {
        if (oErr && oErr.responseText) {
          var j = JSON.parse(oErr.responseText);
          msg = j.error.message.value || msg;
        }
      } catch (e) { }
      sap.m.MessageBox.error(msg);
    }
  });
},

    onPressNavbutton: function () {
      sap.ui.core.UIComponent.getRouterFor(this).navTo("Approval");
    }
  });
});
