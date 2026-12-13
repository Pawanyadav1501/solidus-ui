angular.module('Solidus.NonConformance').controller('NonConformanceListCtrl',
        function ($rootScope,DatatableService,DTColumnBuilder,DTOptionsBuilder,CallRestApi,$filter,ngDialog ,$compile,$scope,$compile, UtilsService) {

		var nonConformanceList = this;
		nonConformanceList.maxDate = new Date();
		nonConformanceList.date = null;

		CallRestApi.getRest('factories?start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function(response) {
			nonConformanceList.factories = [{id: '', name: 'Select Factory'}];
			angular.forEach(response.data.data, function(factory, index) {
				nonConformanceList.factories.push({id: factory.id, name: factory.name});
			});
		});
	    	 
		nonConformanceList.dtColumns = [
			DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("id").withTitle('NC No.'),
			DTColumnBuilder.newColumn("answer.processAudit.factory").withTitle('Factory').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("answer.processAudit.auditArea").withTitle('Audit Area').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("shift").withTitle('Shift').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("answer.processAudit.sector").withTitle('Sector').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("modelNumber").withTitle('Model'),
			DTColumnBuilder.newColumn("ncStage").withTitle('Stage').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("category").withTitle('Category'),
			DTColumnBuilder.newColumn("defectGroup").withTitle('NC Group').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("description").withTitle('Description'),
			DTColumnBuilder.newColumn("containingAction").withTitle('Containment Action'),
			DTColumnBuilder.newColumn("rootCause").withTitle('Root Cause'),
			DTColumnBuilder.newColumn("correctiveAction").withTitle('Corrective Action'),
			DTColumnBuilder.newColumn("preventiveAction").withTitle('Preventive Action'),
			DTColumnBuilder.newColumn("department").withTitle('Resp Dept').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("responsiblePersonName").withTitle('Resp Person'),
			DTColumnBuilder.newColumn("targetDate").withTitle('Target Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("status").withTitle('Status').renderWith(actionsHtml),
			DTColumnBuilder.newColumn("raisedBy").withTitle('Raised By').renderWith(raisedByHtml),
			DTColumnBuilder.newColumn("type").withTitle('NC Type'),
			DTColumnBuilder.newColumn("closedOn").withTitle('Closure Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("closedBy").withTitle('Closed By').renderWith(raisedByHtml),
			DTColumnBuilder.newColumn("createdOn").withTitle('Cycle Time').renderWith(cycleTimeHtml),
			DTColumnBuilder.newColumn("week").withTitle('Week').renderWith(weekHtml), ,
		]

		var order = [1, 'desc'];
		DatatableService.createOTable(this, 'nonconformances', nonConformanceList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		nonConformanceList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			nonConformanceList.tableInstance = datatableObj;
		};

		nonConformanceList.datePickerOptions = {
			singleDatePicker: false,
			locale: {
				format: 'DD-MM-YYYY',
				cancelLabel: 'Clear'
			},
			eventHandlers: {
				'cancel.daterangepicker': function (ev, picker) {
					nonConformanceList.date = { startDate: null, endDate: null };
					nonConformanceList.tableInstance.columns(0).search('').columns(21).search('').draw();
				},
				'apply.daterangepicker': function (ev, picker) {
					if (nonConformanceList.date.startDate && nonConformanceList.date.endDate) {
						var fromDate = $filter('date')(new Date(nonConformanceList.date.startDate), 'dd-MM-yyyy');
						var tillDate = $filter('date')(new Date(nonConformanceList.date.endDate), 'dd-MM-yyyy');
						nonConformanceList.tableInstance.columns(0).search(fromDate).columns(21).search(tillDate).draw();
					}
				}
			}
		};

		nonConformanceList.departmentSearchQuery = '';
		nonConformanceList.factorySearchQuery = '';
		nonConformanceList.responsiblePersonNameSearchQuery = '';
		nonConformanceList.statusSearchQuery = '';

		nonConformanceList.responsiblePersonNameSearchTable = function () {
			var query = nonConformanceList.responsiblePersonNameSearchQuery;
			nonConformanceList.tableInstance.columns(16).search(query).draw();
		};
		nonConformanceList.factorySearchTable = function () {
			var query = nonConformanceList.factorySearchQuery;
			nonConformanceList.tableInstance.columns(2).search(query).draw();
		};
		nonConformanceList.statusSearchTable = function () {
			var query = nonConformanceList.statusSearchQuery;
			nonConformanceList.tableInstance.columns(18).search(query).draw();
		};
		nonConformanceList.departmentSearchTable = function () {
			var query = nonConformanceList.departmentSearchQuery;
			nonConformanceList.tableInstance.columns(15).search(query).draw();
		};

		nonConformanceList.dtOptions.withOption('fnRowCallback', function (nRow, data, dataIndex) {
			if (data.status === 'OPEN') {
				$('td', nRow).css('background-color', '#ff1717');
				$('td', nRow).css('color', '#FFF');
				$('td a', nRow).css('color', '#CCC');
			} else if (data.status === 'INPROGRESS') {
				$('td', nRow).css('background-color', '#fff817c7l');
			} else if (data.status === 'CLOSED') {
				$('td', nRow).css('background-color', '#3dcd58');
				$('td', nRow).css('color', '#FFF');
				$('td a', nRow).css('color', '#CCC');
			}
			$compile(nRow)($scope);
		});

		function actionsHtml(data, type, full, meta) {
			return '<a href="javascript:void(0)" ng-click="nonConformanceList.detail(' + full.id + ')">' + full.status + '</a>';
		}

		Date.prototype.getWeek = function () {
			var onejan = new Date(this.getFullYear(), 0, 1);
			return Math.ceil((((this - onejan) / 86400000) + onejan.getDay() + 1) / 7);
		}

		function weekHtml(data, type, full, meta) {
			if (full.createdOn) {
				var today = new Date(full.createdOn);
				return "WK-" + today.getWeek();
			}
			return '';
		}

		function cycleTimeHtml(data, type, full, meta) {
			if (full.closedOn) {
				var firstDate = new Date(full.createdOn);
				var lastDate = new Date(full.closedOn);
				return moment(lastDate).diff(moment(firstDate), 'days');
			} else {
				var firstDate = new Date(full.createdOn);
				return moment(new Date()).diff(moment(firstDate), 'days');
			}
			return '';
		}

		function raisedByHtml(data, type, full, meta) {
			if (data) {
				return data.firstName + " " + data.lastName;
			}
			return '';
		}

		function objectNameHtml(data, type, full, meta) {
			if (data) {
				return data.name;
			}
			return '';
		}

		function blankHtml(data, type, full, meta) {
			return '';
		}

		function dateHtml(data, type, full, meta) {
			if (data) {
				return $filter('date')(new Date(data), "dd-MM-yyyy");
			}
			return '';
		}

		nonConformanceList.detail = function (id) {
			$scope.nonConformanceId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/non-conformance/tmpl/detail.html',
				controller: 'NonConformanceDetailCtrl',
				controllerAs: 'nonConformanceDetail',
				scope: $scope
			});
		}
    	 
    	 nonConformanceList.exportToExcel=function(){
 			$rootScope.errors =[];
 			UtilsService.downloadExcel(patchFilters('excel?download=nonConformances'));
 		}
 		function patchFilters(url) {
 			var filterCount = 0;
 			if(nonConformanceList.date) {
 				if(nonConformanceList.date.startDate && nonConformanceList.date.endDate) {
 					var fromDate = $filter('date')(new Date(nonConformanceList.date.startDate), 'dd-MM-yyyy');
 					var tillDate = $filter('date')(new Date(nonConformanceList.date.endDate), 'dd-MM-yyyy');
 					url += generateFilterString('createdOn', filterCount++, fromDate);
 					url += generateFilterString('closedOn', filterCount++, tillDate);
 				}
 			}
 			if(nonConformanceList.departmentSearchQuery)
 				url += generateFilterString('department', filterCount++, nonConformanceList.departmentSearchQuery);
 			if(nonConformanceList.responsiblePersonNameSearchQuery)
 				url += generateFilterString('responsiblePersonName', filterCount++, nonConformanceList.responsiblePersonNameSearchQuery);
			if(nonConformanceList.factorySearchQuery)
				url += generateFilterString('answer.processAudit.factory', filterCount++, nonConformanceList.factorySearchQuery);
 			if(nonConformanceList.statusSearchQuery)
 				url += generateFilterString('status', filterCount++, nonConformanceList.statusSearchQuery);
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
