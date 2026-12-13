angular.module('Solidus.Department')
    .controller('DepartmentFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	 var departmentForm=this;
    	 departmentForm.department={};
    	
    	if($scope.departmentId){
    		CallRestApi.getRest('departments/'+$scope.departmentId,function(response){
    			departmentForm.department.id=response.data.id;
    			departmentForm.department.name=response.data.name;
    		},'departmentForm');
    	}
    	
    	departmentForm.submit=function(){
    		if($scope.departmentId){
    			CallRestApi.putRest('departments',departmentForm.department,function(response){
    				ngDialog.close();
    			},null,'departmentForm');
    		}else{
    			CallRestApi.postRest('departments',departmentForm.department,function(response){
    				ngDialog.close();
    			},'departmentForm');
    		}
    	}
    	
    });
