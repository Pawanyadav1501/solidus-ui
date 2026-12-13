angular.module('Solidus.AuditArea').controller('AuditAreaFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, $routeParams) {
    	 var auditAreaForm=this;
    	 auditAreaForm.auditArea={};
    	
		if ($routeParams.auditType)
			auditAreaForm.auditArea.auditType = $routeParams.auditType;

    	if($scope.auditAreaId){
    		CallRestApi.getRest('auditareas/'+$scope.auditAreaId,function(response){
    			auditAreaForm.auditArea.id=response.data.id;
    			auditAreaForm.auditArea.name=response.data.name;
    		},'auditAreaForm');
    	}
    	
    	auditAreaForm.submit=function(){
    		if($scope.auditAreaId){
    			CallRestApi.putRest('auditareas',auditAreaForm.auditArea,function(response){
    				ngDialog.close();
    			},null,'auditAreaForm');
    		}else{
    			CallRestApi.postRest('auditareas',auditAreaForm.auditArea,function(response){
    				ngDialog.close();
    			},'auditAreaForm');
    		}
    	}
    	
    });
