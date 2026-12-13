angular.module('Solidus.AssemblyTree')
    .controller('AssemblyTreeFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	
    	var assemblyTreeForm=this;
    	assemblyTreeForm.assembly={};
    	$scope.parentDiv=true;
    	 
    	 CallRestApi.getRest('products?start=0&length=100',function(response){
    		 assemblyTreeForm.products=response.data.data;
    	 },'assemblyTreeForm');
    	 CallRestApi.getRest('assemblies?start=0&length=100',function(response){
    		 assemblyTreeForm.assemblies=response.data.data;
    	 },'assemblyTreeForm');
    	 
    	if($scope.parentId){
    		assemblyTreeForm.assembly.parent={};
    		assemblyTreeForm.assembly.parent.id=$scope.parentId;
    		$scope.parentDiv=false;
    	}
    	 
    	 if($scope.assemblyId){
     		CallRestApi.getRest('assemblies/'+$scope.assemblyId,function(response){
     			assemblyTreeForm.assembly=response.data;
     		},'assemblyTreeForm');
     	}
    	
    	assemblyTreeForm.submit=function(){
    		if($scope.assemblyId){
    			CallRestApi.putRest('assemblies',assemblyTreeForm.assembly,function(response){
    				ngDialog.close();
    			},null,'assemblyTreeForm');
    		}else{
    			CallRestApi.postRest('assemblies',assemblyTreeForm.assembly,function(response){
    				ngDialog.close();
    			},'assemblyTreeForm');
    		}
    	}
    	
    	
    });
