angular.module('Solidus.SpotBuy').controller('CompletedSpotBuyListCtrl',
	function ($rootScope, DatatableService, DTColumnBuilder, DTOptionsBuilder, $compile, $scope, ngDialog, $filter) {

		var completedSpotBuyList = this;
		completedSpotBuyList.statuses = [{ value: '', label: 'Status' }, { value: 'PENDING', label: 'Pending' },
		{ value: 'APPROVED', label: 'Approved' }, { value: 'REJECTED', label: 'Rejected' }];
		completedSpotBuyList.maxDate = new Date();

		completedSpotBuyList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('S. No.'),
			DTColumnBuilder.newColumn("createdOn").withTitle(' Inspected Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.spotBuyNumber").withTitle('Spot Buy Number').renderWith(stringHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.part").withTitle('Part Number').renderWith(objectNumberHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.part.description").withTitle('Part Description').renderWith(stringHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.manufacture").withTitle('Manufacturer Name').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.manufacturingPart").withTitle('Manufacturing Part Number').renderWith(objectNumberHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.distributor").withTitle('Distributor').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.requestQuantity").withTitle('Request Qty').renderWith(stringHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.requestedBy").withTitle('Requester').renderWith(requesterHtml),
			DTColumnBuilder.newColumn("status").withTitle('Status').renderWith(statusHtml),
			DTColumnBuilder.newColumn("id").notSortable().renderWith(actionsHtml)
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'spotbuys', completedSpotBuyList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		completedSpotBuyList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			completedSpotBuyList.tableInstance = datatableObj;
		};

		completedSpotBuyList.statusSearchQuery = '';
		completedSpotBuyList.searchTable = function (index, query) {
			$rootScope.errors = [];
			completedSpotBuyList.tableInstance.columns(index).search(query).draw();
		};
		completedSpotBuyList.datePickerOptions = {
			singleDatePicker: false,
			locale: {
				format: 'DD-MM-YYYY',
				cancelLabel: 'Clear'
			},
			eventHandlers: {
				'cancel.daterangepicker': function (ev, picker) {
					completedSpotBuyList.date = { startDate: null, endDate: null };
					completedSpotBuyList.tableInstance.columns(1).search('').columns(0).search('').draw();
				},
				'apply.daterangepicker': function (ev, picker) {
					if (completedSpotBuyList.date.startDate && completedSpotBuyList.date.endDate) {
						$rootScope.errors = [];
						var fromDate = $filter('date')(new Date(completedSpotBuyList.date.startDate), 'dd-MM-yyyy');
						var tillDate = $filter('date')(new Date(completedSpotBuyList.date.endDate), 'dd-MM-yyyy');
						completedSpotBuyList.tableInstance.columns(1).search(fromDate).columns(0).search(tillDate).draw();
					}
				}
			}
		};

		completedSpotBuyList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		function stringHtml(data, type, full, meta) {
			if (data)
				return data;
			return '';
		}
		function dateHtml(data, type, full, meta) {
			if (data)
				return $filter('date')(data, 'dd-MM-yyyy');
			return '';
		}

		function objectNameHtml(data, type, full, meta) {
			if (data)
				return data.name;
			return '';
		}

		function statusHtml(data, type, full, meta) {
			if (data === 'SUBMITTED' || data === 'LEVEL1_APPROVED')
				return '<span class="item-status incomplete">Pending<span>';
			else if (data === 'APPROVED')
				return '<span class="item-status completed">Approved<span>';
			else if (data === 'REJECTED')
				return '<span class="item-status pending">Rejected<span>';
			return '';
		}

		function objectNumberHtml(data, type, full, meta) {
			if (data)
				return data.number;
			return '';
		}
		function requesterHtml(data, type, full, meta) {
			var user = '';
			if (data) {
				user += data.firstName + ' ';
				if (data.middleName)
					user += data.middleName + ' ';
				user += data.lastName;
			}
			return user;
		}
		function actionsHtml(data, type, full, meta) {
			return '<a href="javascript:void(0)" ng-click="completedSpotBuyList.report(' + data + ')">Report</a>';
		}

		completedSpotBuyList.report = function (id) {
			$scope.spotBuyId = id;
			$scope.spotBuyReportMode = 'Level1';
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/report.html',
				controller: 'SpotBuyReportCtrl',
				controllerAs: 'spotBuyReport',
				scope: $scope,
				width: '100%'
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			completedSpotBuyList.tableInstance.draw();
		});

	});
