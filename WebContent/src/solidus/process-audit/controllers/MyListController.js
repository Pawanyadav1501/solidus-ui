angular.module('Solidus.ProcessAudit').controller('MyProcessAuditListCtrl',
	function ($rootScope, DatatableService, DTColumnBuilder, DTOptionsBuilder, CallRestApi, $compile, $scope, ngDialog, $filter, $routeParams, UtilsService) {

		var myProcessAuditList = this;
		myProcessAuditList.maxDate = new Date();
		myProcessAuditList.date = null;
		$rootScope.errors = [];

		myProcessAuditList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('S. No.'),
			DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("factory").withTitle('Factory').renderWith(factoryHtml),
			DTColumnBuilder.newColumn("sector").withTitle('Sector').renderWith(sectorHtml),
			DTColumnBuilder.newColumn("auditArea").withTitle('Audit Area').renderWith(auditAreaHtml),
			DTColumnBuilder.newColumn("status").notSortable().withTitle('Status'),
			DTColumnBuilder.newColumn("auditDate").withTitle('Audit Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("auditBy").notSortable().withTitle('Inspectors').renderWith(inspectorHtml),
			DTColumnBuilder.newColumn("id").notSortable().renderWith(actionsHtml)
		]
		
		myProcessAuditList.dtColumns[6].visible = false;

		if ($routeParams.auditType) {
			myProcessAuditList.auditType = $routeParams.auditType;
			var order = [0, 'desc'];
			DatatableService.createOTable(this, 'processaudits?get=myAuditsByAuditType&auditType=' + myProcessAuditList.auditType, myProcessAuditList.dtColumns, DTOptionsBuilder, $rootScope, null, order);
		}

		myProcessAuditList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			myProcessAuditList.tableInstance = datatableObj;
		};

		myProcessAuditList.factorySearchQuery = '';
		myProcessAuditList.sectorSearchQuery = '';
		myProcessAuditList.auditAreaSearchQuery = '';

		myProcessAuditList.factorySearchTable = function () {
			var query = myProcessAuditList.factorySearchQuery;
			myProcessAuditList.tableInstance.columns(2).search(query).draw();
		};
		myProcessAuditList.sectorSearchTable = function () {
			var query = myProcessAuditList.sectorSearchQuery;
			myProcessAuditList.tableInstance.columns(3).search(query).draw();
		};
		myProcessAuditList.auditAreaSearchTable = function () {
			var query = myProcessAuditList.auditAreaSearchQuery;
			myProcessAuditList.tableInstance.columns(4).search(query).draw();
		};

		myProcessAuditList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		function dateHtml(data, type, full, meta) {
			if (data) {
				return $filter('date')(data, 'dd-MM-yyyy');
			}
			return '';
		}

		function factoryHtml(data, type, full, meta) {
			if (data) {
				return data.name;
			}
			return '';
		}

		function sectorHtml(data, type, full, meta) {
			if (data) {
				return data.name;
			}
			return '';
		}

		function auditAreaHtml(data, type, full, meta) {
			if (data) {
				return data.name;
			}
			return '';
		}
		
		function inspectorHtml(data, type, full, meta) {
			if (data) {
				return data.firstName + ' ' + data.lastName;
			}
			
			return '';
		}

		function actionsHtml(data, type, full, meta) {
			if (full.status !== 'ASSIGNED') {
				return '<a href="javascript:void(0)" ng-click="myProcessAuditList.report(' + data + ')">Report</a>';
			} else {
				return '';
			}
		}

		myProcessAuditList.report = function (id) {
			$scope.processAuditId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/process-audit/tmpl/report.html',
				controller: 'ProcessAuditReportCtrl',
				controllerAs: 'reportProcessAudit',
				scope: $scope,
				width: '200%'
			});
		}
		
		myProcessAuditList.datePickerOptions = {
				singleDatePicker: false,
				locale: {
					format: 'DD-MM-YYYY',
					cancelLabel: 'Clear'
				},
				eventHandlers: {
					'cancel.daterangepicker': function (ev, picker) {
						myProcessAuditList.date = { startDate: null, endDate: null };
						myProcessAuditList.tableInstance.columns(1).search('').columns(6).search('').draw();
					},
					'apply.daterangepicker': function (ev, picker) {
						if (myProcessAuditList.date.startDate && myProcessAuditList.date.endDate) {
							var fromDate = $filter('date')(new Date(myProcessAuditList.date.startDate), 'dd-MM-yyyy');
							var tillDate = $filter('date')(new Date(myProcessAuditList.date.endDate), 'dd-MM-yyyy');
							myProcessAuditList.tableInstance.columns(1).search(fromDate).columns(6).search(tillDate).draw();
						}
					}
				}
			};
		
     	myProcessAuditList.exportToExcel=function(){
     		if(myProcessAuditList.auditType) {
				$rootScope.errors =[];
				UtilsService.downloadExcel(patchFilters('excel?download=auditsByAuditType&auditType=' + myProcessAuditList.auditType));
     		}
		}
		function patchFilters(url) {
			var filterCount = 0;
			if(myProcessAuditList.date) {
				if(myProcessAuditList.date.startDate && myProcessAuditList.date.endDate) {
					var fromDate = $filter('date')(new Date(myProcessAuditList.date.startDate), 'dd-MM-yyyy');
					var tillDate = $filter('date')(new Date(myProcessAuditList.date.endDate), 'dd-MM-yyyy');
					url += generateFilterString('createdOn', filterCount++, fromDate);
					url += generateFilterString('auditDate', filterCount++, tillDate);
				}
			}
			if(myProcessAuditList.factorySearchQuery)
				url += generateFilterString('factory', filterCount++, myProcessAuditList.factorySearchQuery);
			if(myProcessAuditList.sectorSearchQuery)
				url += generateFilterString('sector', filterCount++, myProcessAuditList.sectorSearchQuery);
			if(myProcessAuditList.auditAreaSearchQuery)
				url += generateFilterString('auditArea', filterCount++, myProcessAuditList.auditAreaSearchQuery);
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
