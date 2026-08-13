sap.ui.define(
  [
    "zbtradmreq/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "sap/m/upload/Uploader",
    "zbtradmreq/model/formatter",
  ],
  function (BaseController, JSONModel, MessageBox, MessageToast, UploadCollectionParameter, Uploader, formatter) {
    "use strict";

    var AppType, oServiceModel, sReqId;
    return BaseController.extend("zbtradmreq.controller.Admin", {
      formatter: formatter,
      onInit() {
        this.getOwnerComponent().getRouter().getRoute('Admin').attachPatternMatched(this._onObjectMatched, this);
      },

      _onObjectMatched: function (oEvent) {

        AppType = oEvent.getParameter('arguments').AppType;

        var oModel = new JSONModel([]);
        this.getView().setModel(oModel, "oReqModel");
        var localModel = new JSONModel([]);
        this.getView().setModel(localModel, "localModel");
        var HCancelModel = new JSONModel([]);
        this.getView().setModel(HCancelModel, "HCancelModel");

        var obj = {
          "Attachments": []
        };
        var oModel = new JSONModel(obj);
        this.getView().setModel(oModel, "ProjectData");
        oServiceModel = this.getOwnerComponent().getModel();

        this._fnAPICall("");
      },

      _fnAPICall: function (sParam) {
        var sPernr, sKey;

        if (sap.ushell) {
          var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
          if (fnGetuser !== 'DEFAULT_USER') {
            sPernr = fnGetuser.substr(1, fnGetuser.length);
          } else
            sPernr = "15440"; //Officer
        }
        else {
          sPernr = "15440"; //Officer
        }
        if (sParam !== "") {
          sPernr = sParam;
        }
        sKey = this.getOwnerComponent().getModel().createKey("/HEADERSet", {
          "RequestId": '',
          "Pernr": sPernr,
          "NewBranch": '',
          "AdmReq": 'X',
        });
        this.getView().setBusy(true);
        this.getOwnerComponent().getModel().read(sKey, {
          urlParameters: {
            "$expand": 'ClaimHistorySet,BranchList'
          },

          success: function (oData, response) {
            debugger;
            this.getView().setBusy(false);
            if (oData.Error.length > 0) {
              MessageBox.error(oData.Error);
              that.getView().byId("idSubmit").setEnabled(false);
              that.getView().byId("idCancel").setEnabled(false);
            }

            oData.ClaimHistorySet.results = oData.ClaimHistorySet.results.filter(function (row) {
              if (row.RequestId.includes("NB") === true) {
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


      //F4 for Zone and Branch
      onValueHelpReqZB: function (oEvent, sKey) {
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
        } else if (this.F4Key === "AR") {
          oField = "AR";
          oZone = ""
          oBranch = "";
          sTitle = "Branch";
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
          "zbtradmreq.Fragment.EmployeeF4Help",
          this
        );

        this.getView().addDependent(this._oValueHelpDialogF4Help);
        var oUrlParams = {
          "Field": oField,
          "Search": "",
          "Zone": "",
          "Flag": "",
          "Branch": "",
          "AppType": AppType,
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
        var sValue = oEvent.mParameters.query;
        var oField, oSearch, oAppType;
        if (this.F4Key === "Z") {
          oField = "Z";
          oSearch = sValue;
          oAppType = AppType;
        } else if (this.F4Key === "B") {
          oField = "B";
          oSearch = sValue;
          oAppType = AppType;
        }
        else if (this.F4Key === "R") {
          oField = "R";
          oSearch = sValue;
          oAppType = AppType;
        }
        else if (this.F4Key === "C") {
          oField = "C";
          oSearch = sValue;
          oAppType = AppType;
        }
        else if (this.F4Key === "AR") {
          oField = "AR";
          oSearch = sValue;
          oAppType = AppType;
        }
        else {
          oField = "";
          oSearch = "";
          oAppType = "";
        }
        var oUrlParams = {
          "Field": oField,
          "Search": oSearch,
          "Zone": "",
          "Flag": "",
          "Branch": "",
          "AppType": AppType,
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
          case 'AR':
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

        // if (oPersk === "SU" || oPersk === "SP" || oPersk === "CL" || oPersk === "PT") {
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
          oMes = oMes + "Can't select the same branch again" + "\n";

        }

        if (!oBranchFlag) {
          oMes = oMes + "Please select atleast one Branch to submit" + "\n";
        }
        // }

        if (oReqId === "" || oReqId === null) {
          oMes = oMes + "Request Id can't be Empty" + "\n";
        }

        if (oReason === "" || oReason === null) {
          oMes = oMes + "Reason can't be Empty" + "\n";
        }
        return oMes;
      },

      // Attachment Upload
      onAttachmentPress: function (oEvent) {
        var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
        oEvent.getSource().removeAllItems(); //Not allowing multiple file upload

        var oUploadCollection = oEvent.getSource();
        // Header Token
        var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
          name: "x-csrf-token",
          value: "securityTokenFromModel"
        });
        oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
        //  MessageToast.show("Event change triggered");
        var oModel = this.getView().getModel("ProjectData");
        var oModelData = oModel.getData();
        var obj = {
          "FileContent": fileContent,
          "FileID": Math.floor(Math.random() * 143143),
        };
        oModelData.Attachments = []; //Not allowing multiple file upload
        oModelData.Attachments.push(obj);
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
        }
      },

      onBeforeUploadStarts: function (oEvent) {
        var oModel = this.getView().getModel("ProjectData");
        var oModelData = oModel.getData();
        var iLength = oModelData.Attachments.length;
        for (var k = 0; k < iLength; k++) {
          var p = 0;
          // Header Slug
          var oCustomerHeaderSlug = new sap.m.UploadCollectionParameter({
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
          var oPf_No = this.getView().getModel("oReqModel").getProperty("/Pernr");
          this.slug = oPf_No + "|" + sReqId + "|" + oModelData.Attachments[k].FileContent.name;
          var e = {
            "x-csrf-token": this.token,
            slug: this.slug
          };
          sap.ui.core.BusyIndicator.show(0);
          jQuery.ajax({
            type: "POST",
            url: oServiceModel.sServiceUrl + "/AttachmentSet",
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

              }
            },
            error: function (e) {
              sap.ui.core.BusyIndicator.hide();
            }
          })
        }
      },

      onPressSubmit: function (oEvent) {
        debugger;
        var that = this;

        var oValid = this._fnValidateError();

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
        sReqId = "ART" + oDatTime + sprnr;
        var sPernr = JSON.parse(JSON.stringify(oModel.getProperty("/Pernr")));
        //Reference of ReqId in Model for Attachment
        this.getView().getModel("localModel").setProperty("/RequestId", sReqId);
        oPayload.ClaimHistorySet = [];
        oPayload.ReasonText = this.getView().byId("idReasonD").getValue();
        oPayload.RequestId = sReqId;
        oPayload.InputFlag = "H";
        oPayload.AdmReq = "X";
        oPayload.Pernr = sPernr;
        that.getView().setBusy(true);
        this.getOwnerComponent().getModel().create("/HEADERSet", oPayload, {
          success: function (oData) {
            that.getView().setBusy(false);
            that.onStartUpload();
            if (oData.Error.length > 0) {
              MessageBox.error(oData.Error);
              return false;
            }
            else {
              var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
              sap.m.MessageBox.success("Request: " + sReqId + " submitted and sent for approval ", {
                styleClass: bCompact ? "sapUiSizeCompact" : "",
                title: "Success",
                actions: [sap.m.MessageBox.Action.OK],
                emphasizedAction: sap.m.MessageBox.Action.OK,
                onClose: function (oAction) {
                  // that._fnGoBack();
                  if (oAction === "OK") {
                    that.getOwnerComponent().getRouter().navTo("ListView");
                  }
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
      }
    });
  });
