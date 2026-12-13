angular.module('Solidus.AssignProcessStage').controller('AssignProcessStageFormCtrl',function ($scope,ngDialog,$rootScope,CallRestApi,$location,$window,$routeParams,$route) {
    	 var assignProcessStageForm=this;
    	 
    	 $rootScope.errors =[];
    	 assignProcessStageForm.assignProcessStage={} 
    	 assignProcessStageForm.isVisiableStage=false;
    	 assignProcessStageForm.appusers=[];
    	 assignProcessStageForm.inspectors=[];
    	 assignProcessStageForm.processstages=[];
    	 assignProcessStageForm.isUpdate = false;
    	
    	 if($scope.assignProcessStageId)
    	 {
    		 CallRestApi.getRest('appusers?get=allInspectors&start=0&length=8000',function(response){
        		 angular.forEach(response.data.data,function(value,index) {
        			 value['name']=value.firstName+' '+value.lastName+'-'+value.userName;
        			 value.ticked= false ; 
    			 });
        		 assignProcessStageForm.appusers=response.data.data;
        		 
        		 CallRestApi.getRest('assignprocessstages/'+$scope.assignProcessStageId,function(response){
        			 assignProcessStageForm.assignProcessStage = response.data;
        			 angular.forEach(assignProcessStageForm.appusers,function(value,index) {
        				 angular.forEach(assignProcessStageForm.assignProcessStage.inspectors,function(inspector,index) {
        					 if(inspector.id == value.id){
        						 value.ticked= true ; 
        					 }
        				 });
        			 });
        			 if(assignProcessStageForm.assignProcessStage.processStage.id){
        				 assignProcessStageForm.processstages.push(assignProcessStageForm.assignProcessStage.processStage); 
        			 }
        			 assignProcessStageForm.isUpdate = true;
            	 },'assignProcessStageForm');
        	 },'assignProcessStageForm');
    	 }else{
    		 CallRestApi.getRest('processstages?getBy=forAssignProcessStage&start=0&length=1000&columns[2][data]=name&columns[2][name]=&columns[2][searchable]=true&columns[2][orderable]=true&columns[2][search][value]=&columns[2][search][regex]=false&order[0][column]=2&order[0][dir]=asc',function(response){
        		 assignProcessStageForm.processstages=response.data.data;
        	 },'assignProcessStageForm');
    		 
    		 CallRestApi.getRest('appusers?get=allInspectors&start=0&length=8000',function(response){
        		 angular.forEach(response.data.data,function(value,index) {
        			 value['name']=value.firstName+' '+value.lastName+'-'+value.userName;
        			 value.ticked= false ; 
    			 });
        		 assignProcessStageForm.appusers=response.data.data;
        	 },'assignProcessStageForm');
    	 }
    	 
    	 
    	 
    	 
    	 assignProcessStageForm.save=function(){
    		 var data = assignProcessStageForm.assignProcessStage;
    		 if($scope.assignProcessStageId){
    			 CallRestApi.putRest('assignprocessstages',data,function(response){
    				 ngDialog.close();
	        	 },null,'assignProcessStageForm'); 
    		 }else{
    			 CallRestApi.postRest('assignprocessstages',data,function(response){
    				 ngDialog.close();
	        	 },'assignProcessStageForm'); 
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
