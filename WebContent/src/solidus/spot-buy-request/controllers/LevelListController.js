angular.module('Solidus.SpotBuyRequest').controller('LevelSpotBuyRequestListCtrl',
	function ($rootScope, DatatableService, DTColumnBuilder, DTOptionsBuilder, CallRestApi, $compile, $scope, ngDialog, $filter, $routeParams) {

		var levelSpotBuyRequestList = this;
		levelSpotBuyRequestList.maxDate = new Date();

		levelSpotBuyRequestList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('S. No.'),
			DTColumnBuilder.newColumn("createdOn").withTitle('Requested Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("spotBuyNumber").withTitle('Spot Buy Number'),
			DTColumnBuilder.newColumn("part").withTitle('Part Number').renderWith(objectNumberHtml),
			DTColumnBuilder.newColumn("part.description").withTitle('Part Description'),
			DTColumnBuilder.newColumn("manufacture").withTitle('Manufacturer Name').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("manufacturingPart").withTitle('Manufacturing Part Number').renderWith(objectNumberHtml),
			DTColumnBuilder.newColumn("distributor").withTitle('Distributor').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("requestQuantity").withTitle('Qty'),
			DTColumnBuilder.newColumn("requestedBy").withTitle('Requester').renderWith(requesterHtml),
			DTColumnBuilder.newColumn("id").notSortable().renderWith(actionsHtml)
		]

		var url = '';
		if ($routeParams.level) {
			var level = $routeParams.level;
			url = 'spotbuyrequests/' + $routeParams.level;
			if (level === 'level1')
				levelSpotBuyRequestList.titlePrefix = 'Level 1';
			else if (level === 'level2')
				levelSpotBuyRequestList.titlePrefix = 'Level 2';
			else if (level === 'level3')
				levelSpotBuyRequestList.titlePrefix = 'Level 3';
			else if (level === 'level4')
				levelSpotBuyRequestList.titlePrefix = 'Level 4';
		}

		var order = [0, 'desc'];
		DatatableService.createOTable(this, url, levelSpotBuyRequestList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		levelSpotBuyRequestList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			levelSpotBuyRequestList.tableInstance = datatableObj;
		};

		levelSpotBuyRequestList.searchTable = function (index, query) {
			$rootScope.errors = [];
			levelSpotBuyRequestList.tableInstance.columns(index).search(query).draw();
		};
		levelSpotBuyRequestList.datePickerOptions = {
			singleDatePicker: false,
			locale: {
				format: 'DD-MM-YYYY',
				cancelLabel: 'Clear'
			},
			eventHandlers: {
				'cancel.daterangepicker': function (ev, picker) {
					levelSpotBuyRequestList.date = { startDate: null, endDate: null };
					levelSpotBuyRequestList.tableInstance.columns(1).search('').columns(0).search('').draw();
				},
				'apply.daterangepicker': function (ev, picker) {
					if (levelSpotBuyRequestList.date.startDate && levelSpotBuyRequestList.date.endDate) {
						$rootScope.errors = [];
						var fromDate = $filter('date')(new Date(levelSpotBuyRequestList.date.startDate), 'dd-MM-yyyy');
						var tillDate = $filter('date')(new Date(levelSpotBuyRequestList.date.endDate), 'dd-MM-yyyy');
						levelSpotBuyRequestList.tableInstance.columns(1).search(fromDate).columns(0).search(tillDate).draw();
					}
				}
			}
		};

		levelSpotBuyRequestList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		function dateHtml(data, type, full, meta) {
			if (data)
				return $filter('date')(data, 'dd-MM-yyyy');
			return '';
		}

		function objectNumberHtml(data, type, full, meta) {
			if (data)
				return data.number;
			return '';
		}
		function objectNameHtml(data, type, full, meta) {
			if (data)
				return data.name;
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
			return '<a href="javascript:void(0)" ng-click="levelSpotBuyRequestList.detail(' + data + ')">Detail</a>';
		}

		levelSpotBuyRequestList.detail = function (id) {
			$scope.spotBuyRequestId = id;
			$scope.spotBuyRequestMode = $routeParams.level;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy-request/tmpl/detail.html',
				controller: 'SpotBuyRequestDetailCtrl',
				controllerAs: 'spotBuyRequestDetail',
				scope: $scope
			});
		}

		if($rootScope.spotBuyRequestId && $rootScope.spotBuyRequestAction)
			levelSpotBuyRequestList.detail(parseInt($rootScope.spotBuyRequestId));

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			levelSpotBuyRequestList.tableInstance.draw();
		});

	});
