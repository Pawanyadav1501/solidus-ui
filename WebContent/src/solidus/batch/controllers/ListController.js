angular.module('Solidus.Batch')
    .controller('BatchListCtrl',
        function (DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$scope,CallRestApi,$rootScope,$compile,$route,$window) {
    	 var batchList=this;
    	
    	 batchList.dtColumns = [
    	    DTColumnBuilder.newColumn("id").withTitle('Id'),
            DTColumnBuilder.newColumn("batchNumber").withTitle('Batch'),
            DTColumnBuilder.newColumn("client").withTitle('Client').renderWith(clientHtml),
            DTColumnBuilder.newColumn("assembly").withTitle('Assembly').renderWith(assemblyHtml),
            DTColumnBuilder.newColumn("assembly").withTitle('Assembly Drawing Number').renderWith(assemblyDrawingNumberHtml),
            DTColumnBuilder.newColumn("quantity").withTitle('Quantity'),
            DTColumnBuilder.newColumn("sampleSize").withTitle('SampleSize'),
            DTColumnBuilder.newColumn("id").notSortable().renderWith(actionsHtml),
            DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(editActionsHtml)
         ]
    	 var order= 'desc';
    	 DatatableService.createOTable(this,'batches',batchList.dtColumns,DTOptionsBuilder,$rootScope,null,order);

    	 batchList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             batchList.tableInstance = datatableObj;
    	 };
    	 batchList.batchSearchQuery='';
    	 batchList.assemblySearchQuery='';
    	 
    	 batchList.BatchSearchTable = function(){
    		 var query=batchList.batchSearchQuery;
    		 batchList.tableInstance.columns(1).search(query).draw();
    	 };
    	 batchList.assemblySearchTable = function(){
    		    var query=batchList.assemblySearchQuery;
    		    batchList.tableInstance.columns(3).search(query).draw();
    	 };
    	
    	 
      	batchList.dtOptions.withOption('fnRowCallback',function (nRow) {
	        $compile(nRow)($scope);
	    });
     	
      	function actionsHtml(data, type, full, meta){
	      		/*if(full.assinged){
	      			return '<a href="javascript:void(0)" ng-click="batchList.assignBatch('+data+','+full.assembly.id+')">Assigned</a>';
	      		}*/
	      		if(full.assembly.parent){
	      			return '<a href="javascript:void(0)" ng-click="batchList.assignBatch('+data+','+full.assembly.id+','+true+')">Assign</a>';
	      		}
     	        return '<a href="javascript:void(0)" ng-click="batchList.assignBatch('+data+','+full.assembly.id+')">Assign</a>';
     	}
     	function editActionsHtml(data, type, full, meta){
     		var html = '<a href="javascript:void(0)" ng-click="batchList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span></a>';
   	 		html+='<a href="javascript:void(0)" ng-click="batchList.deleteBatch('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span></a>';
     		 return html;
 	    }
     	
     	function clientHtml(data, type, full, meta){
     		if(data){
     			return data.name;
     		}
     		return '';
     	}
     	function assemblyHtml(data, type, full, meta){
     		if(data){
     			return data.name;
     		}
     		return '';
     	}
     	 function assemblyDrawingNumberHtml(data, type, full, meta){
    		 if(data.drawingNumber){
	       			return data.drawingNumber;
	       		}
	       		return '';
	     }
     	batchList.saveOrUpdate=function(id){
     		$scope.batchId=id;
    		$rootScope.errors =[];
     		ngDialog.open({
     			templateUrl: 'src/solidus/batch/tmpl/form.html',
     			controller:'BatchFormCtrl',
     			controllerAs:'batchForm',
     			scope: $scope
     			});
     	}
     	
     	batchList.deleteBatch=function(id){
   		 if(id){
   			 if ($window.confirm("Are you sure you want to delete ?")) {
       			 CallRestApi.deleteRest('batches/'+id,function(response){
        				$route.reload();
        			});
   			 }
   		 }
   	 }
     	
     	batchList.assignBatch=function(id,assemblyId,isSubAssembly){
     		
     		if(isSubAssembly){
     			//alert(isSubAssembly);
     			$scope.batchId=id;
         		$scope.assemblyId=assemblyId;
        		$rootScope.errors =[];
         		ngDialog.open({
         			templateUrl: 'src/solidus/batch/tmpl/assign-batch-inspection-round.html',
         			controller:'AssignBatchInspectionRoundCtrl',
         			controllerAs:'assignBatchInspectionForm',
         			scope: $scope
         			});
     		}else{
     			
     			$scope.batchId=id;
         		$scope.assemblyId=assemblyId;
        		$rootScope.errors =[];
         		ngDialog.open({
         			templateUrl: 'src/solidus/batch/tmpl/assign-batch.html',
         			controller:'AssignBatchCtrl',
         			controllerAs:'assignBatchForm',
         			scope: $scope
         			});
     		}
     	}
   });
