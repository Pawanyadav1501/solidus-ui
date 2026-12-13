angular.module('Solidus.AssemblyTree')
    .controller('AssembliesTreeListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,CallRestApi,$window) {
    	
    	 var assembliesTreeList=this;
    	 assembliesTreeList.addTreeBranch=1;
    	 var apple_selected, tree, treedata_avm;
    	 
    	 $scope.my_data=[];
    	 CallRestApi.getRest('assemblies?getAll=parents&start=0&length=100',function(response){
    		 assembliesTreeList.products=response.data.data;
    		 treedata_avm=[];
    		 if(response.data.data.length>0){
    			 angular.forEach(response.data.data,function(value,index) {
    				 var assembly={label:value.name,data:value.id};
    				 var children=[];
	    				CallRestApi.getRest('assemblies?get=childrens&start=0&length=100&assemblyId='+value.id,function(response){
	    	    	    	  if(response.data.data.length>0){
	    	    	    			 angular.forEach(response.data.data,function(value,index) {
	    	    	    				 var child={label:value.name,data:value.id};
	    	    	    				 children.push(child);
	    	    	    			 });
	    	    	    			
	    	    	    		 }
	    	    	       	 });
	    				 assembly['children']=children;
    				 treedata_avm.push(assembly);
    			 });
    		 }else{
    			 assembliesTreeList.addTreeBranch=0;
    		 }
    		 $scope.my_data = treedata_avm;
       	 });
    	 
    	 assembliesTreeList.nameSearchTable = function(){
 	        var query = assembliesTreeList.nameSearchQuery;
	 	       CallRestApi.getRest('assemblies?getAll=parents&start=0&length=100&draw=0&columns[0][data]=name&columns[0][name]=&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]='+query,function(response){
	 	    		 assembliesTreeList.products=response.data.data;
	 	    		 treedata_avm=[];
	 	    		 if(response.data.data.length>0){
	 	    			 angular.forEach(response.data.data,function(value,index) {
	 	    				 var assembly={label:value.name,data:value.id};
	 	    				 treedata_avm.push(assembly);
	 	    			 });
	 	    		 }else{
	 	    			 assembliesTreeList.addTreeBranch=0;
	 	    		 }
	 	    		 $scope.my_data = treedata_avm;
	 	       	 });
    	 	};
    	 assembliesTreeList.productSearchTable = function(){
	        var query = assembliesTreeList.productSearchQuery;
		        CallRestApi.getRest('assemblies?getAll=parents&start=0&length=100&draw=0&columns[0][data]=product&columns[0][name]=&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]='+query,function(response){
		    		 assembliesTreeList.products=response.data.data;
		    		 treedata_avm=[];
		    		 if(response.data.data.length>0){
		    			 angular.forEach(response.data.data,function(value,index) {
		    				 var assembly={label:value.name,data:value.id};
		    				 treedata_avm.push(assembly);
		    			 });
		    		 }else{
		    			 assembliesTreeList.addTreeBranch=0;
		    		 }
		    		 $scope.my_data = treedata_avm;
		       	 });
 	 	};
    	 
    	 $scope.my_tree = tree = {};
    	 
    	    $scope.my_tree_handler = function(branch) {
    	    	if(!branch.children.length>0){
    	    		CallRestApi.getRest('assemblies?get=childrens&start=0&length=100&assemblyId='+branch.data,function(response){
    	    	    	  if(response.data.data.length>0){
    	    	    		  var children=[];
    	    	    			 angular.forEach(response.data.data,function(value,index) {
    	    	    				 var child={label:value.name,data:value.id,expanded:true};
    	    	    				 children.push(child);
    	    	    			 });
    	    	    			branch['children']=children;
    	    	    			if(!branch.expanded){
    	    	    				branch['expanded']=true;
    	    	    			}
    	    	    		 }
    	    	       	 });
    	    	}else{
    	    		branch['expanded']=true;
    	    	}
    	    };
    	 $scope.try_adding_a_branch = function() {
    	      var b;
    	      b = tree.get_selected_branch();
    	      if(b){
    	    	  $scope.parentId=b.data;
    	       		$rootScope.errors =[];
    	         		 ngDialog.open({
    	         			templateUrl: 'src/solidus/assembly-tree/tmpl/form.html',
    	         			controller:'AssemblyTreeFormCtrl',
    	         			controllerAs:'assemblyTreeForm',
    	         			scope: $scope
    	         			});
    	      }else{
    	    	  $window.alert("Please select assembly");
    	      }
    	      
    	    };
    	    
    	 
    	 assembliesTreeList.saveOrUpdate=function(id){
     		$scope.assemblyId=id;
     		$rootScope.errors =[];
       		 ngDialog.open({
       			templateUrl: 'src/solidus/assembly-tree/tmpl/form.html',
       			controller:'AssemblyTreeFormCtrl',
       			controllerAs:'assemblyTreeForm',
       			scope: $scope
       			});
       	}
    	
   });
