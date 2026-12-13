angular.module('Solidus.DocNumbers')
    .controller('DocNumberFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,$filter) {
    	
    	var docNumberForm=this;
    	docNumberForm.docNumber={};
    	
    	if($scope.docNumberId){
    		CallRestApi.getRest('docnumbers/'+$scope.docNumberId,function(response){
    			docNumberForm.docNumber=response.data;
    		},'docNumberForm');
    	}
    	
    	docNumberForm.submit=function(){
    		
    		if($scope.docNumberId){
    			CallRestApi.putRest('docnumbers',docNumberForm.docNumber,function(response){
    				ngDialog.close();
    			},null,'docNumberForm');
    		}else{
    			CallRestApi.postRest('docnumbers',docNumberForm.docNumber,function(response){
    				ngDialog.close();
    			},'docNumberForm');
    		}
    	}
    	
    });
