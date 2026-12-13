angular.module('Solidus.Factory').controller('FactoryDetailCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,$window,BASE_URL,$routeParams,$location,Lightbox,$filter) {
    	
    	var factoryDetail=this;
    	factoryDetail.factory={};
    	
    	if($scope.factoryId){
    		 CallRestApi.getRest('factories/'+$scope.factoryId,function(response){
    			 factoryDetail.factory=response.data;
			 },'factoryDetail');
    	}
   });


