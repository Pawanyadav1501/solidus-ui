angular.module('Solidus.ProcessAuditCategory').controller('ProcessAuditCategoryFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, $routeParams) {
    	 var processAuditCategoryForm=this;
    	 processAuditCategoryForm.processAuditCategory={};
    	 
		if ($routeParams.auditType) {
			CallRestApi.getRest('auditareas?start=0&length=200&getBy=auditType&auditType=' + $routeParams.auditType +
				'&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
    		 processAuditCategoryForm.auditareas=response.data.data;
    	 },'processAuditCategoryForm');
		}
    	
    	if($scope.processAuditCategoryId){
    		CallRestApi.getRest('processauditcategories/'+$scope.processAuditCategoryId,function(response){
    			processAuditCategoryForm.processAuditCategory=response.data;
    		},'processAuditCategoryForm');
    	}
    	
    	processAuditCategoryForm.submit=function(){
    		if($scope.processAuditCategoryId){
    			CallRestApi.putRest('processauditcategories',processAuditCategoryForm.processAuditCategory,function(response){
    				ngDialog.close();
    			},null,'processAuditCategoryForm');
    		}else{
    			CallRestApi.postRest('processauditcategories',processAuditCategoryForm.processAuditCategory,function(response){
    				ngDialog.close();
    			},'processAuditCategoryForm');
    		}
    	}
    	
    });
