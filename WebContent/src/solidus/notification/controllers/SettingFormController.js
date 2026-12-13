angular.module('Solidus.Notification')
    .controller('NotificationSettingFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,$location) {
    	
    	var notificationSettingFrom=this;
    	
    	CallRestApi.getRest('subscriptions?start=0&length=100',function(response){
    		notificationSettingFrom.subscriptions=response.data.data;
    	 },'notificationSettingForm');
    	
    	notificationSettingFrom.submit=function(){
            CallRestApi.putRest('subscriptions',notificationSettingFrom.subscriptions,function(response){
            	$location.path('/notificationsettings');
			},'notificationSettingForm');
    	}
  });
