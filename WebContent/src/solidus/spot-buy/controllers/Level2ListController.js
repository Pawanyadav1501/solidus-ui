angular.module('Solidus.SpotBuy').controller('Level2SpotBuyListCtrl',
	function ($rootScope, DatatableService, DTColumnBuilder, DTOptionsBuilder, $compile, $scope, ngDialog, $filter) {

		var level2SpotBuyList = this;
		level2SpotBuyList.maxDate = new Date();

		level2SpotBuyList.dtColumns = [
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
			DTColumnBuilder.newColumn("id").notSortable().renderWith(actionsHtml)
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'spotbuys/level2', level2SpotBuyList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		level2SpotBuyList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			level2SpotBuyList.tableInstance = datatableObj;
		};

		level2SpotBuyList.searchTable = function (index, query) {
			$rootScope.errors = [];
			level2SpotBuyList.tableInstance.columns(index).search(query).draw();
		};
		level2SpotBuyList.datePickerOptions = {
			singleDatePicker: false,
			locale: {
				format: 'DD-MM-YYYY',
				cancelLabel: 'Clear'
			},
			eventHandlers: {
				'cancel.daterangepicker': function (ev, picker) {
					level2SpotBuyList.date = { startDate: null, endDate: null };
					level2SpotBuyList.tableInstance.columns(1).search('').columns(0).search('').draw();
				},
				'apply.daterangepicker': function (ev, picker) {
					if (level2SpotBuyList.date.startDate && level2SpotBuyList.date.endDate) {
						$rootScope.errors = [];
						var fromDate = $filter('date')(new Date(level2SpotBuyList.date.startDate), 'dd-MM-yyyy');
						var tillDate = $filter('date')(new Date(level2SpotBuyList.date.endDate), 'dd-MM-yyyy');
						level2SpotBuyList.tableInstance.columns(1).search(fromDate).columns(0).search(tillDate).draw();
					}
				}
			}
		};


		level2SpotBuyList.dtOptions.withOption('fnRowCallback', function (nRow) {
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
			return '<a href="javascript:void(0)" ng-click="level2SpotBuyList.report(' + data + ')">Report</a>';
		}

		level2SpotBuyList.report = function (id) {
			$scope.spotBuyId = id;
			$scope.spotBuyReportMode = 'Level2';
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
			level2SpotBuyList.report(parseInt($rootScope.spotBuyId));

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			level2SpotBuyList.tableInstance.draw();
		});

	});
