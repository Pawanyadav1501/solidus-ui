angular.module('Solidus.Organization')
    .controller('OrganizationAdminFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	
    	var organizationAdminForm=this;
    	organizationAdminForm.organizationAdmin={};
    	organizationAdminForm.readonly=false;
    	organizationAdminForm.organizations = [];

    	if($scope.organizationAdminId){
    		CallRestApi.getRest('organizationadmins/'+$scope.organizationAdminId,function(response){
    			organizationAdminForm.organizationAdmin=response.data;
    			if (organizationAdminForm.organizationAdmin.organization)
    				organizationAdminForm.organizations.push(organizationAdminForm.organizationAdmin.organization);
    			organizationAdminForm.readonly=true;
    		},'organizationAdminForm');
    	} else {
	    	CallRestApi.getRest('organizations?start=0&length=100',function(response){
	    		organizationAdminForm.organizations=response.data.data;
	   	 	},'organizationAdminForm');
    	}

    	organizationAdminForm.submit=function(){
    		if($scope.organizationAdminId){
    			CallRestApi.putRest('organizationadmins',organizationAdminForm.organizationAdmin,function(response){
    				ngDialog.close();
    			},null,'organizationAdminForm');
    		}else{
    			CallRestApi.postRest('organizationadmins',organizationAdminForm.organizationAdmin,function(response){
    				ngDialog.close();
    			},'organizationAdminForm');
    		}
    	}
    	
    });
