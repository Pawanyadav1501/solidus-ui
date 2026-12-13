angular.module('Solidus.AssignAuditArea').controller('AssignAuditAreaFormCtrl',function ($scope,ngDialog,$rootScope,CallRestApi,$location,$window,$routeParams,$route) {
    	 var assignAuditAreaForm=this;
    	 
    	 $rootScope.errors =[];
    	 assignAuditAreaForm.assignAuditArea={} 
    	 assignAuditAreaForm.isVisiableStage=false;
    	 assignAuditAreaForm.appusers=[];
    	 assignAuditAreaForm.inspectors=[];
    	 assignAuditAreaForm.auditareas=[];
    	 assignAuditAreaForm.isUpdate = false;
    	
    	 if($scope.assignAuditAreaId) {
    		 CallRestApi.getRest('appusers?get=allsupportgroupusers&start=0&length=10000',function(response){ 
        		 angular.forEach(response.data.data,function(value,index) {
        			 value['name']=value.firstName+' '+value.lastName+'-'+value.userName;
        			 value.ticked= false ; 
    			 });
        		 assignAuditAreaForm.appusers=response.data.data;
        		 
        		 CallRestApi.getRest('assignauditareas/'+$scope.assignAuditAreaId,function(response){
        			 assignAuditAreaForm.assignAuditArea = response.data;
        			 angular.forEach(assignAuditAreaForm.appusers,function(value,index) {
        				 angular.forEach(assignAuditAreaForm.assignAuditArea.inspectors,function(inspector,index) {
        					 if(inspector.id == value.id){
        						 value.ticked= true ; 
        					 }
        				 });
        			 });
        			 if(assignAuditAreaForm.assignAuditArea.auditArea.id)
        				 assignAuditAreaForm.auditareas.push(assignAuditAreaForm.assignAuditArea.auditArea); 
        			 assignAuditAreaForm.isUpdate = true;
            	 },'assignAuditAreaForm');
        	 },'assignAuditAreaForm');
    	 } else if ($scope.auditType) {
    		 CallRestApi.getRest('auditareas?getForAssignAuditArea&auditType=' + $scope.auditType + '&start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
        		 assignAuditAreaForm.auditareas=response.data;
        	 },'assignAuditAreaForm');
    		 
    		 CallRestApi.getRest('appusers?get=allsupportgroupusers&start=0&length=10000',function(response){
        		 angular.forEach(response.data.data,function(value,index) {
        			 value['name']=value.firstName+' '+value.lastName+'-'+value.userName;
        			 value.ticked= false ; 
    			 });
        		 assignAuditAreaForm.appusers=response.data.data;
        	 },'assignAuditAreaForm');
    	 }
    	 
    	 assignAuditAreaForm.save=function(){
    		 var data = assignAuditAreaForm.assignAuditArea;
    		 if($scope.assignAuditAreaId){
    			 CallRestApi.putRest('assignauditareas',data,function(response){
    				 ngDialog.close();
	        	 },null,'assignAuditAreaForm'); 
    		 }else{
    			 CallRestApi.postRest('assignauditareas',data,function(response){
    				 ngDialog.close();
	        	 },'assignAuditAreaForm'); 
    		 }
    	 }
    	 
    	 
    	 $scope.fOpen = function() {
    		}

    		$scope.fClose = function() {
    		}    

    		$scope.fClick = function( data ) {           
    		}    

    		$scope.fSelectAll = function() {
    		}

    		$scope.fSelectNone = function() {
    		}

    		$scope.fReset = function() {
    		}        

    		$scope.fClear = function() {
    		}

    		$scope.fSearchChange = function( data ) {
    		}
   });
