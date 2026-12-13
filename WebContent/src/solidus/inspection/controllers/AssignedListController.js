angular.module('Solidus.Inspection')
    .controller('AssignedInspectionListCtrl',
        function (DatatableService,DTColumnBuilder,DTOptionsBuilder,$rootScope,$scope,$location,$compile) {

    	 var assignedInspectionList=this;
    	
    	 assignedInspectionList.dtColumns = [
    	    DTColumnBuilder.newColumn("assignDate").withTitle(''),
            DTColumnBuilder.newColumn("id").withTitle('Inspection Id'),
            DTColumnBuilder.newColumn("batch.assembly").withTitle('Assembly').renderWith(assemblyHtml),
            DTColumnBuilder.newColumn("batch.assembly").withTitle('Assembly Drawing Number').renderWith(assemblyDrawingNumberHtml),
            DTColumnBuilder.newColumn("batch.client").withTitle('Client').renderWith(clientHtml),
            DTColumnBuilder.newColumn("batch").withTitle('Batch').renderWith(batchHtml),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('').renderWith(resumeHtml)
        ]
    	var order = "desc";
    	 assignedInspectionList.dtColumns[0].visible = false;
    	 DatatableService.createOTable(this,'inspections?get=myInspectionsByStatus&status=ASSIGNED',assignedInspectionList.dtColumns,DTOptionsBuilder,$rootScope,null,order);
    	
    	 assignedInspectionList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             assignedInspectionList.tableInstance = datatableObj;
    	 };
    	 assignedInspectionList.assemblySearchQuery='';
    	 assignedInspectionList.batchSearchQuery='';
    	 
    	 assignedInspectionList.assemblySearchTable = function(){
    		    var query=assignedInspectionList.assemblySearchQuery;
    		    assignedInspectionList.tableInstance.columns(1).search(query).draw();
    	 };
    	 
    	 assignedInspectionList.BatchSearchTable = function(){
    		 var query=assignedInspectionList.batchSearchQuery;
    		 assignedInspectionList.tableInstance.columns(4).search(query).draw();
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
     	 
     	 function resumeHtml(data, type, full, meta){
     		 var link='';
     		angular.forEach(full.stageInspections,function(stageInspection,index) {
     			var url='/premytasks/'+full.batch.assembly.id+'/'+data+'/'+stageInspection.id;
           		link=link+'&nbsp; <a ng-href="'+url+'" >'+stageInspection.stage.stageName+'</a>';
     		});
       		return link;
     	 }
    	
     	assignedInspectionList.dtOptions.withOption('fnRowCallback',function (nRow) {
   	        $compile(nRow)($scope);
   	    });
    	
   });
