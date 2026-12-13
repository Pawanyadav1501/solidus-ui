angular.module('Solidus.Client')
    .controller('ClientFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	 var clientForm=this;
    	 clientForm.client={};
    	
    	if($scope.clientId){
    		CallRestApi.getRest('clients/'+$scope.clientId,function(response){
    			clientForm.client.id=response.data.id;
    			clientForm.client.name=response.data.name;
    		},'clientForm');
    	}
    	
    	clientForm.submit=function(){
    		if($scope.clientId){
    			CallRestApi.putRest('clients',clientForm.client,function(response){
    				ngDialog.close();
    			},null,'clientForm');
    		}else{
    			CallRestApi.postRest('clients',clientForm.client,function(response){
    				ngDialog.close();
    			},'clientForm');
    		}
    	}
    	
    	
    });
