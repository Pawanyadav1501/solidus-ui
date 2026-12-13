angular.module('Solidus.Employee').controller('EmployeeFormCtrl',
	function($rootScope, $scope, CallRestApi, ngDialog, $route, UtilsService, ENVIRONMENT_TYPE) {
    	
    	var employeeForm=this;
    	employeeForm.employee={};
    	employeeForm.employee.roles=[];
    	employeeForm.skillLevels=[{value: 1, label : '1.BEGINER'}, {value: 2, label: '2.LEARNER'}, {value: 3, label: '3.ADVANCE'}, {value: 4, label: '4.MENTOR'}];
    	employeeForm.readonly=false;
    	employeeForm.isInspector=false;
    	employeeForm.isLoginEmployeeId=true;
    	employeeForm.supplierSupervisors = [];
    	employeeForm.readonlyRoles = false;
    	employeeForm.showSupervisors = false;
    	 
    	 CallRestApi.getRest('roles?start=0&length=100',function(response){
    		 employeeForm.roles=response.data.data;
    		 angular.forEach(employeeForm.roles,function(value,index) {
   				 angular.forEach(employeeForm.employee.roles,function(role,index) {
   					 if(role.id == value.id){
   						 value.ticked= true ; 
   					 }
   				 });
			 	});
    	 },'employeeForm');

    	 if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) {
        	 CallRestApi.getRest('appusers?getAllSupplierSupervisors&start=0&length=5000', function(response) {
        		 angular.forEach(response.data, function(value, index) {
        			 value.name = value.firstName + ' ' + value.lastName + '-' + value.userName;
        			 value.ticked= false;
        			if(employeeForm.employee) {
        				 if(employeeForm.employee.supervisors) {
            				 angular.forEach(employeeForm.employee.supervisors, function(supervisor, index) {
               					 if(supervisor.id == value.id)
               						 value.ticked= true;
               				 });
            			 }
        			}
    			 });
        		 employeeForm.supplierSupervisors = response.data;
        	 },'employeeForm');
    	 }

    	 if($scope.employeeId){
    		CallRestApi.getRest('appusers/'+$scope.employeeId,function(response){
    			employeeForm.employee=response.data;
    			employeeForm.readonly=true;
    			if(employeeForm.employee.userName)
				{
    				employeeForm.isLoginEmployeeId=true;
				}
    			angular.forEach(employeeForm.roles,function(value,index) {
	   				 angular.forEach(employeeForm.employee.roles,function(role,index) {
	   					 if(role.id == value.id){
	   						 value.ticked= true ; 
	   					 }
	   				 });
   			 	});
    			if (employeeForm.employee.roles[0].name === 'ROLE_SUPPLIER_INSPECTOR') {
    				employeeForm.readonlyRoles = true;
    				employeeForm.showSupervisors = true;
        			angular.forEach(employeeForm.supplierSupervisors, function(value, index) {
          				 angular.forEach(employeeForm.employee.supervisors,function(supervisor, index) {
          					 if(supervisor.id == value.id)
          						 value.ticked= true;
          				 });
          			 });
    			}
    		},'employeeForm');
    	}
    	
    	employeeForm.updateIsEmployeeId= function(){
    		if(!employeeForm.isLoginEmployeeId){
    			employeeForm.employee.userName='';
    		}
    	}
    	
    	employeeForm.submit=function(){
    		if($scope.employeeId){
    			CallRestApi.putRest('appusers',employeeForm.employee,function(response){
    				ngDialog.close();
    			},null,'employeeForm');
    		}else{
    			CallRestApi.postRest('appusers',employeeForm.employee,function(response){
    				ngDialog.close();
    			},'employeeForm');
    		}
    	}

		employeeForm.fClick = function(data) {
			if(data.id) {
				if (employeeForm.employee.roles.length == 1) {
					var role = null;
					angular.forEach(employeeForm.roles, function(value, index) {
						if(value.id === employeeForm.employee.roles[0].id)
							role = value;
					});
					if (role.name === 'ROLE_SUPPLIER_INSPECTOR')
						employeeForm.showSupervisors = true;
				} else
					clearSupplierSupervisors();
			}
		}
		employeeForm.fReset = function() {
			angular.forEach(employeeForm.roles, function(value, index) {
				value.ticked = false;
			});
			clearSupplierSupervisors();
		}
		employeeForm.fSelectAll = function() {
			clearSupplierSupervisors();
		}
		employeeForm.fSelectNone = function() {
			clearSupplierSupervisors();
		}
		clearSupplierSupervisors = function () {
			angular.forEach(employeeForm.supplierSupervisors, function(value, index) {
				 value.ticked= false;
 			 });
			employeeForm.employee.supervisors = [];
			employeeForm.showSupervisors = false;
		}

    });
