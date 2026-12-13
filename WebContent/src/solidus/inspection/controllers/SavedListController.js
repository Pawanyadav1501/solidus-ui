angular.module('Solidus.Inspection')
    .controller('SavedInspectionListCtrl',
        function (DatatableService,DTColumnBuilder,DTOptionsBuilder,$rootScope,$scope,$location,$compile) {

    	 var savedInspectionList=this;
    	
    	 savedInspectionList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('Inspection Id'),
            DTColumnBuilder.newColumn("batch.assembly").withTitle('Assembly').renderWith(assemblyHtml),
            DTColumnBuilder.newColumn("batch.assembly").withTitle('Assembly Drawing Number').renderWith(assemblyDrawingNumberHtml),
            DTColumnBuilder.newColumn("batch.client").withTitle('Client').renderWith(clientHtml),
            DTColumnBuilder.newColumn("batch").withTitle('Batch').renderWith(batchHtml),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('').renderWith(resumeHtml)
        ]
    	
    	 DatatableService.createOTable(this,'inspections?get=myInspectionsByStatus&status=SAVED',savedInspectionList.dtColumns,DTOptionsBuilder,$rootScope);
    	
    	 savedInspectionList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             savedInspectionList.tableInstance = datatableObj;
    	 };
    	 savedInspectionList.assemblySearchQuery='';
    	 savedInspectionList.batchSearchQuery='';
    	 
    	 savedInspectionList.assemblySearchTable = function(){
    		    var query=savedInspectionList.assemblySearchQuery;
    		    savedInspectionList.tableInstance.columns(1).search(query).draw();
    	 };
    	 
    	 savedInspectionList.BatchSearchTable = function(){
    		 var query=savedInspectionList.batchSearchQuery;
    		 savedInspectionList.tableInstance.columns(3).search(query).draw();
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
     		var linkCreated=false;
     		angular.forEach(full.stageInspections,function(stageInspection,index) {
     			if(!linkCreated){
     				linkCreated=true;
     				var url='/premytasks/'+full.batch.assembly.id+'/'+data+'/'+stageInspection.id;
               		link=link+'&nbsp; <a ng-href="'+url+'" >Resume</a>';
     			}
     		});
       		return link;
     		 /*var url='/mytask/'+full.batch.assembly.id+'/'+data+'/0/isSavedInspection=true';
       		return '<a ng-href="'+url+'" >resume</a>';*/
     	 }
    	
     	 savedInspectionList.dtOptions.withOption('fnRowCallback',function (nRow) {
   	        $compile(nRow)($scope);
   	    });
    	
   });
