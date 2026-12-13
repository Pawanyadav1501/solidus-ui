angular.module('Solidus.Notification')
    .controller('NotificationListCtrl',
    		 function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,$filter,CallRestApi,$window,$route,$filter) {

    	 var notificationList=this;

    	 notificationList.dtColumns = [
    	    DTColumnBuilder.newColumn("displayMessage").withTitle('Notification'),
    	    DTColumnBuilder.newColumn("notifiedOn").withTitle('Date').renderWith(dateHtml),,
    	]
    	DatatableService.createOTable(this,'uinotifications?operation=getAll',notificationList.dtColumns,DTOptionsBuilder,$rootScope);
    	                 	
    	notificationList.dtInstanceCallback = function(dtInstance){
    	     var datatableObj = dtInstance.DataTable;
    	     notificationList.tableInstance = datatableObj;
    	};
    	                 	 
    	function dateHtml(data, type, full, meta){
    		if(data){
    			return $filter('date')(new Date(full.notifiedOn), 'dd/MM/yyyy  hh:mm a');
 			}else{
 				return '';
 			}
    	}    	 
    	
   });
