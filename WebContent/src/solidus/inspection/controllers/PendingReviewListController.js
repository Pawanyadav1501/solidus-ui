angular.module('Solidus.Inspection')
    .controller('PendingReviewInspectionListCtrl',
        function (DatatableService,DTColumnBuilder,DTOptionsBuilder,$rootScope,$scope,$compile,ngDialog) {

    	 var pendingReviewInspectionList=this;
    	
    	 pendingReviewInspectionList.dtColumns = [
    	                             DTColumnBuilder.newColumn("id").withTitle('Inspection Id'),
    	                             DTColumnBuilder.newColumn("batch.assembly").withTitle('Assembly').renderWith(assemblyHtml),
    	                             DTColumnBuilder.newColumn("batch.assembly").withTitle('Assembly Drawing Number').renderWith(assemblyDrawingNumberHtml),
    	                             DTColumnBuilder.newColumn("batch.client").withTitle('Client').renderWith(clientHtml),
    	                             DTColumnBuilder.newColumn("batch").withTitle('Batch').renderWith(batchHtml),
    	                             DTColumnBuilder.newColumn("stageInspections").withTitle('Inspector').notSortable().renderWith(inspectorHtml),
    	                             DTColumnBuilder.newColumn("status").withTitle('Status'),
    	                             DTColumnBuilder.newColumn("id").notSortable().renderWith(actionsHtml)
    	                         ]
    	
    	 DatatableService.createOTable(this,'inspections?get=status&status=SUBMITTED',pendingReviewInspectionList.dtColumns,DTOptionsBuilder,$rootScope);
    	
    	 pendingReviewInspectionList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             pendingReviewInspectionList.tableInstance = datatableObj;
    	 };
    	 pendingReviewInspectionList.assemblySearchQuery='';
    	 pendingReviewInspectionList.batchSearchQuery='';
    	 
    	 pendingReviewInspectionList.assemblySearchTable = function(){
    		    var query=pendingReviewInspectionList.assemblySearchQuery;
    	        pendingReviewInspectionList.tableInstance.columns(1).search(query).draw();
    	 };
    	 pendingReviewInspectionList.BatchSearchTable = function(){
    		 var query=pendingReviewInspectionList.batchSearchQuery;
 	        pendingReviewInspectionList.tableInstance.columns(4).search(query).draw();
    	 };
    	
    	 
    	 pendingReviewInspectionList.dtOptions.withOption('fnRowCallback',function (nRow) {
 	        $compile(nRow)($scope);
 	    });
    	 
    	 function inspectorHtml(data, type, full, meta){
    		 if(data){
    			 var inspector=' ';
    			 angular.forEach(data,function(value,index) {
	    				 if(data.length-1 === index){
	    					 inspector=inspector+" "+value.stage.stageName+" -> "+value.inspector.firstName+" "+value.inspector.lastName;
	    				 }else{
	    					 inspector=inspector+" "+value.stage.stageName+"-> "+value.inspector.firstName+" "+value.inspector.lastName+" , ";
	    				 }
	   				 });
    			 return inspector;
	       		}
	       		return '';
    	 }
    	 
    	 function actionsHtml(data, type, full, meta){
    		 return '<a href="javascript:void(0)" ng-click="pendingReviewInspectionList.review('+data+')">Review</a>';
	     }
    	 
    	 function assemblyHtml(data, type, full, meta){
	       		if(data){
	       			return data.name;
	       		}
	       		return '';
	      }
    	 function assemblyDrawingNumberHtml(data, type, full, meta){
    		 if(data){
	       			return data.drawingNumber;
	       		}
	       		return '';
	     }
     	 function clientHtml(data, type, full, meta){
	       		if(data){
	       			return data.name;
	       		}
	       		return '';
	      }
     	 function batchHtml(data, type, full, meta){
	       		if(data){
	       			return data.batchNumber;
	       		}
	       		return '';
	     }
     	 
     	pendingReviewInspectionList.review=function(id){
     		$scope.inspectionId=id;
    		$rootScope.errors =[];
     		ngDialog.open({
     			templateUrl: 'src/solidus/inspection/tmpl/review.html',
     			controller:'ReviewInspectionCtrl',
     			controllerAs:'reviewInspectionForm',
     			scope: $scope
     			});
     	}
    	
		$scope.$on('ngDialog.closed', function (e, $dialog) {
			pendingReviewInspectionList.tableInstance.draw();
		});
		
   });
