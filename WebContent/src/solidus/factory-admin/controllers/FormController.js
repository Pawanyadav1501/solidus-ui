angular.module('Solidus.FactoryAdmin')
    .controller('FactoryAdminFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	
    	var factoryAdminForm=this;
    	factoryAdminForm.factoryAdmin={};
    	factoryAdminForm.readonly=false;
    	if($scope.factoryAdminId){
    		CallRestApi.getRest('factoryadmins/'+$scope.factoryAdminId,function(response){
    			factoryAdminForm.factoryAdmin=response.data;
    			factoryAdminForm.readonly=true;
    			factoryAdminForm.factories = [];
    			factoryAdminForm.factories.push(response.data.factory);
    		},'factoryAdminForm');
    	} else {
        	CallRestApi.getRest('factories?start=0&length=100',function(response){
        		factoryAdminForm.factories=response.data.data;
       	 	},'factoryAdminForm');
    	}
    	
    	factoryAdminForm.submit=function(){
    		if($scope.factoryAdminId){
    			CallRestApi.putRest('factoryadmins',factoryAdminForm.factoryAdmin,function(response){
    				ngDialog.close();
    			},null,'factoryAdminForm');
    		}else{
    			CallRestApi.postRest('factoryadmins',factoryAdminForm.factoryAdmin,function(response){
    				ngDialog.close();
    			},'factoryAdminForm');
    		}
    	}
    	
    });
