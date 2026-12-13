angular.module('Solidus.Organization')
    .controller('ViewOrgPasswordFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	
    	var viewOrgPasswordForm=this;
    	viewPasswordForm.password={};
    	
    	CallRestApi.getRest('appusers/getcredentials?start=0&length=100&appUserId='+$scope.organizationId,function(response){
    		viewOrgPasswordForm.password=response.data;
			},'viewOrgPasswordForm');
    	
    });
