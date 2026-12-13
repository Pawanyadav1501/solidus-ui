angular.module('Solidus.Notification').controller('NotificationAlertCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {

    	var notificationAlert=this;
    	
    	notificationAlert.notifications=$scope.notifications;
    	
    	notificationAlert.markSeenNotification=function(){
    		if(notificationAlert.notifications.length>0){
    			//$rootScope.main.notifications.totalResult=0;
    			CallRestApi.putRest('uinotifications',null,function(response){
    				ngDialog.close();
    				$rootScope.notificationDialogDetail=null;
    			});
    		}
    	 }
    
  });
