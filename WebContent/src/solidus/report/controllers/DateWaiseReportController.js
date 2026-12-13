angular.module('Solidus.Inspection').controller('DateWaiseReportCtrl',
	function (DatatableService, DTColumnBuilder, DTOptionsBuilder, $rootScope, $compile, $scope, ngDialog, $filter, CallRestApi, UtilsService, ENVIRONMENT_TYPE) {

		var dateWaiseReport = this;

		dateWaiseReport.maxDate = new Date();
		dateWaiseReport.date = null;
		dateWaiseReport.factories = [];
		dateWaiseReport.isVendor = false;
		dateWaiseReport.isItem = false;
 	
		if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor){
			dateWaiseReport.isVendor = true;
		}else if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous){
			dateWaiseReport.isItem = true;
		}
		CallRestApi.getRest('factories?start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
			dateWaiseReport.factories = [{ id: '', name: 'Select Factory' }];
			angular.forEach(response.data.data, function (factory, index) {
				dateWaiseReport.factories.push({ id: factory.id, name: factory.name });
			});
		}, 'dateWaiseReport');

		dateWaiseReport.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('S. No.'),
			DTColumnBuilder.newColumn("assemblyName").withTitle('Sub Assembly Name'),
            DTColumnBuilder.newColumn("modelNumber").withTitle(dateWaiseReport.isVendor ? 'Part Number' : (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) ? 'Part Code' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'Material Number' : 'Model Number'),
            DTColumnBuilder.newColumn("serialNumber").withTitle(dateWaiseReport.isVendor ? 'Job Card No./Batch No.' : (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan) ? 'GR/DC/WO/Lot No.' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand ? 'Lot Details' : 'Serial Number'),
            DTColumnBuilder.newColumn("lotNumber").withTitle('Lot No./Gar No.'),
            DTColumnBuilder.newColumn("result").withTitle('Result').renderWith(resultHtml),
            DTColumnBuilder.newColumn("actionCriteria").withTitle('Action').renderWith(actionCriteriaHtml),
			DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("inspectorsName").notSortable().withTitle('Inspectors'),
			DTColumnBuilder.newColumn("id").notSortable().renderWith(actionsHtml)
		]
		
		if(!dateWaiseReport.isItem){
			dateWaiseReport.dtColumns[4].visible = false;
		}
		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'inspections?get=dateWaiseReport', dateWaiseReport.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		dateWaiseReport.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			dateWaiseReport.tableInstance = datatableObj;
		};

		dateWaiseReport.factorySearchQuery = '';

		dateWaiseReport.searchTable = function (index, query) {
			$rootScope.errors =[];
			dateWaiseReport.tableInstance.columns(index).search(query).draw();
		};

		dateWaiseReport.datePickerOptions = {
			singleDatePicker: false,
			locale: {
				format: 'DD-MM-YYYY',
				cancelLabel: 'Clear'
			},
			eventHandlers: {
				'cancel.daterangepicker': function (ev, picker) {
					dateWaiseReport.date = { startDate: null, endDate: null };
					dateWaiseReport.tableInstance.columns(0).search('').columns(1).search('').draw();
				},
				'apply.daterangepicker': function (ev, picker) {
					if (dateWaiseReport.date.startDate && dateWaiseReport.date.endDate) {
						$rootScope.errors =[];
						var fromDate = $filter('date')(new Date(dateWaiseReport.date.startDate), 'dd-MM-yyyy');
						var tillDate = $filter('date')(new Date(dateWaiseReport.date.endDate), 'dd-MM-yyyy');
						dateWaiseReport.tableInstance.columns(0).search(fromDate).columns(1).search(tillDate).draw();
					}
				}
			}
		};

		function actionsHtml(data, type, full, meta) {
			return '<a href="javascript:void(0)" ng-click="dateWaiseReport.report(' + data + ')">Report</a>';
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

		dateWaiseReport.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		dateWaiseReport.report = function (id) {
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
    	
     	dateWaiseReport.exportToExcel=function(){
			$rootScope.errors =[];
			UtilsService.downloadExcel(patchFilters('excel?download=dateWiseReport'));
		}
		function patchFilters(url) {
			var filterCount = 0;
			if(dateWaiseReport.date) {
				if(dateWaiseReport.date.startDate && dateWaiseReport.date.endDate) {
					var fromDate = $filter('date')(new Date(dateWaiseReport.date.startDate), 'dd-MM-yyyy');
					var tillDate = $filter('date')(new Date(dateWaiseReport.date.endDate), 'dd-MM-yyyy');
					url += generateFilterString('id', filterCount++, fromDate);
					url += generateFilterString('assemblyName', filterCount++, tillDate);
				}
			}
			if(dateWaiseReport.modelNumberSearchQuery)
				url += generateFilterString('modelNumber', filterCount++, dateWaiseReport.modelNumberSearchQuery);
			if(dateWaiseReport.serialNumberSearchQuery)
				url += generateFilterString('serialNumber', filterCount++, dateWaiseReport.serialNumberSearchQuery);
			if(dateWaiseReport.lotNumberSearchQuery)
				url += generateFilterString('lotNumber', filterCount++, dateWaiseReport.lotNumberSearchQuery);
			if(dateWaiseReport.inspectorSearchQuery)
				url += generateFilterString('inspectorsName', filterCount++, dateWaiseReport.inspectorSearchQuery);
			if(dateWaiseReport.factorySearchQuery)
				url += generateFilterString('result', filterCount++, dateWaiseReport.factorySearchQuery);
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
			dateWaiseReport.tableInstance.draw();
		});

	});
