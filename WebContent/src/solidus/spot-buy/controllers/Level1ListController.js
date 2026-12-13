angular.module('Solidus.SpotBuy').controller('Level1SpotBuyListCtrl',
	function ($rootScope, DatatableService, DTColumnBuilder, DTOptionsBuilder, $compile, $scope, ngDialog, $filter) {

		var level1SpotBuyList = this;
		level1SpotBuyList.maxDate = new Date();

		level1SpotBuyList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('S. No.'),
			DTColumnBuilder.newColumn("createdOn").withTitle('Inspected Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.spotBuyNumber").withTitle('Spot Buy Number').renderWith(stringHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.part").withTitle('Part Number').renderWith(objectNumberHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.part.description").withTitle('Part Description').renderWith(stringHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.manufacture").withTitle('Manufacturer Name').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.manufacturingPart").withTitle('Manufacturing Part Number').renderWith(objectNumberHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.distributor").withTitle('Distributor').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.requestQuantity").withTitle('Request Qty').renderWith(stringHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.requestedBy").withTitle('Requester').renderWith(requesterHtml),
			//DTColumnBuilder.newColumn("status").withTitle('Status').renderWith(statusHtml),
			DTColumnBuilder.newColumn("id").notSortable().renderWith(actionsHtml)
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'spotbuys/level1', level1SpotBuyList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		level1SpotBuyList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			level1SpotBuyList.tableInstance = datatableObj;
		};

		level1SpotBuyList.searchTable = function (index, query) {
			$rootScope.errors = [];
			level1SpotBuyList.tableInstance.columns(index).search(query).draw();
		};
		level1SpotBuyList.datePickerOptions = {
			singleDatePicker: false,
			locale: {
				format: 'DD-MM-YYYY',
				cancelLabel: 'Clear'
			},
			eventHandlers: {
				'cancel.daterangepicker': function (ev, picker) {
					level1SpotBuyList.date = { startDate: null, endDate: null };
					level1SpotBuyList.tableInstance.columns(1).search('').columns(0).search('').draw();
				},
				'apply.daterangepicker': function (ev, picker) {
					if (level1SpotBuyList.date.startDate && level1SpotBuyList.date.endDate) {
						$rootScope.errors = [];
						var fromDate = $filter('date')(new Date(level1SpotBuyList.date.startDate), 'dd-MM-yyyy');
						var tillDate = $filter('date')(new Date(level1SpotBuyList.date.endDate), 'dd-MM-yyyy');
						level1SpotBuyList.tableInstance.columns(1).search(fromDate).columns(0).search(tillDate).draw();
					}
				}
			}
		};


		level1SpotBuyList.dtOptions.withOption('fnRowCallback', function (nRow) {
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
			if (data === 'SUBMITTED')
				return '<span class="item-status incomplete">Submitted<span>';
			else if (data === 'RE_SUBMITTED')
				return '<span class="item-status pending">Resubmitted<span>';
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
			return '<a href="javascript:void(0)" ng-click="level1SpotBuyList.report(' + data + ')">Report</a>';
		}

		level1SpotBuyList.report = function (id) {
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

		if($rootScope.spotBuyId && $rootScope.spotBuyAction)
			level1SpotBuyList.report(parseInt($rootScope.spotBuyId));

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			level1SpotBuyList.tableInstance.draw();
		});

	});
