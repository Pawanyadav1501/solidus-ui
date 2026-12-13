angular.module('Solidus.DefectGroup')
    .controller('DefectGroupFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	 var defectGroupForm=this;
    	 defectGroupForm.defectGroup={};
    	
    	if($scope.defectGroupId){
    		CallRestApi.getRest('defectgroups/'+$scope.defectGroupId,function(response){
    			defectGroupForm.defectGroup.id=response.data.id;
    			defectGroupForm.defectGroup.name=response.data.name;
    		},'defectGroupForm');
    	}
    	
    	defectGroupForm.submit=function(){
    		if($scope.defectGroupId){
    			CallRestApi.putRest('defectgroups',defectGroupForm.defectGroup,function(response){
    				ngDialog.close();
    			},null,'defectGroupForm');
    		}else{
    			CallRestApi.postRest('defectgroups',defectGroupForm.defectGroup,function(response){
    				ngDialog.close();
    			},'defectGroupForm');
    		}
    	}
    	
    });
