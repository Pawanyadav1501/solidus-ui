angular.module('Solidus.NonConformance').controller('MyNonConformanceListCtrl',
        function ($rootScope,DatatableService,DTColumnBuilder,DTOptionsBuilder,CallRestApi,$filter,ngDialog ,$compile,$scope,$compile, UtilsService) {

		var myNonConformanceList = this;
		myNonConformanceList.maxDate = new Date();
		myNonConformanceList.date = null;

		CallRestApi.getRest('factories?start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function(response) {
			myNonConformanceList.factories = [{id: '', name: 'Select Factory'}];
			angular.forEach(response.data.data, function(factory, index) {
				myNonConformanceList.factories.push({id: factory.id, name: factory.name});
			});
		});
	    	 
		myNonConformanceList.dtColumns = [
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
		DatatableService.createOTable(this, 'nonconformances?get=myNonConformances', myNonConformanceList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		myNonConformanceList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			myNonConformanceList.tableInstance = datatableObj;
		};

		myNonConformanceList.datePickerOptions = {
			singleDatePicker: false,
			locale: {
				format: 'DD-MM-YYYY',
				cancelLabel: 'Clear'
			},
			eventHandlers: {
				'cancel.daterangepicker': function (ev, picker) {
					myNonConformanceList.date = { startDate: null, endDate: null };
					myNonConformanceList.tableInstance.columns(0).search('').columns(21).search('').draw();
				},
				'apply.daterangepicker': function (ev, picker) {
					if (myNonConformanceList.date.startDate && myNonConformanceList.date.endDate) {
						var fromDate = $filter('date')(new Date(myNonConformanceList.date.startDate), 'dd-MM-yyyy');
						var tillDate = $filter('date')(new Date(myNonConformanceList.date.endDate), 'dd-MM-yyyy');
						myNonConformanceList.tableInstance.columns(0).search(fromDate).columns(21).search(tillDate).draw();
					}
				}
			}
		};

		myNonConformanceList.departmentSearchQuery = '';
		myNonConformanceList.responsiblePersonNameSearchQuery = '';
		myNonConformanceList.factorySearchQuery = '';
    	 myNonConformanceList.statusSearchQuery='';

		myNonConformanceList.responsiblePersonNameSearchTable = function () {
			var query = myNonConformanceList.responsiblePersonNameSearchQuery;
			myNonConformanceList.tableInstance.columns(16).search(query).draw();
		};
		myNonConformanceList.factorySearchTable = function () {
			var query = myNonConformanceList.factorySearchQuery;
			myNonConformanceList.tableInstance.columns(2).search(query).draw();
		};
		myNonConformanceList.statusSearchTable = function () {
			var query = myNonConformanceList.statusSearchQuery;
			myNonConformanceList.tableInstance.columns(18).search(query).draw();
		};
		myNonConformanceList.departmentSearchTable = function () {
			var query = myNonConformanceList.departmentSearchQuery;
			myNonConformanceList.tableInstance.columns(15).search(query).draw();
		};

		myNonConformanceList.dtOptions.withOption('fnRowCallback', function (nRow, data, dataIndex) {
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
			if (full.status === 'OPEN' || full.status === 'REJECTED') {
				return '<a href="javascript:void(0)" ng-click="myNonConformanceList.resolve(' + full.id + ')">' + full.status + '</a>';
			} else {
				return '<a href="javascript:void(0)" ng-click="myNonConformanceList.detail(' + full.id + ')">' + full.status + '</a>';
			}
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

		myNonConformanceList.resolve = function (id) {
			$scope.nonConformanceId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/non-conformance/tmpl/resolve-form.html',
				controller: 'ResolveFormCtrl',
				controllerAs: 'resolveForm',
				scope: $scope
			});
		}

		myNonConformanceList.detail = function (id) {
			$scope.nonConformanceId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/non-conformance/tmpl/detail.html',
				controller: 'NonConformanceDetailCtrl',
				controllerAs: 'nonConformanceDetail',
				scope: $scope
			});
		}
    	 
    	 myNonConformanceList.exportToExcel=function(){
 			$rootScope.errors =[];
 			UtilsService.downloadExcel(patchFilters('excel?download=myNonConformances'));
 		}
 		function patchFilters(url) {
 			var filterCount = 0;
 			if(myNonConformanceList.date) {
 				if(myNonConformanceList.date.startDate && myNonConformanceList.date.endDate) {
 					var fromDate = $filter('date')(new Date(myNonConformanceList.date.startDate), 'dd-MM-yyyy');
 					var tillDate = $filter('date')(new Date(myNonConformanceList.date.endDate), 'dd-MM-yyyy');
 					url += generateFilterString('createdOn', filterCount++, fromDate);
 					url += generateFilterString('closedOn', filterCount++, tillDate);
 				}
 			}
 			if(myNonConformanceList.departmentSearchQuery)
 				url += generateFilterString('department', filterCount++, myNonConformanceList.departmentSearchQuery);
 			if(myNonConformanceList.responsiblePersonNameSearchQuery)
 				url += generateFilterString('responsiblePersonName', filterCount++, myNonConformanceList.responsiblePersonNameSearchQuery);
			if(myNonConformanceList.factorySearchQuery)
				url += generateFilterString('answer.processAudit.factory', filterCount++, myNonConformanceList.factorySearchQuery);
 			if(myNonConformanceList.statusSearchQuery)
 				url += generateFilterString('status', filterCount++, myNonConformanceList.statusSearchQuery);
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
