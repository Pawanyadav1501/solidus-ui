angular.module('Solidus.Revision')
    .controller('RevisionFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	 var revisionForm=this;
    	 revisionForm.revision={};
    	 
    	 CallRestApi.getRest('products?start=0&length=1000&columns[2][data]=name&columns[2][name]=&columns[2][searchable]=true&columns[2][orderable]=true&columns[2][search][value]=&columns[2][search][regex]=false&order[0][column]=2&order[0][dir]=asc',function(response){
    		 revisionForm.products=response.data.data;
    	 },'revisionForm');
    	
    	if($scope.revisionId){
    		CallRestApi.getRest('revisions/'+$scope.revisionId,function(response){
    			revisionForm.revision.id=response.data.id;
    			revisionForm.revision.revisionNumber=response.data.revisionNumber;
    			revisionForm.revision.product=response.data.product;
    		},'revisionForm');
    	}
    	
    	revisionForm.submit=function(){
    		if($scope.revisionId){
    			CallRestApi.putRest('revisions',revisionForm.revision,function(response){
    				ngDialog.close();
    			},null,'revisionForm');
    		}else{
    			CallRestApi.postRest('revisions',revisionForm.revision,function(response){
    				ngDialog.close();
    			},'revisionForm');
    		}
    	}
    	
    	
    });
