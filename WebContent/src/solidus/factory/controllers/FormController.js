angular.module('Solidus.Factory')
    .controller('FactoryFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	
    	var factoryForm=this;
    	factoryForm.factory={};
    	factoryForm.readonly=false;
    	factoryForm.states = [];
    	factoryForm.cities = [];
    	
    	 CallRestApi.getRest('countries?start=0&length=300',function(response){
    		 factoryForm.countries=response.data.data;
    	 },'factoryForm');
    	 

    	 factoryForm.changeCountry=function(){
    		 factoryForm.states = [];
    		 factoryForm.factory.state = null;
    		 factoryForm.cities = [];
    		 factoryForm.factory.city = null;
    		 if(factoryForm.factory.country.id){
    			 CallRestApi.getRest('states?getByCountry&countryId='+factoryForm.factory.country.id+'&start=0&length=100',function(response){
    	    		 factoryForm.states=response.data.data;
    	    	 },'factoryForm'); 
    		 }
    	 }

    	 factoryForm.changeState = function () {
    		 factoryForm.cities = [];
    		 factoryForm.factory.city = null;
 			if (factoryForm.factory.state.id) {
 				CallRestApi.getRest('cities?getByState&stateId=' + factoryForm.factory.state.id + '&start=0&length=100', function (response) {
 					factoryForm.cities = response.data.data;
 				}, 'factoryForm');
 			}
 		}
    	
    	if($scope.factoryId){
    		CallRestApi.getRest('factories/'+$scope.factoryId,function(response){
    			factoryForm.factory=response.data;
    			factoryForm.readonly=true;
    			if(factoryForm.factory.country.id){
    				 CallRestApi.getRest('states?getByCountry&countryId='+factoryForm.factory.country.id+'&start=0&length=100',function(response){
       	    		 factoryForm.states=response.data.data;
    				},'factoryForm'); 
       			 	if(factoryForm.factory.state.id){
       				 CallRestApi.getRest('cities?getByState&stateId=' +factoryForm.factory.state.id + '&start=0&length=100', function (response) {
       					factoryForm.cities = response.data.data;	
       				 }, 'factoryForm');
       			 	}
       		 	}
    		},'factoryForm');
    	}
    	
    	
    	factoryForm.submit=function(){
    		if($scope.factoryId){
    			CallRestApi.putRest('factories',factoryForm.factory,function(response){
    				ngDialog.close();
    			},null,'factoryForm');
    		}else{
    			CallRestApi.postRest('factories',factoryForm.factory,function(response){
    				ngDialog.close();
    			},'factoryForm');
    		}
    	}
    });
