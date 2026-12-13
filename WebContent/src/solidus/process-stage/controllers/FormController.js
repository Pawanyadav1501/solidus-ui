angular.module('Solidus.ProcessStage')
    .controller('ProcessStageFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	 var processStageForm=this;
    	 processStageForm.processStage={};
    	
    	if($scope.processStageId){
    		CallRestApi.getRest('processstages/'+$scope.processStageId,function(response){
    			processStageForm.processStage=response.data;
    		},'processStageForm');
    	}
    	
    	processStageForm.submit=function(){
    		if($scope.processStageId){
    			CallRestApi.putRest('processstages',processStageForm.processStage,function(response){
    				ngDialog.close();
    			},null,'processStageForm');
    		}else{
    			CallRestApi.postRest('processstages',processStageForm.processStage,function(response){
    				ngDialog.close();
    			},'processStageForm');
    		}
    	}
    	
    	processStageForm.checkForDecimalValue = function(event, fraction) {
			 var keycode = (event.keyCode ? event.keyCode : event.which);
			 var value = event.target.value;
			 var values = value.split('.');
			 if(values.length > 1 && values[1].length === fraction) {
	             event.preventDefault();
	             return false;
			 } else if (keycode === 46) {
				 if(values.length > 1) {
		             event.preventDefault();
		             return false;
				 }
	             return;
			 } else if (keycode >= 48 && keycode <= 57) {
				 if(value === '0')
					 event.target.value = '';
	             return;
		     } else {
	             event.preventDefault();
	             return false;
		     }
    	}
   	 
    });
