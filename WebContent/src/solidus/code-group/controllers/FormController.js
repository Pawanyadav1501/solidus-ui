angular.module('Solidus.CodeGroup').controller('CodeGroupFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	 var codeGroupForm=this;
    	 
    	 codeGroupForm.codeGroup={};
    	 codeGroupForm.isUpdate = false;
    	 
    	 codeGroupForm.types = [ {value: 'UD_CODE', label: 'UD Code'}, {value: 'DEFECT_CODE', label: 'Defect Code'} ];
    	
    	if($scope.codeGroupId){
    		CallRestApi.getRest('codegroups/'+$scope.codeGroupId,function(response){
    			codeGroupForm.codeGroup.id=response.data.id;
    			codeGroupForm.codeGroup.name=response.data.name;
    			codeGroupForm.codeGroup.type=response.data.type;
    			codeGroupForm.isUpdate = true;
    		},'codeGroupForm');
    	}
    	
    	codeGroupForm.submit=function(){
    		if($scope.codeGroupId){
    			CallRestApi.putRest('codegroups',codeGroupForm.codeGroup,function(response){
    				ngDialog.close();
    			},null,'codeGroupForm');
    		}else{
    			CallRestApi.postRest('codegroups',codeGroupForm.codeGroup,function(response){
    				ngDialog.close();
    			},'codeGroupForm');
    		}
    	}
    	
    });
