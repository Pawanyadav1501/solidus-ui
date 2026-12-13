angular.module('Solidus.Satge').controller('UpdateStageCategoryFormCtrl',function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	
    	var updateStageCategoryForm=this;
    	updateStageCategoryForm.stage = {};
    	
	   	 CallRestApi.getRest('stagecategories?start=0&length=100&columns[0][data]=name&columns[0][name]=&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]=&columns[0][search][regex]=false&order[0][column]=0&order[0][dir]=asc',function(response){
			 updateStageCategoryForm.stageCategories = response.data.data;
		 }, 'updateStageCategoryForm');
	
    	if($scope.stageId){
    		CallRestApi.getRest('stages/'+$scope.stageId,function(response){
    			updateStageCategoryForm.stage=response.data;
    		},'updateStageCategoryForm');
    	}
	    	
    	 updateStageCategoryForm.submit=function(){
     		if($scope.stageId){
    			CallRestApi.putRest('stages?operation=updateStageCategory',updateStageCategoryForm.stage,function(response){
    				ngDialog.close();
    			},null,'updateStageCategoryForm');
    		}
    	}
    	 
    });
