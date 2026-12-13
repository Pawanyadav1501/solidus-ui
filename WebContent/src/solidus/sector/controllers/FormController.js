angular.module('Solidus.Sector')
    .controller('SectorFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	 var sectorForm=this;
    	 sectorForm.sector={};
    	
    	if($scope.sectorId){
    		CallRestApi.getRest('sectors/'+$scope.sectorId,function(response){
    			sectorForm.sector.id=response.data.id;
    			sectorForm.sector.name=response.data.name;
    		},'sectorForm');
    	}
    	
    	sectorForm.submit=function(){
    		if($scope.sectorId){
    			CallRestApi.putRest('sectors',sectorForm.sector,function(response){
    				ngDialog.close();
    			},null,'sectorForm');
    		}else{
    			CallRestApi.postRest('sectors',sectorForm.sector,function(response){
    				ngDialog.close();
    			},'sectorForm');
    		}
    	}
    	
    });
