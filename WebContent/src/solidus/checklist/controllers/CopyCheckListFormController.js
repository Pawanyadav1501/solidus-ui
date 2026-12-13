angular.module('Solidus.CheckList').controller('CopyCheckListFormCtrl',function ($scope,ngDialog,$rootScope,CallRestApi,$location,$window,$routeParams,$route) {
    	 var copyCheckListForm=this;

    	 $rootScope.errors =[];
    	 copyCheckListForm.checkList={} 
    	 copyCheckListForm.products = [];
    	 copyCheckListForm.product={}
    	 copyCheckListForm.isVisiableStage=false;
    	
    	 copyCheckListForm.checkList.checkListId=$scope.checkListId;
    	 
    	 CallRestApi.getRest('products?get=forCopyCheckList&start=0&length=5000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',function(response){
    		 copyCheckListForm.products=response.data.data;
    		 angular.forEach(copyCheckListForm.products,function(value,index) {
    			 value.name=value.name+ " - " +value.drawingNumber
    		 });
    	 },'copyCheckListForm');
    	 
	   	 copyCheckListForm.fClick = function( data ) {
			 copyCheckListForm.assemblies = [];
			 if(data.id) {
		    	 copyCheckListForm.product.id = data.id;
    			 CallRestApi.getRest('assemblies?getBy=productForCopyCheckList&start=0&length=100&productId=' + copyCheckListForm.product.id, function(response) {
        			 copyCheckListForm.assemblies = response.data.data;
		    		 angular.forEach(copyCheckListForm.assemblies, function(value, index) {
		    			 value.name = value.drawingNumber + ' (' + value.name + ')';
		    		 });
            	 }, 'copyCheckListForm');
			 }
			 copyCheckListForm.isVisiableStage = false;
		}    
	
		 copyCheckListForm.fReset = function() {
			 copyCheckListForm.assemblies = [];
			 angular.forEach(copyCheckListForm.products, function(value, index) {
				 value.ticked = false;
			 });
			 copyCheckListForm.isVisiableStage = false;
		 } 
		 
    	 copyCheckListForm.changeAssembly=function(){
    		 if(copyCheckListForm.checkList.assembly.id){
    			 var isParent=false;
        		 angular.forEach(copyCheckListForm.assemblies,function(assembly,index) {
        			 if(assembly.id == copyCheckListForm.checkList.assembly.id){
        				if(assembly.parent)
        				{
        					isParent=true;
        				} 
        			 }
        		 });
        		 if(isParent)
        		 {
        			 copyCheckListForm.isVisiableStage=false;
        			 if(copyCheckListForm.checkList.stage)
        			 {
        				 copyCheckListForm.checkList.stage.id='';
        			 }
        			 copyCheckListForm.numberOfStages=[];
        		 }else{
        			 CallRestApi.getRest('stages?getBy=assemblyForCopyCheckList&start=0&length=100&assemblyId='+copyCheckListForm.checkList.assembly.id,function(response){
        				 copyCheckListForm.numberOfStages=response.data.data;
        				 copyCheckListForm.isVisiableStage=true;
                	 },'copyCheckListForm'); 
        		 }
    		 }else{
    			 copyCheckListForm.numberOfStages=[];
    		 }
    	 }

    	 copyCheckListForm.save=function(){
    		 var data = copyCheckListForm.checkList;
    			 CallRestApi.postRest('checklists?operation=copyChecklist',data,function(response){
    				 ngDialog.close();
	        	 },'copyCheckListForm'); 
    	 }
   });
