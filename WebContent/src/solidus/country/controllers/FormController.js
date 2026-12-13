angular.module('Solidus.Country')
    .controller('CountryFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	 var countryForm=this;
    	 countryForm.country={};
    	
    	if($scope.countryId){
    		CallRestApi.getRest('countries/'+$scope.countryId,function(response){
    			countryForm.country.id=response.data.id;
    			countryForm.country.name=response.data.name;
    		},'countryForm');
    	}
    	
    	countryForm.submit=function(){
    		if($scope.countryId){
    			CallRestApi.putRest('countries',countryForm.country,function(response){
    				ngDialog.close();
    				$route.reload();
    			},null,'countryForm');
    		}else{
    			CallRestApi.postRest('countries',countryForm.country,function(response){
    				ngDialog.close();
	    			$route.reload();
    			},'countryForm');
    		}
    	}
    	
    });
