angular.module('Solidus.Inspection').controller('InspectionListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, $compile, $window, CallRestApi, UtilsService, ENVIRONMENT_TYPE) {

    	 var inspectionList=this;

    	 inspectionList.dtColumns = [
             DTColumnBuilder.newColumn("id").withTitle('S. No.'),
            DTColumnBuilder.newColumn("assignAssembly.assembly").withTitle('Sub Assembly Name').renderWith(assemblyHtml),
            DTColumnBuilder.newColumn("modelNumber").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Part Number' : (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) ? 'Part Code' : 'Model Number'),
            DTColumnBuilder.newColumn("serialNumber").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand ? 'Lot Details' : 'Serial Number'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
        ]
    	
    	 DatatableService.createOTable(this,'inspections',inspectionList.dtColumns,DTOptionsBuilder,$rootScope);
    	 
    	 inspectionList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             inspectionList.tableInstance = datatableObj;
    	 };
    	
    	 inspectionList.assemblySearchQuery='';
    	 inspectionList.modelNumberSearchQuery='';
    	 inspectionList.serialNumberSearchQuery='';
    	 
    	 inspectionList.assemblySearchTable = function(){
    		    var query=inspectionList.assemblySearchQuery;
    		    inspectionList.tableInstance.columns(1).search(query).draw();
    	 };
    	 inspectionList.modelNumberSearchTable = function(){
    		 var query=inspectionList.modelNumberSearchQuery;
    		 inspectionList.tableInstance.columns(2).search(query).draw();
    	 };
    	 inspectionList.serialNumberSearchTable = function(){
    		 var query=inspectionList.serialNumberSearchQuery;
    		 inspectionList.tableInstance.columns(3).search(query).draw();
    	 };
    	 
    	 function assemblyHtml(data, type, full, meta){
	       		if(data){
	       			return data.name;
	       		}
	       		return '';
	      }
    	
 		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop2">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="inspectionList.deleteInspection('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

 		inspectionList.dtOptions.withOption('fnRowCallback',function (nRow) {
		        $compile(nRow)($scope);
	 	 });
	 	 
 		inspectionList.deleteInspection = function(id) {
			if(id) {
				if($window.confirm("Are you sure you want to delete?")) {
					CallRestApi.deleteRest('inspections/' + id, function(response) {
						inspectionList.tableInstance.draw();
					});
				}
			}
		}

   });
