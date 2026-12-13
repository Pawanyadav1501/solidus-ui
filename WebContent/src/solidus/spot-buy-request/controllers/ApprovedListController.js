angular.module('Solidus.SpotBuyRequest').controller('ApprovedSpotBuyRequestListCtrl',
	function ($rootScope, DatatableService, DTColumnBuilder, DTOptionsBuilder, CallRestApi, $compile, $scope, ngDialog, $filter, $routeParams) {

		var approvedSpotBuyRequestList = this;
		approvedSpotBuyRequestList.maxDate = new Date();

		approvedSpotBuyRequestList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('S. No.'),
			DTColumnBuilder.newColumn("createdOn").withTitle(' Requested Date').renderWith(dateHtml),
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

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'spotbuyrequests/approved', approvedSpotBuyRequestList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		approvedSpotBuyRequestList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			approvedSpotBuyRequestList.tableInstance = datatableObj;
		};

		approvedSpotBuyRequestList.searchTable = function (index, query) {
			$rootScope.errors = [];
			approvedSpotBuyRequestList.tableInstance.columns(index).search(query).draw();
		};
		approvedSpotBuyRequestList.datePickerOptions = {
			singleDatePicker: false,
			locale: {
				format: 'DD-MM-YYYY',
				cancelLabel: 'Clear'
			},
			eventHandlers: {
				'cancel.daterangepicker': function (ev, picker) {
					approvedSpotBuyRequestList.date = { startDate: null, endDate: null };
					approvedSpotBuyRequestList.tableInstance.columns(1).search('').columns(0).search('').draw();
				},
				'apply.daterangepicker': function (ev, picker) {
					if (approvedSpotBuyRequestList.date.startDate && approvedSpotBuyRequestList.date.endDate) {
						$rootScope.errors = [];
						var fromDate = $filter('date')(new Date(approvedSpotBuyRequestList.date.startDate), 'dd-MM-yyyy');
						var tillDate = $filter('date')(new Date(approvedSpotBuyRequestList.date.endDate), 'dd-MM-yyyy');
						approvedSpotBuyRequestList.tableInstance.columns(1).search(fromDate).columns(0).search(tillDate).draw();
					}
				}
			}
		};

		approvedSpotBuyRequestList.dtOptions.withOption('fnRowCallback', function (nRow) {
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
			if (full.spotBuy)
				return '<a href="javascript:void(0)" ng-click="approvedSpotBuyRequestList.detail(' + data + ')">View</a>';
			else
				return '<a href="javascript:void(0)" ng-click="approvedSpotBuyRequestList.detail(' + data + ')">View/Inspect</a>';
		}

		approvedSpotBuyRequestList.detail = function (id) {
			$scope.spotBuyRequestId = id;
			$scope.spotBuyRequestMode = null;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy-request/tmpl/detail.html',
				controller: 'SpotBuyRequestDetailCtrl',
				controllerAs: 'spotBuyRequestDetail',
				scope: $scope
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			approvedSpotBuyRequestList.tableInstance.draw();
		});

	});
