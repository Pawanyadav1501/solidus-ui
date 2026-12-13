angular.module('Solidus.Employee')
    .controller('ViewPasswordFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	
    	var viewPasswordForm=this;
    	viewPasswordForm.password={};
    	
    	CallRestApi.getRest('appusers/getcredentials?start=0&length=100&appUserId='+$scope.employeeId,function(response){
    		viewPasswordForm.password=response.data;
			},'viewPasswordForm');
    	
    });
