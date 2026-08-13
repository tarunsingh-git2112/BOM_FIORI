sap.ui.define(["sap/ui/core/format/DateFormat"], function (DateFormat) {
    "use strict";
    var formatter = {
  
      dateFormat: function (oDate) {
        var formattedDate;
      
            if(oDate !==""){
          var oFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
            pattern: "dd/MM/yyyy"
          });
          formattedDate = oFormat.format(oDate);
        
        return formattedDate;
        }
      },
      fnApprovalstatus: function (oValue) {
        switch (oValue) {
          case 'P':
            return 'Pending';
          case 'A':
            return 'Approved';
            case 'R':
                return 'Rejected';
        }
      },
      fnRemoveZero:function(oValue){
        if(oValue){
          return parseInt(oValue) ; 
        }
      }
    };
    return formatter;
  }, true);