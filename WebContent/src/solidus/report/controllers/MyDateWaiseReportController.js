angular.module('Solidus.Inspection').controller('MyDateWaiseReportCtrl',
	function (DatatableService, DTColumnBuilder, DTOptionsBuilder, $rootScope, $compile, $scope, ngDialog, $filter, CallRestApi, UtilsService, ENVIRONMENT_TYPE) {

		var myDateWaiseReport = this;
		
		myDateWaiseReport.maxDate = new Date();
		myDateWaiseReport.date = null;
		myDateWaiseReport.factories = [];
		myDateWaiseReport.isVendor = false;
		myDateWaiseReport.isItem = false;
		myDateWaiseReport.actionTypes = [{ value: '', label: 'Select Action' }, { value: 'ACCEPTED_SAMPLING', label: 'Accepted on Sampling' }, { value: 'ACCEPTED_DEVIATION', label: 'Accepted on Deviation' },
                             { value: 'ACCEPTED_SCREENING', label: 'Accepted after Screening' }, { value: 'ACCEPTED_REWORK', label: 'Accepted after Rework' }, { value: 'REJECTED', label: 'Rejected' }];

		if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor){
			myDateWaiseReport.isVendor = true;
		}else if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous){
			myDateWaiseReport.isItem = true;
		}
		CallRestApi.getRest('factories?start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
			myDateWaiseReport.factories = [{ id: '', name: 'Select Factory' }];
			angular.forEach(response.data.data, function (factory, index) {
				myDateWaiseReport.factories.push({ id: factory.id, name: factory.name });
			});
		}, 'myDateWaiseReport');

		myDateWaiseReport.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('S. No.'),
			DTColumnBuilder.newColumn("assemblyName").withTitle('Sub Assembly Name'),
            DTColumnBuilder.newColumn("modelNumber").withTitle(myDateWaiseReport.isVendor ? 'Part Number' : (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) ? 'Part Code' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'Material Number' : 'Model Number'),
            DTColumnBuilder.newColumn("serialNumber").withTitle(myDateWaiseReport.isVendor ? 'Job Card No./Batch No.' : (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan) ? 'GR/DC/WO/Lot No.' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand ? 'Lot Details' : 'Serial Number'),
            DTColumnBuilder.newColumn("lotNumber").withTitle('Lot No./Gar No.'),
            DTColumnBuilder.newColumn("result").withTitle('Result').renderWith(resultHtml),
            DTColumnBuilder.newColumn("actionCriteria").withTitle('Action').renderWith(actionCriteriaHtml),
			DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("inspectorsName").notSortable().withTitle('Inspectors'),
			DTColumnBuilder.newColumn("id").notSortable().renderWith(actionsHtml)
		]
		
		if(!myDateWaiseReport.isItem){
			myDateWaiseReport.dtColumns[4].visible = false;
		}
		if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan)
			myDateWaiseReport.dtColumns[5].visible = false;
		else
			myDateWaiseReport.dtColumns[6].visible = false;

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'inspections?get=myDateWaiseReport', myDateWaiseReport.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		myDateWaiseReport.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			myDateWaiseReport.tableInstance = datatableObj;
		};

		myDateWaiseReport.actionCriteriaSearchQuery = '';
		myDateWaiseReport.factorySearchQuery = '';

		myDateWaiseReport.searchTable = function (index, query) {
			$rootScope.errors =[];
			myDateWaiseReport.tableInstance.columns(index).search(query).draw();
		};

		myDateWaiseReport.datePickerOptions = {
			singleDatePicker: false,
			locale: {
				format: 'DD-MM-YYYY',
				cancelLabel: 'Clear'
			},
			eventHandlers: {
				'cancel.daterangepicker': function (ev, picker) {
					myDateWaiseReport.date = { startDate: null, endDate: null };
					myDateWaiseReport.tableInstance.columns(0).search('').columns(1).search('').draw();
				},
				'apply.daterangepicker': function (ev, picker) {
					if (myDateWaiseReport.date.startDate && myDateWaiseReport.date.endDate) {
						$rootScope.errors =[];
						var fromDate = $filter('date')(new Date(myDateWaiseReport.date.startDate), 'dd-MM-yyyy');
						var tillDate = $filter('date')(new Date(myDateWaiseReport.date.endDate), 'dd-MM-yyyy');
						myDateWaiseReport.tableInstance.columns(0).search(fromDate).columns(1).search(tillDate).draw();
					}
				}
			}
		};

		function actionsHtml(data, type, full, meta) {
			return '<a href="javascript:void(0)" ng-click="myDateWaiseReport.report(' + data + ')">Report</a>';
		}

		function resultHtml(data, type, full, meta) {
			if (data === 'RESOLVED')
				return 'Passed After Resolve';
			else if (data === 'PASSED')
				return 'Passed';
			return '';
		}

		function actionCriteriaHtml(data, type, full, meta) {
			return data === 'ACCEPTED_SAMPLING' ? 'Accepted on Sampling' : data === 'ACCEPTED_DEVIATION' ? 'Accepted on Deviation' :
					data === 'ACCEPTED_SCREENING' ? 'Accepted after Screening' : data === 'ACCEPTED_REWORK' ? 'Accepted after Rework' :
					data === 'REJECTED' ? 'Rejected' : '';
		}

		function dateHtml(data, type, full, meta) {
			if (data) {
				return $filter('date')(data, 'dd-MM-yyyy');
			}
			return '';
		}

		myDateWaiseReport.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		myDateWaiseReport.report = function (id) {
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
    	
     	myDateWaiseReport.exportToExcel=function(){
			$rootScope.errors =[];
			UtilsService.downloadExcel(patchFilters('excel?download=dateWiseReport'));
		}
		function patchFilters(url) {
			var filterCount = 0;
			if(myDateWaiseReport.date) {
				if(myDateWaiseReport.date.startDate && myDateWaiseReport.date.endDate) {
					var fromDate = $filter('date')(new Date(myDateWaiseReport.date.startDate), 'dd-MM-yyyy');
					var tillDate = $filter('date')(new Date(myDateWaiseReport.date.endDate), 'dd-MM-yyyy');
					url += generateFilterString('id', filterCount++, fromDate);
					url += generateFilterString('assemblyName', filterCount++, tillDate);
				}
			}
			if(myDateWaiseReport.modelNumberSearchQuery)
				url += generateFilterString('modelNumber', filterCount++, myDateWaiseReport.modelNumberSearchQuery);
			if(myDateWaiseReport.serialNumberSearchQuery)
				url += generateFilterString('serialNumber', filterCount++, myDateWaiseReport.serialNumberSearchQuery);
			if(myDateWaiseReport.lotNumberSearchQuery)
				url += generateFilterString('lotNumber', filterCount++, myDateWaiseReport.lotNumberSearchQuery);
			if(myDateWaiseReport.inspectorSearchQuery)
				url += generateFilterString('inspectorsName', filterCount++, myDateWaiseReport.inspectorSearchQuery);
			if(myDateWaiseReport.factorySearchQuery)
				url += generateFilterString('result', filterCount++, myDateWaiseReport.factorySearchQuery);
			if(myDateWaiseReport.actionCriteriaSearchQuery)
				url += generateFilterString('actionCriteria', filterCount++, myDateWaiseReport.actionCriteriaSearchQuery);
			return url;
		}
		function generateFilterString(field, index, value) {
			var generatedString = '';
			generatedString += '&columns[' + index + '][data]=' + field;
			generatedString += '&columns[' + index + '][searchable]=true';
			generatedString += '&columns[' + index + '][search][value]=' + value;
			return generatedString;
		}
		
		$scope.$on('ngDialog.closed', function (e, $dialog) {
			myDateWaiseReport.tableInstance.draw();
		});
		
});	