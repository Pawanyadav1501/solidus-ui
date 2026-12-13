angular.module('Solidus.Inspection').controller('UncompletedInspectionListCtrl',
    function (DatatableService,DTColumnBuilder,DTOptionsBuilder,$rootScope,$compile,$scope,ngDialog, $filter, UtilsService, ENVIRONMENT_TYPE) {

    	 var uncompletedInspectionList=this;
    	 uncompletedInspectionList.isVendor = false;
    	
 		if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor)
 			uncompletedInspectionList.isVendor = true;
    	
    	 uncompletedInspectionList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('S. No.'),
            DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
            DTColumnBuilder.newColumn("assembly").withTitle('Sub Assembly Name').renderWith(assemblyHtml),
            DTColumnBuilder.newColumn("modelNumber").withTitle(uncompletedInspectionList.isVendor ? 'Part Number' : (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) ? 'Part Code' : 'Model Number'),
            DTColumnBuilder.newColumn("serialNumber").withTitle(uncompletedInspectionList.isVendor ? 'Job Card No./Batch No.' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand ? 'Lot Details' : 'Serial Number'),
            DTColumnBuilder.newColumn("id").notSortable().renderWith(actionsHtml)
        ]
    	
    	 var order = [0, 'desc'];
    	 DatatableService.createOTable(this,'inspections?get=myUncompletedInspections',uncompletedInspectionList.dtColumns,DTOptionsBuilder,$rootScope, null, order);
    	
    	 uncompletedInspectionList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             uncompletedInspectionList.tableInstance = datatableObj;
    	 };
    	 uncompletedInspectionList.assemblySearchQuery='';
    	 uncompletedInspectionList.modelNumberSearchQuery='';
    	 uncompletedInspectionList.serialNumberSearchQuery='';
    	 
    	 uncompletedInspectionList.assemblySearchTable = function(){
    		    var query=uncompletedInspectionList.assemblySearchQuery;
    		    uncompletedInspectionList.tableInstance.columns(2).search(query).draw();
    	 };
    	 
    	 uncompletedInspectionList.modelNumberSearchTable = function(){
    		 var query=uncompletedInspectionList.modelNumberSearchQuery;
    		 uncompletedInspectionList.tableInstance.columns(3).search(query).draw();
    	 };
    	 uncompletedInspectionList.serialNumberSearchTable = function(){
    		 var query=uncompletedInspectionList.serialNumberSearchQuery;
    		 uncompletedInspectionList.tableInstance.columns(4).search(query).draw();
    	 };
    	 function actionsHtml(data, type, full, meta){
    		 return '<a href="javascript:void(0)" ng-click="uncompletedInspectionList.report('+data+')">Report</a>';
	     }
    	 
    	 function dateHtml(data, type, full, meta){
	       		if(data){
	       			return $filter('date')(data, 'dd-MM-yyyy');
	       		}
	       		return '';
	      }
	 
    	 function assemblyHtml(data, type, full, meta){
    		 if(data){
	       			return data.name;
	       		}
	       		return '';
	     }
     	uncompletedInspectionList.dtOptions.withOption('fnRowCallback',function (nRow) {
  	        $compile(nRow)($scope);
  	    });
     	uncompletedInspectionList.report=function(id){
     		$scope.inspectionId=id;
    		$rootScope.errors =[];
     		ngDialog.open({
     			templateUrl: 'src/solidus/inspection/tmpl/report-uncompleted.html',
     			controller:'ReportUncompletedInspectionCtrl',
     			controllerAs:'reportUncompletedInspection',
     			scope: $scope,
     			width: '100%'
     			});
     	}
    	
     	$scope.$on('ngDialog.closed', function (e, $dialog) {
     		uncompletedInspectionList.tableInstance.draw();
		});
		
   });
