angular.module('Solidus.NcStage')
    .controller('NcStageFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	 var ncStageForm=this;
    	 ncStageForm.ncStage={};
    	
    	if($scope.ncStageId){
    		CallRestApi.getRest('ncstages/'+$scope.ncStageId,function(response){
    			ncStageForm.ncStage.id=response.data.id;
    			ncStageForm.ncStage.name=response.data.name;
    		},'ncStageForm');
    	}
    	
    	ncStageForm.submit=function(){
    		if($scope.ncStageId){
    			CallRestApi.putRest('ncstages',ncStageForm.ncStage,function(response){
    				ngDialog.close();
    			},null,'ncStageForm');
    		}else{
    			CallRestApi.postRest('ncstages',ncStageForm.ncStage,function(response){
    				ngDialog.close();
    			},'ncStageForm');
    		}
    	}
    	
    });
