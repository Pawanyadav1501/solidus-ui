angular.module('Solidus.Inspection').controller('SubmittedInspectionListCtrl',
    function (DatatableService, DTColumnBuilder, DTOptionsBuilder, $rootScope, $compile, $scope, ngDialog, $filter, UtilsService, ENVIRONMENT_TYPE) {

    	 var submittedInspectionList=this;
    	
    	 submittedInspectionList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('S. No.'),
            DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
            DTColumnBuilder.newColumn("assembly").withTitle('Sub Assembly Name').renderWith(assemblyHtml),
            DTColumnBuilder.newColumn("modelNumber").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Part Number' : (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) ? 'Part Code' : 'Model Number'),
            DTColumnBuilder.newColumn("serialNumber").withTitle('Serial Number'),
            DTColumnBuilder.newColumn("id").notSortable().renderWith(actionsHtml)
        ]
    	
    	 var order = [0, 'desc'];
    	 DatatableService.createOTable(this,'inspections?get=myCompletedInspections',submittedInspectionList.dtColumns,DTOptionsBuilder,$rootScope, null, order);
    	
    	 submittedInspectionList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             submittedInspectionList.tableInstance = datatableObj;
    	 };
    	 submittedInspectionList.assemblySearchQuery='';
    	 submittedInspectionList.modelNumberSearchQuery='';
    	 submittedInspectionList.serialNumberSearchQuery='';
    	 
    	 submittedInspectionList.assemblySearchTable = function(){
    		    var query=submittedInspectionList.assemblySearchQuery;
    		    submittedInspectionList.tableInstance.columns(2).search(query).draw();
    	 };
    	 
    	 submittedInspectionList.modelNumberSearchTable = function(){
    		 var query=submittedInspectionList.modelNumberSearchQuery;
    		 submittedInspectionList.tableInstance.columns(3).search(query).draw();
    	 };
    	 submittedInspectionList.serialNumberSearchTable = function(){
    		 var query=submittedInspectionList.serialNumberSearchQuery;
    		 submittedInspectionList.tableInstance.columns(4).search(query).draw();
    	 };
    	 function actionsHtml(data, type, full, meta){
    		 return '<a href="javascript:void(0)" ng-click="submittedInspectionList.report('+data+')">Report</a>';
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
     	submittedInspectionList.dtOptions.withOption('fnRowCallback',function (nRow) {
  	        $compile(nRow)($scope);
  	    });
     	submittedInspectionList.report=function(id){
     		$scope.inspectionId=id;
    		$rootScope.errors =[];
     		ngDialog.open({
     			templateUrl: 'src/solidus/inspection/tmpl/report.html',
     			controller:'ReportInspectionCtrl',
     			controllerAs:'reportInspectionForm',
     			scope: $scope,
     			width: '200%'
     			});
     	}
    	
     	submittedInspectionList.exportToExcel=function(){
			$rootScope.errors =[];
			UtilsService.downloadExcel(patchFilters('excel?download=completedInspections'));
		}
		function patchFilters(url) {
			var filterCount = 0;
			if(submittedInspectionList.assemblySearchQuery)
				url += generateFilterString('assembly', filterCount++, submittedInspectionList.assemblySearchQuery);
			if(submittedInspectionList.modelNumberSearchQuery)
				url += generateFilterString('modelNumber', filterCount++, submittedInspectionList.modelNumberSearchQuery);
			if(submittedInspectionList.serialNumberSearchQuery)
				url += generateFilterString('serialNumber', filterCount++, submittedInspectionList.serialNumberSearchQuery);
			return url;
		}
		function generateFilterString(field, index, value) {
			var generatedString = '';
			generatedString += '&columns[' + index + '][data]=' + field;
			generatedString += '&columns[' + index + '][searchable]=true';
			generatedString += '&columns[' + index + '][search][value]=' + value;
			return generatedString;
		}
		
   });
