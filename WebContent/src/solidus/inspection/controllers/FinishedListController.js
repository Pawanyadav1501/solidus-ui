angular.module('Solidus.Inspection')
    .controller('FinishedListCtrl',
        function ($rootScope,DatatableService,DTColumnBuilder,DTOptionsBuilder,CallRestApi) {

    	 var finishedList=this;

    	 finishedList.dtColumns = [
    	      DTColumnBuilder.newColumn("id").withTitle('Id'),
    	      DTColumnBuilder.newColumn("workOrder").withTitle('Work Order').renderWith(workOrderHtml),
    	      DTColumnBuilder.newColumn("batchNumber").withTitle('Batch Number'),
    	      DTColumnBuilder.newColumn("client").withTitle('Client').renderWith(clientHtml),
    	      DTColumnBuilder.newColumn("assembly").withTitle('Assembly').renderWith(assemblyHtml),
    	      /*DTColumnBuilder.newColumn("assembly").withTitle('Assembly Drawing Number').renderWith(assemblyDrawingNumberHtml),*/
    	      DTColumnBuilder.newColumn("quantity").withTitle('Batch Quantity'),
    	      DTColumnBuilder.newColumn("sampleSize").withTitle('Sample Quantity'),
    	      DTColumnBuilder.newColumn("finisedInspection").notSortable().withTitle('Finished Inspection'),
    	     /* DTColumnBuilder.newColumn("rejectedInspection").notSortable().withTitle('Rejected Inspection'),*/
    	      DTColumnBuilder.newColumn("workOrder").notSortable().withTitle('Pending Work Order').renderWith(pandingWorkOrderHtml),
    	     ]
    	    var order= 'desc';
    	    DatatableService.createOTable(this,'batches',finishedList.dtColumns,DTOptionsBuilder,$rootScope,null,order);

    	 finishedList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             finishedList.tableInstance = datatableObj;
    	 };
    	 finishedList.assemblySearchQuery='';
    	 finishedList.batchSearchQuery='';
    	 
    	 finishedList.assemblySearchTable = function(){
    		    var query=finishedList.assemblySearchQuery;
    		    finishedList.tableInstance.columns(4).search(query).draw();
    	 };
    	 
    	 finishedList.BatchSearchTable = function(){
    		 var query=finishedList.batchSearchQuery;
    		 finishedList.tableInstance.columns(2).search(query).draw();
    	 };
     	
     	function clientHtml(data, type, full, meta){
     		if(data){
     			return data.name;
     		}
     		return '';
     	}
     	function pandingWorkOrderHtml(data, type, full, meta){
     		if(data){
     			return data.pandingWorkOrder;
     		}
     		return '';
     	}
     	function workOrderHtml(data, type, full, meta){
     		if(data){
     			return data.quantity+'('+data.name+')';
     		}
     		return '';
     	}
     	function assemblyHtml(data, type, full, meta){
     		if(data && data.drawingNumber){
     			return data.name+' ('+data.drawingNumber+')';
     		}else if(data){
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
   });
