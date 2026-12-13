angular.module('Solidus.Code').controller('CodeFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	 var codeForm=this;
    	 codeForm.codeGroups = [];
    	 
    	 codeForm.code={};
    	 codeForm.isUpdate = false;
    	 
    	 codeForm.types = [ {value: 'UD_CODE', label: 'UD Code'}, {value: 'DEFECT_CODE', label: 'Defect Code'} ];
    	 
    	
    	 codeForm.changeCodeType = function () {
    		 CallRestApi.getRest('codegroups?getBy=codeType&codeType=' + codeForm.code.codeGroup.type + '&start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
    			 codeForm.codeGroups = response.data.data;
    	      },'codeForm');
		} 
    	 
    	if($scope.codeId){
    		CallRestApi.getRest('codes/'+$scope.codeId,function(response){
    			codeForm.code = response.data;
    			  if(codeForm.code.codeGroup.type)
    				  CallRestApi.getRest('codegroups?getBy=codeType&codeType=' + codeForm.code.codeGroup.type + '&start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
    					  codeForm.codeGroups = response.data.data;
    				  },'codeForm');
    			codeForm.isUpdate = true;
    		},'codeForm');
    	}
    	
    	codeForm.submit=function(){
    		if($scope.codeId){
    			CallRestApi.putRest('codes',codeForm.code,function(response){
    				ngDialog.close();
    			},null,'codeForm');
    		}else{
    			CallRestApi.postRest('codes',codeForm.code,function(response){
    				ngDialog.close();
    			},'codeForm');
    		}
    	}
    	
    });
