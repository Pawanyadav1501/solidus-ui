angular.module('Solidus.Notification')
    .controller('NotificationSettingDetailsCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	
    	var notificationSettingDetails=this;
    	
    	CallRestApi.getRest('subscriptions?start=0&length=100',function(response){
    			if(response.data.data){
    		      	  angular.forEach(response.data.data,function(value,index) {
    		      		  if(value.emailSubscribed){
    		      			value['emailSubscribed']='Yes';
    		      		  }else{
    		      			value['emailSubscribed']='No';
    		      		  }
    		      		  if(value.uiSubscribed){
    		      			value['uiSubscribed']='Yes';
    		      		  }else{
    		      			value['uiSubscribed']='No';
    		      		  }
    		      		  if(value.smsSubscribed){
    		      			value['smsSubscribed']='Yes';
    		      		  }else{
    		      			value['smsSubscribed']='No';
    		      		  }
    		      	  });
    				}
    			notificationSettingDetails.subscriptions=response.data.data;
    	 });
    
  });
