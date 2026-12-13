angular.module('Solidus.Inspection').controller('IncompleteInspectionListCtrl',
        function (DatatableService,DTColumnBuilder,DTOptionsBuilder,$rootScope,$compile,$scope, $filter, $location, ngDialog, UtilsService, ENVIRONMENT_TYPE) {
		var incompleteInspectionList=this;
		incompleteInspectionList.isVendor = false;
    	
 		if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor)
 			incompleteInspectionList.isVendor = true;
 		
    	 incompleteInspectionList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('S. No.'),
            DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
            DTColumnBuilder.newColumn("assembly").withTitle('Sub Assembly Name').renderWith(assemblyHtml),
            DTColumnBuilder.newColumn("modelNumber").withTitle(incompleteInspectionList.isVendor ? 'Part Number' : (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) ? 'Part Code' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'Material Number' : 'Model Number'),
            DTColumnBuilder.newColumn("serialNumber").withTitle(incompleteInspectionList.isVendor ? 'Job Card No./Batch No.' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'GR/DC/WO/Lot no' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand ? 'Lot Details' : 'Serial Number'),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('Complete Now').renderWith(incompleteHtml),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('Report').renderWith(actionsHtml)
        ]
    	    	 
    	 var order = [0, 'desc'];
    	 DatatableService.createOTable(this,'inspections/incomplete',incompleteInspectionList.dtColumns,DTOptionsBuilder,$rootScope, null, order);
    	
    	 incompleteInspectionList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             incompleteInspectionList.tableInstance = datatableObj;
    	 };
    	 
    	 
    	 incompleteInspectionList.assemblySearchQuery='';
    	 incompleteInspectionList.modelNumberSearchQuery='';
    	 incompleteInspectionList.serialNumberSearchQuery='';
    	 
    	 incompleteInspectionList.assemblySearchTable = function(){
    		    var query=incompleteInspectionList.assemblySearchQuery;
    		    incompleteInspectionList.tableInstance.columns(2).search(query).draw();
    	 };
    	 
    	 incompleteInspectionList.modelNumberSearchTable = function(){
    		 var query=incompleteInspectionList.modelNumberSearchQuery;
    		 incompleteInspectionList.tableInstance.columns(3).search(query).draw();
    	 };
    	 incompleteInspectionList.serialNumberSearchTable = function(){
    		 var query=incompleteInspectionList.serialNumberSearchQuery;
    		 incompleteInspectionList.tableInstance.columns(4).search(query).draw();
    	 };

    	 function incompleteHtml(data, type, full, meta){
    			 return '<a href="javascript:void(0)" ng-click="incompleteInspectionList.complete(' + data + ', \'' + full.status + '\')"> Complete Now</a>';
    	}
    	 
    	 function actionsHtml(data, type, full, meta) {
 			return '<a href="javascript:void(0)" ng-click="incompleteInspectionList.report(' + data + ')">Report</a>';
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
    	 
    	 incompleteInspectionList.report = function (id) {
 			$scope.inspectionId = id;
 			$rootScope.errors = [];
 			ngDialog.open({
 				templateUrl: 'src/solidus/inspection/tmpl/report.html',
 				controller: 'ReportInspectionCtrl',
 				controllerAs: 'reportInspectionForm',
 				scope: $scope,
 				width: '100%'
 			});
 		}
    	 
     	incompleteInspectionList.dtOptions.withOption('fnRowCallback',function (nRow) {
  	        $compile(nRow)($scope);
  	    });
     	
     	incompleteInspectionList.complete = function(id, status) {
     		var url = (status === 'SAVED' ? '/mytaskdetails/' : '/premytasks/') + id;
			$location.path(url);
     	}
    	
   });
