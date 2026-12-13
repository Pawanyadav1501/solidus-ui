angular.module('Solidus.Batch')
    .controller('BatchFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	 
    	var batchForm=this;
    	batchForm.isReadOnlySampleSize=false;
    	 batchForm.batch={} 

    	 CallRestApi.getRest('assemblies?start=0&length=100&columns[1][data]=name&columns[1][name]=&columns[1][searchable]=true&columns[1][orderable]=true&columns[1][search][value]=&columns[1][search][regex]=false&order[0][column]=1&order[0][dir]=asc',function(response){
    		 batchForm.assemblies=response.data.data;
    	 },'batchForm');
    	     	 
    	 CallRestApi.getRest('clients?start=0&length=100&columns[1][data]=name&columns[1][name]=&columns[1][searchable]=true&columns[1][orderable]=true&columns[1][search][value]=&columns[1][search][regex]=false&order[0][column]=1&order[0][dir]=asc',function(response){
    		 batchForm.clients=response.data.data;
    	 },'batchForm');
    	 
    	 CallRestApi.getRest('workorders?start=0&length=100&columns[1][data]=name&columns[1][name]=&columns[1][searchable]=true&columns[1][orderable]=true&columns[1][search][value]=&columns[1][search][regex]=false&order[0][column]=1&order[0][dir]=asc',function(response){
    		 batchForm.workOrders=response.data.data;
    	 },'batchForm');
    	 
    	if($scope.batchId){
        	CallRestApi.getRest('batches/'+$scope.batchId,function(response){
        		//batchForm.isReadOnlySampleSize=true;
        		batchForm.batch=response.data;
        	},'batchForm');
        }
        	
    	batchForm.submit=function(){
        		if($scope.batchId){
        			CallRestApi.putRest('batches',batchForm.batch,function(response){
        				ngDialog.close();
        				$route.reload();
        			},null,'batchForm');
        		}else{
        			CallRestApi.postRest('batches',batchForm.batch,function(response){
        				ngDialog.close();
        				$route.reload();
        			},'batchForm');
        		}
         }
    	 
   });
