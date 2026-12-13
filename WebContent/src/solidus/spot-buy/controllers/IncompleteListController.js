angular.module('Solidus.SpotBuy').controller('IncompleteSpotBuyListCtrl',
	function ($rootScope, DatatableService, DTColumnBuilder, DTOptionsBuilder, CallRestApi, $compile, $scope, ngDialog, $filter, $location) {

		var incompleteSpotBuyList = this;
		incompleteSpotBuyList.maxDate = new Date();

		incompleteSpotBuyList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('S. No.'),
			DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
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
		DatatableService.createOTable(this, 'spotbuys/incomplete', incompleteSpotBuyList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		incompleteSpotBuyList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			incompleteSpotBuyList.tableInstance = datatableObj;
		};

		incompleteSpotBuyList.searchTable = function (index, query) {
			$rootScope.errors = [];
			incompleteSpotBuyList.tableInstance.columns(index).search(query).draw();
		};
		incompleteSpotBuyList.datePickerOptions = {
			singleDatePicker: false,
			locale: {
				format: 'DD-MM-YYYY',
				cancelLabel: 'Clear'
			},
			eventHandlers: {
				'cancel.daterangepicker': function (ev, picker) {
					incompleteSpotBuyList.date = { startDate: null, endDate: null };
					incompleteSpotBuyList.tableInstance.columns(1).search('').columns(0).search('').draw();
				},
				'apply.daterangepicker': function (ev, picker) {
					if (incompleteSpotBuyList.date.startDate && incompleteSpotBuyList.date.endDate) {
						$rootScope.errors = [];
						var fromDate = $filter('date')(new Date(incompleteSpotBuyList.date.startDate), 'dd-MM-yyyy');
						var tillDate = $filter('date')(new Date(incompleteSpotBuyList.date.endDate), 'dd-MM-yyyy');
						incompleteSpotBuyList.tableInstance.columns(1).search(fromDate).columns(0).search(tillDate).draw();
					}
				}
			}
		};


		incompleteSpotBuyList.dtOptions.withOption('fnRowCallback', function (nRow) {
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
			return '<a href="javascript:void(0)" ng-click="incompleteSpotBuyList.continueSpotBuy(' + data + ', \'' + full.status + '\')">Complete Now</a>';
		}

		incompleteSpotBuyList.continueSpotBuy = function (id, status) {
			if (id) {
				if (status === 'SAVED')
					goToDetailPage(id);
				else {
					$rootScope.errors = [];
					CallRestApi.getRest('spotbuys/' + id + '?getFor=continueSpotBuy', function (response) {
						if (response.data.status === 'SAVED')
							goToDetailPage(id);
						else {
							var url = "/spotbuys/" + response.data.checklistId + "/" + response.data.id;
							$location.path(url);
						}
					});
				}
			}
		}
		function goToDetailPage(id) {
			var url = "/spotbuydetails/" + id;
			$location.path(url);
		}

		incompleteSpotBuyList.report = function (id) {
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
			incompleteSpotBuyList.tableInstance.draw();
		});

	});
