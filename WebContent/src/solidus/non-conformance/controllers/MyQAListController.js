angular.module('Solidus.NonConformance').controller('MyQANonConformanceListCtrl',
        function ($rootScope,DatatableService,DTColumnBuilder,DTOptionsBuilder,CallRestApi,$filter,ngDialog ,$compile,$scope,$compile, UtilsService ) {

		var myQANonConformanceList = this;
		myQANonConformanceList.maxDate = new Date();
		myQANonConformanceList.date = null;

		CallRestApi.getRest('factories?start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function(response) {
			myQANonConformanceList.factories = [{id: '', name: 'Select Factory'}];
			angular.forEach(response.data.data, function(factory, index) {
				myQANonConformanceList.factories.push({id: factory.id, name: factory.name});
			});
		});
	    	 
		myQANonConformanceList.dtColumns = [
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
			DTColumnBuilder.newColumn("status").withTitle('Status').renderWith(actionsHtml),
			DTColumnBuilder.newColumn("containingAction").withTitle('Containment Action'),
			DTColumnBuilder.newColumn("rootCause").withTitle('Root Cause'),
			DTColumnBuilder.newColumn("correctiveAction").withTitle('Corrective Action'),
			DTColumnBuilder.newColumn("preventiveAction").withTitle('Preventive Action'),
			DTColumnBuilder.newColumn("department").withTitle('Resp Dept').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("responsiblePersonName").withTitle('Resp Person'),
			DTColumnBuilder.newColumn("targetDate").withTitle('Target Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("raisedBy").withTitle('Raised By').renderWith(raisedByHtml),
			DTColumnBuilder.newColumn("type").withTitle('NC Type'),
			DTColumnBuilder.newColumn("closedOn").withTitle('Closure Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("closedBy").withTitle('Closed By').renderWith(raisedByHtml),
			DTColumnBuilder.newColumn("createdOn").withTitle('Cycle Time').renderWith(cycleTimeHtml),
			DTColumnBuilder.newColumn("week").withTitle('Week').renderWith(weekHtml)
		]

		var order = [1, 'desc'];
		DatatableService.createOTable(this, 'nonconformances?get=myQANonConformances', myQANonConformanceList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		myQANonConformanceList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			myQANonConformanceList.tableInstance = datatableObj;
		};

		myQANonConformanceList.datePickerOptions = {
			singleDatePicker: false,
			locale: {
				format: 'DD-MM-YYYY',
				cancelLabel: 'Clear'
			},
			eventHandlers: {
				'cancel.daterangepicker': function (ev, picker) {
					myQANonConformanceList.date = {
						startDate: null,
						endDate: null
					};
					myQANonConformanceList.tableInstance.columns(0).search('').columns(21).search('').draw();
				},
				'apply.daterangepicker': function (ev, picker) {
					if (myQANonConformanceList.date.startDate && myQANonConformanceList.date.endDate) {
						var fromDate = $filter('date')(new Date(myQANonConformanceList.date.startDate), 'dd-MM-yyyy');
						var tillDate = $filter('date')(new Date(myQANonConformanceList.date.endDate), 'dd-MM-yyyy');
						myQANonConformanceList.tableInstance.columns(0).search(fromDate).columns(21).search(tillDate).draw();
					}
				}
			}
		};

		myQANonConformanceList.departmentSearchQuery = '';
		myQANonConformanceList.responsiblePersonNameSearchQuery = '';
		myQANonConformanceList.factorySearchQuery = '';
    	 myQANonConformanceList.statusSearchQuery='';

		myQANonConformanceList.responsiblePersonNameSearchTable = function () {
			var query = myQANonConformanceList.responsiblePersonNameSearchQuery;
			myQANonConformanceList.tableInstance.columns(17).search(query).draw();
		};
		myQANonConformanceList.factorySearchTable = function () {
			var query = myQANonConformanceList.factorySearchQuery;
			myQANonConformanceList.tableInstance.columns(2).search(query).draw();
		};
		myQANonConformanceList.statusSearchTable = function () {
			var query = myQANonConformanceList.statusSearchQuery;
			myQANonConformanceList.tableInstance.columns(11).search(query).draw();
		};
		myQANonConformanceList.departmentSearchTable = function () {
			var query = myQANonConformanceList.departmentSearchQuery;
			myQANonConformanceList.tableInstance.columns(16).search(query).draw();
		};

		myQANonConformanceList.dtOptions.withOption(
			'fnRowCallback', function (nRow, data, dataIndex) {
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
			if (full.status === 'INPROGRESS') {
				return '<a href="javascript:void(0)" ng-click="myQANonConformanceList.close(' + full.id + ')">' + full.status + '</a>';
			} else {
				return '<a href="javascript:void(0)" ng-click="myQANonConformanceList.detail(' + full.id + ')">' + full.status + '</a>';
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
				return $filter('date')
					(new Date(data), "dd-MM-yyyy");
			}
			return '';
		}

		myQANonConformanceList.close = function (id) {
			$scope.nonConformanceId = id;
			$rootScope.errors = [];
			ngDialog
				.open({
					templateUrl: 'src/solidus/non-conformance/tmpl/close-form.html',
					controller: 'CloseFormCtrl',
					controllerAs: 'closeForm',
					scope: $scope
				});
		}

		myQANonConformanceList.detail = function (id) {
			$scope.nonConformanceId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/non-conformance/tmpl/detail.html',
				controller: 'NonConformanceDetailCtrl',
				controllerAs: 'nonConformanceDetail',
				scope: $scope
			});
		}

    	 myQANonConformanceList.exportToExcel=function(){
			$rootScope.errors =[];
			UtilsService.downloadExcel(patchFilters('excel?download=myQANonConformances'));
		}
		function patchFilters(url) {
			var filterCount = 0;
			if(myQANonConformanceList.date) {
				if(myQANonConformanceList.date.startDate && myQANonConformanceList.date.endDate) {
					var fromDate = $filter('date')(new Date(myQANonConformanceList.date.startDate), 'dd-MM-yyyy');
					var tillDate = $filter('date')(new Date(myQANonConformanceList.date.endDate), 'dd-MM-yyyy');
					url += generateFilterString('createdOn', filterCount++, fromDate);
					url += generateFilterString('closedOn', filterCount++, tillDate);
				}
			}
			if(myQANonConformanceList.departmentSearchQuery)
				url += generateFilterString('department', filterCount++, myQANonConformanceList.departmentSearchQuery);
			if(myQANonConformanceList.responsiblePersonNameSearchQuery)
				url += generateFilterString('responsiblePersonName', filterCount++, myQANonConformanceList.responsiblePersonNameSearchQuery);
			if(myQANonConformanceList.factorySearchQuery)
				url += generateFilterString('answer.processAudit.factory', filterCount++, myQANonConformanceList.factorySearchQuery);
			if(myQANonConformanceList.statusSearchQuery)
				url += generateFilterString('status', filterCount++, myQANonConformanceList.statusSearchQuery);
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
