angular.module('Solidus.Inspection')
    .controller('RejectedListCtrl',
        function ($rootScope,DatatableService,DTColumnBuilder,DTOptionsBuilder,CallRestApi) {

    	 var rejectedList=this;

    	 rejectedList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('Inspection Id'),
            DTColumnBuilder.newColumn("batch.assembly").withTitle('Assembly').renderWith(assemblyHtml),
            DTColumnBuilder.newColumn("batch.assembly").withTitle('Assembly Drawing Number').renderWith(assemblyDrawingNumberHtml),
            DTColumnBuilder.newColumn("batch.client").withTitle('Client').renderWith(clientHtml),
            DTColumnBuilder.newColumn("batch").withTitle('Batch').renderWith(batchHtml)
        ]
    	
    	 DatatableService.createOTable(this,'inspections?get=status&status=REJECTED',rejectedList.dtColumns,DTOptionsBuilder,$rootScope);
    	 
    	 rejectedList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             rejectedList.tableInstance = datatableObj;
    	 };
    	 rejectedList.assemblySearchQuery='';
    	 rejectedList.batchSearchQuery='';
    	 
    	 rejectedList.assemblySearchTable = function(){
    		    var query=rejectedList.assemblySearchQuery;
    		    rejectedList.tableInstance.columns(1).search(query).draw();
    	 };
    	 
    	 rejectedList.BatchSearchTable = function(){
    		 var query=rejectedList.batchSearchQuery;
    		 rejectedList.tableInstance.columns(4).search(query).draw();
    	 };
    	 
    	 function assemblyHtml(data, type, full, meta){
    		 if(data.name){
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
    	 function batchHtml(data, type, full, meta){
	       		if(data.batchNumber){
	       			return data.batchNumber;
	       		}
	       		return '';
	     }
     	 
     	 function clientHtml(data, type, full, meta){
	       		if(data){
	       			return data.name;
	       		}
	       		return '';
	      }
    	
   });
