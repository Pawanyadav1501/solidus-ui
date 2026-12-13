angular.module('Solidus.ProcessAudit')
    .controller('MyProcessAuditListCtrl',
        function ($rootScope,DatatableService,DTColumnBuilder,DTOptionsBuilder,CallRestApi,$compile,$scope,ngDialog) {

    	 var myProcessAuditList=this;

    	 myProcessAuditList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('S. No.'),
            DTColumnBuilder.newColumn("factory").withTitle('Factory').renderWith(factoryHtml),
            DTColumnBuilder.newColumn("sector").withTitle('Sector').renderWith(sectorHtml),
            DTColumnBuilder.newColumn("department").withTitle('Department').renderWith(departmentHtml),
            DTColumnBuilder.newColumn("status").notSortable().withTitle('Status'),
            DTColumnBuilder.newColumn("id").notSortable().renderWith(actionsHtml)
        ]
    	
    	 DatatableService.createOTable(this,'processaudits?get=myProcessAudit',myProcessAuditList.dtColumns,DTOptionsBuilder,$rootScope);
    	 
    	 myProcessAuditList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             myProcessAuditList.tableInstance = datatableObj;
    	 };
    	
    	 myProcessAuditList.factorySearchQuery='';
    	 myProcessAuditList.sectorSearchQuery='';
    	 myProcessAuditList.departmentSearchQuery='';
    	 
    	 myProcessAuditList.factorySearchTable = function(){
    		    var query=myProcessAuditList.factorySearchQuery;
    		    myProcessAuditList.tableInstance.columns(1).search(query).draw();
    	 };
    	 myProcessAuditList.sectorSearchTable = function(){
    		 var query=myProcessAuditList.sectorSearchQuery;
    		 myProcessAuditList.tableInstance.columns(2).search(query).draw();
    	 };
    	 myProcessAuditList.departmentSearchTable = function(){
    		 var query=myProcessAuditList.departmentSearchQuery;
    		 myProcessAuditList.tableInstance.columns(3).search(query).draw();
    	 };
    	 
    	 myProcessAuditList.dtOptions.withOption('fnRowCallback',function (nRow) {
   	        $compile(nRow)($scope);
   	    });
    	 
    	 function factoryHtml(data, type, full, meta){
	       		if(data){
	       			return data.name;
	       		}
	       		return '';
	      }
    	 
    	 function sectorHtml(data, type, full, meta){
	       		if(data){
	       			return data.name;
	       		}
	       		return '';
	      }
    	 
    	 function departmentHtml(data, type, full, meta){
	       		if(data){
	       			return data.name;
	       		}
	       		return '';
	      }
    	 
    	 function actionsHtml(data, type, full, meta){
    		 if(full.status !== 'ASSIGNED'){
    			 return '<a href="javascript:void(0)" ng-click="myProcessAuditList.report('+data+')">Report</a>';
    		 }else{
    			 return '';
    		 }
	     }
    	 
    	 myProcessAuditList.report=function(id){
      		$scope.processAuditId=id;
     		$rootScope.errors =[];
      		ngDialog.open({
      			templateUrl: 'src/solidus/process-audit/tmpl/report.html',
      			controller:'ProcessAuditReportCtrl',
      			controllerAs:'reportProcessAudit',
      			scope: $scope,
      			width: '200%'
      			});
      	}
   });
