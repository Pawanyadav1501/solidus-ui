angular.module('Solidus.SpotBuyChecklist').controller('CopyCheckListSpotBuySubCategoryFormCtrl',function ($scope,ngDialog,$rootScope,CallRestApi,$location,$window,$routeParams,$route) {
    	 var copyCheckListSpotBuySubCategoryForm=this;

    	 $rootScope.errors =[];
    	 copyCheckListSpotBuySubCategoryForm.checkList={} 
    	 copyCheckListSpotBuySubCategoryForm.spotBuySubCategoy = [];
    	 copyCheckListSpotBuySubCategoryForm.product={}
    	 copyCheckListSpotBuySubCategoryForm.isVisiableStage=false;
    	
    	 copyCheckListSpotBuySubCategoryForm.checkList.checkListId=$scope.checkListId;
    	 
    	 CallRestApi.getRest('spotbuysubcategories?type=' + $scope.spotBuyType + '&start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
    		copyCheckListSpotBuySubCategoryForm.spotBuySubCategoy=response.data.data;
    		 angular.forEach(copyCheckListSpotBuySubCategoryForm.spotBuySubCategoy,function(value,index) {
    			 value.name=value.name+ " - " +value.modelNumber
    		 });
    	 },'copyCheckListSpotBuySubCategoryForm');
    	 
    	 copyCheckListSpotBuySubCategoryForm.fClick = function (data) {
 			if (data.id) {
 				angular.forEach(copyCheckListSpotBuySubCategoryForm.spotBuySubCategoy, function (value, index) {
 					if(value.id === data.id)
 						value.ticked = true;
 					else
 						value.ticked = false;
 				});
 				copyCheckListSpotBuySubCategoryForm.checkList.spotBuySubCategory = {id: data.id};
 			}
 		}

		 copyCheckListSpotBuySubCategoryForm.fReset = function() {
			 copyCheckListSpotBuySubCategoryForm.assemblies = [];
			 angular.forEach(copyCheckListSpotBuySubCategoryForm.spotBuySubCategoy, function(value, index) {
				 value.ticked = false;
			 });
			 copyCheckListSpotBuySubCategoryForm.isVisiableStage = false;
		 } 
		 

    	 copyCheckListSpotBuySubCategoryForm.save=function(){
    		 var data = copyCheckListSpotBuySubCategoryForm.checkList;
    			 CallRestApi.postRest('checklists?operation=copyCheckListSpotBuySubCategory',data,function(response){
    				 ngDialog.close();
	        	 },'copyCheckListSpotBuySubCategoryForm'); 
    	 }
   });
