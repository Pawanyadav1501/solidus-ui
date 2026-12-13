angular.module('Solidus.SpotBuy').controller('FinalSpotBuyListCtrl',
	function ($rootScope, DatatableService, DTColumnBuilder, DTOptionsBuilder, $compile, $scope, ngDialog, $filter, UtilsService) {

		var finalSpotBuyList = this;
		finalSpotBuyList.maxDate = new Date();

		finalSpotBuyList.dtColumns = [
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
			DTColumnBuilder.newColumn("result").withTitle('Result').renderWith(resultHtml),
			DTColumnBuilder.newColumn("id").notSortable().renderWith(actionsHtml)
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'spotbuys/final', finalSpotBuyList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		finalSpotBuyList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			finalSpotBuyList.tableInstance = datatableObj;
		};

		finalSpotBuyList.searchTable = function (index, query) {
			$rootScope.errors = [];
			finalSpotBuyList.tableInstance.columns(index).search(query).draw();
		};
		finalSpotBuyList.datePickerOptions = {
			singleDatePicker: false,
			locale: {
				format: 'DD-MM-YYYY',
				cancelLabel: 'Clear'
			},
			eventHandlers: {
				'cancel.daterangepicker': function (ev, picker) {
					finalSpotBuyList.date = { startDate: null, endDate: null };
					finalSpotBuyList.tableInstance.columns(1).search('').columns(0).search('').draw();
				},
				'apply.daterangepicker': function (ev, picker) {
					if (finalSpotBuyList.date.startDate && finalSpotBuyList.date.endDate) {
						$rootScope.errors = [];
						var fromDate = $filter('date')(new Date(finalSpotBuyList.date.startDate), 'dd-MM-yyyy');
						var tillDate = $filter('date')(new Date(finalSpotBuyList.date.endDate), 'dd-MM-yyyy');
						finalSpotBuyList.tableInstance.columns(1).search(fromDate).columns(0).search(tillDate).draw();
					}
				}
			}
		};


		finalSpotBuyList.dtOptions.withOption('fnRowCallback', function (nRow) {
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
			return '<a href="javascript:void(0)" ng-click="finalSpotBuyList.report(' + data + ')">Report</a>';
		}
		function resultHtml(data, type, full, meta) {
			var result = '';
			if (data === 'PASSED')
				result = 'Accepted';
			else if (data === 'DEFECTED')
				result = 'Rejected';
			return result;
		}

		finalSpotBuyList.report = function (id) {
			$scope.spotBuyId = id;
			$scope.spotBuyReportMode = 'Final';
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/report.html',
				controller: 'SpotBuyReportCtrl',
				controllerAs: 'spotBuyReport',
				scope: $scope,
				width: '100%'
			});
		}
		
     	finalSpotBuyList.exportToExcel=function(){
			$rootScope.errors =[];
			UtilsService.downloadExcel(patchFilters('excel?download=finalSpotBuys&type=SPOT_BUY'));
		}
		function patchFilters(url) {
			var filterCount = 0;
			if(finalSpotBuyList.date) {
				if(finalSpotBuyList.date.startDate && finalSpotBuyList.date.endDate) {
					var fromDate = $filter('date')(new Date(finalSpotBuyList.date.startDate), 'dd-MM-yyyy');
					var tillDate = $filter('date')(new Date(finalSpotBuyList.date.endDate), 'dd-MM-yyyy');
					url += generateFilterString('createdOn', filterCount++, fromDate);
					url += generateFilterString('id', filterCount++, tillDate);
				}
			}
			if(finalSpotBuyList.spotBuyNumberSearchQuery)
				url += generateFilterString('spotBuyRequest.spotBuyNumber', filterCount++, finalSpotBuyList.spotBuyNumberSearchQuery);
			if(finalSpotBuyList.partNumberSearchQuery)
				url += generateFilterString('spotBuyRequest.part', filterCount++, finalSpotBuyList.partNumberSearchQuery);
			if(finalSpotBuyList.partDescriptionSearchQuery)
				url += generateFilterString('spotBuyRequest.part.description', filterCount++, finalSpotBuyList.partDescriptionSearchQuery);
			if(finalSpotBuyList.manufactureNameSearchQuery)
				url += generateFilterString('spotBuyRequest.manufacture', filterCount++, finalSpotBuyList.manufactureNameSearchQuery);
			if(finalSpotBuyList.manufacturingPartSearchQuery)
				url += generateFilterString('spotBuyRequest.manufacturingPart', filterCount++, finalSpotBuyList.manufacturingPartSearchQuery);
			if(finalSpotBuyList.distributorSearchQuery)
				url += generateFilterString('spotBuyRequest.distributor', filterCount++, finalSpotBuyList.distributorSearchQuery);
			if(finalSpotBuyList.requesterSearchQuery)
				url += generateFilterString('spotBuyRequest.requestedBy', filterCount++, finalSpotBuyList.requesterSearchQuery);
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
