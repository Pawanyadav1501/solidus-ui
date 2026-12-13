angular.module('Solidus.Batch')
    .controller('AssignBatchCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	 var assignBatchForm=this;
    	 assignBatchForm.assign={}
    	 assignBatchForm.assignBatches=[];
    	 assignBatchForm.allStageAssigned = 'false';
    	 
    	 CallRestApi.getRest('stages?getBy=assemblyForAssignBatch&start=0&length=100&assemblyId='+$scope.assemblyId+'&batchId='+$scope.batchId,function(response){
    		 assignBatchForm.stages=response.data.data;
    		 var assignBatches=[];
	        	angular.forEach(assignBatchForm.stages,function(value,index) {
	        		if(value.assignInspectionRounds.length>0)
	        		{
	        			angular.forEach(value.assignInspectionRounds,function(assignInspectionRound,index) {
		        			var batch={"batch":{"id":$scope.batchId},"stage":{"id":value.stage.id,"stageName":value.stage.stageName},"assignInspectionRound":assignInspectionRound};
			        		assignBatches.push(batch)
	        			});
	        		}else{
	        			var batch={"batch":{"id":$scope.batchId},"stage":{"id":value.stage.id,"stageName":value.stage.stageName}};
		        		assignBatches.push(batch)
	        		}
	        		
	    		});
        		 assignBatchForm.assignBatches=assignBatches;
        		 if(assignBatches.length==0){
        			 assignBatchForm.allStageAssigned='true';
        		 }
    	 },'assignBatchForm');
    	 
    	 CallRestApi.getRest('appusers?get=allInspectors&start=0&length=100',function(response){
    		 angular.forEach(response.data.data,function(value,index) {
    			 value['name']=value.firstName+' '+value.lastName+'-'+value.userName;
			 });
    		 assignBatchForm.appusers=response.data.data;
    	 },'assignBatchForm');
    	 
    	 
    	 assignBatchForm.save=function(){
    		 var assignBatches=[];
    		 angular.forEach(assignBatchForm.assignBatches,function(value,index) {
    			 if(value.inspector && value.stage)
    			  {
    				 	assignBatches.push(value);
    			  }
			 });
    		 
    		 CallRestApi.postRest('assignbatchs',assignBatches,function(response){
 				ngDialog.close();
 				$route.reload();
 			},'assignBatchForm');
    	 }
    	 
    	 
   });
