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

      fnSensitive: function (oValue) {
        
            if(oValue ==="Y"){
        
        
        return "#0000FF" ;
        }else if(oValue ==="N"){
            return "#808080";
        }
      },

     
  
      
      status: function (oValue) {
        switch (oValue) {
          case 'I':
            return 'Inactive';
          case 'A':
            return 'Active';
         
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
      }
    };
    return formatter;
  }, true);