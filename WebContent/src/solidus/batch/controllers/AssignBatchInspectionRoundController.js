angular.module('Solidus.Batch').controller('AssignBatchInspectionRoundCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	 var assignBatchInspectionForm=this;
    	 assignBatchInspectionForm.assign={}
    	 assignBatchInspectionForm.assignBatches=[];
    	 assignBatchInspectionForm.allStageAssigned = 'false';
    	 
    	// alert('test');
    	 
    	 CallRestApi.getRest('stages?getAssignInspectionRoundBy=assemblyForAssignBatch&start=0&length=100&assemblyId='+$scope.assemblyId+'&batchId='+$scope.batchId,function(response){
    		 assignBatchInspectionForm.assignInspectionRounds=response.data.data;
    		 var assignBatches=[];
	        	angular.forEach(assignBatchInspectionForm.assignInspectionRounds,function(value,index) {
	        		var batch={"batch":{"id":$scope.batchId},"assemblyInspectionRound":value.assemblyInspectionRound};
	        		assignBatches.push(batch)
	    		});
        		 assignBatchInspectionForm.assignBatches=assignBatches;
        		 if(assignBatches.length==0){
        			 assignBatchInspectionForm.allStageAssigned='true';
        		 }
    	 },'assignBatchInspectionForm');
    	 
    	 CallRestApi.getRest('appusers?get=allInspectors&start=0&length=100',function(response){
    		 angular.forEach(response.data.data,function(value,index) {
    			 value['name']=value.firstName+' '+value.lastName+' ('+value.userName+')';
			 });
    		 assignBatchInspectionForm.appusers=response.data.data;
    	 },'assignBatchInspectionForm');
    	 
    	 
    	 assignBatchInspectionForm.save=function(){
    		 var assignBatches=[];
    		 angular.forEach(assignBatchInspectionForm.assignBatches,function(value,index) {
    			 if(value.inspector && value.assemblyInspectionRound)
    			  {
    				 	assignBatches.push(value);
    			  }
			 });
    		 
    		 CallRestApi.postRest('assignbatchs?operation=AssignSubAssemblyBatch',assignBatches,function(response){
 				ngDialog.close();
 				$route.reload();
 			},'assignBatchInspectionForm');
    	 }
    	 
    	 
   });
