angular.module('Solidus.FaultIntimation').controller('FaultIntimationListCtrl',
	function($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, $compile, $filter, ngDialog, UtilsService, USER_ROLE, CallRestApi, $location) {

		var faultIntimationList = this;
		faultIntimationList.maxDate = new Date();
		faultIntimationList.date = null;

		faultIntimationList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("referenceNumber").withTitle('FIN Number'),
			DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("faultProcessType").withTitle('FIN Process Type'),
			DTColumnBuilder.newColumn("spotBuy.spotBuyRequest.item").withTitle('Item Number').renderWith(itemNumberHtml),
			DTColumnBuilder.newColumn("responsiblePerson").withTitle('Responsible Person').renderWith(raisedByHtml),
			DTColumnBuilder.newColumn("distributor").withTitle('Supplier').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("spotBuy.spotBuyRequest.commodity").withTitle('Commodity').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("spotBuy.spotBuyRequest.productRating").withTitle('Product Rating').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("spotBuy.spotBuyRequest.partCategory").withTitle('Product Family').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("severity").withTitle('Severity'),
			DTColumnBuilder.newColumn("faultType").withTitle('Fault Type'),
			DTColumnBuilder.newColumn("status").withTitle('Status').renderWith(actionsHtml),
			DTColumnBuilder.newColumn("type").withTitle('Type'),
			DTColumnBuilder.newColumn("spotBuy.invoiceNumber").withTitle('Invoice Number'),
			DTColumnBuilder.newColumn("closedOn").withTitle('Closure Date').renderWith(dateHtml)
		]

		var isAssignedFINs = $location.path().toLowerCase().includes('assignedfaultintimations');
		var isAllFINs = $location.path().toLowerCase().includes('allfaultintimations');
		var url = '';
		if (isAllFINs) {
			url = 'faultintimations';
		} else if (UtilsService.containsUserRole(USER_ROLE.supervisor) || UtilsService.containsUserRole(USER_ROLE.supplierSupervisor)
			|| isAssignedFINs) {
			url = 'faultintimations?getAllAssigned';
		} else if (UtilsService.containsUserRole(USER_ROLE.supportgroup)) {
			url = 'faultintimations?getAllByAssignedIQC';
		} else if (UtilsService.containsUserRole(USER_ROLE.inspector) || UtilsService.containsUserRole(USER_ROLE.supplierInspector)) {
			url = 'faultintimations?getAllMyFins';
		} else {
			url = 'faultintimations';
		}

		var order = [0, 'desc'];
		DatatableService.createOTable(this, url, faultIntimationList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		faultIntimationList.dtInstanceCallback = function(dtInstance) {
			var datatableObj = dtInstance.DataTable;
			faultIntimationList.tableInstance = datatableObj;
		};

		faultIntimationList.datePickerOptions = {
			singleDatePicker: false,
			locale: {
				format: 'DD-MM-YYYY',
				cancelLabel: 'Clear'
			},
			eventHandlers: {
				'cancel.daterangepicker': function(ev, picker) {
					faultIntimationList.date = { startDate: null, endDate: null };
					faultIntimationList.tableInstance.columns(2).search('').columns(15).search('').draw();
				},
				'apply.daterangepicker': function(ev, picker) {
					if (faultIntimationList.date.startDate && faultIntimationList.date.endDate) {
						var fromDate = $filter('date')(new Date(faultIntimationList.date.startDate), 'dd-MM-yyyy');
						var tillDate = $filter('date')(new Date(faultIntimationList.date.endDate), 'dd-MM-yyyy');
						faultIntimationList.tableInstance.columns(2).search(fromDate).columns(15).search(tillDate).draw();
					}
				}
			}
		};

		faultIntimationList.statusSearchQuery = '';
		faultIntimationList.searchTable = function(index, query) {
			$rootScope.errors = [];
			faultIntimationList.tableInstance.columns(index).search(query).draw();
		};

		faultIntimationList.dtOptions.withOption('fnRowCallback', function(nRow, data, dataIndex) {
			if (data.status === 'OPEN') {
				$('td', nRow).css('background-color', '#ff1717');
				$('td', nRow).css('color', '#FFF');
				$('td a', nRow).css('color', '#CCC');
			} else if (data.status === 'INPROGRESS' || data.status === 'DECISION_REQUIRED') {
				$('td', nRow).css('background-color', '#fff817c7l');
			} else if (data.status === 'ACTION_REQUIRED') {
				$('td', nRow).css('background-color', '#0000FF');
				$('td', nRow).css('color', '#FFF');
			} else if (data.status === 'CLOSED') {
				$('td', nRow).css('background-color', '#3dcd58');
				$('td', nRow).css('color', '#FFF');
				$('td a', nRow).css('color', '#CCC');
			}
			$compile(nRow)($scope);
		});

		function raisedByHtml(data, type, full, meta) {
			if (data)
				return data.firstName + ' ' + data.lastName;
			return '';
		}

		function objectNameHtml(data, type, full, meta) {
			if (data)
				return data.name;
			return '';
		}

		function itemNumberHtml(data, type, full, meta) {
			if (data)
				return data.number;
			return '';
		}

		function dateHtml(data, type, full, meta) {
			if (data)
				return $filter('date')(new Date(data), "dd-MM-yyyy");
			return '';
		}

		faultIntimationList.exportToExcel = function() {
			$rootScope.errors = [];
			UtilsService.downloadExcel(patchFilters('excel?download=faultIntimationReport'));
		}

		function patchFilters(url) {
			var filterCount = 0;
			if (faultIntimationList.date) {
				if (faultIntimationList.date.startDate && faultIntimationList.date.endDate) {
					var fromDate = $filter('date')(new Date(faultIntimationList.date.startDate), 'dd-MM-yyyy');
					var tillDate = $filter('date')(new Date(faultIntimationList.date.endDate), 'dd-MM-yyyy');
					url += generateFilterString('createdOn', filterCount++, fromDate);
					url += generateFilterString('closedOn', filterCount++, tillDate);
				}
			}
			if (faultIntimationList.referenceNumberSearchQuery)
				url += generateFilterString('referenceNumber', filterCount++, faultIntimationList.referenceNumberSearchQuery);
			if (faultIntimationList.itemNumberSearchQuery)
				url += generateFilterString('spotBuy.spotBuyRequest.item', filterCount++, faultIntimationList.itemNumberSearchQuery);
			if (faultIntimationList.typeSearchQuery)
				url += generateFilterString('type', filterCount++, faultIntimationList.typeSearchQuery);
			if (faultIntimationList.responsiblePersonSearchQuery)
				url += generateFilterString('responsiblePerson', filterCount++, faultIntimationList.responsiblePersonSearchQuery);
			if (faultIntimationList.distributorSearchQuery)
				url += generateFilterString('distributor', filterCount++, faultIntimationList.distributorSearchQuery);
			if (faultIntimationList.statusSearchQuery)
				url += generateFilterString('status', filterCount++, faultIntimationList.statusSearchQuery);
			return url;
		}
		function generateFilterString(field, index, value) {
			var generatedString = '';
			generatedString += '&columns[' + index + '][data]=' + field;
			generatedString += '&columns[' + index + '][searchable]=true';
			generatedString += '&columns[' + index + '][search][value]=' + value;
			return generatedString;
		}

		function actionsHtml(data, type, full, meta) {
			var value = full.status === 'OPEN' ? 'Open' : full.status === 'ACTION_REQUIRED' ? 'Action Required' : full.status === 'DECISION_REQUIRED' ? 'Decision Required' : full.status === 'INPROGRESS' ? 'Inprogress' : full.status === 'REJECTED' ? 'Rejected' : 'Closed';
			if ((UtilsService.containsUserRole(USER_ROLE.supervisor) || UtilsService.containsUserRole(USER_ROLE.supportgroup) || UtilsService.containsUserRole(USER_ROLE.supplierSupervisor)) && (full.status === 'OPEN' || full.status === 'INPROGRESS'))
				return '<a href="javascript:void(0)" ng-click="faultIntimationList.close(' + full.id + ')">' + value + '</a>';
			else if ((UtilsService.getCurrentUserRole() === USER_ROLE.supportgroup || UtilsService.containsUserRole(USER_ROLE.supplierSupervisor)) && (full.status === 'ACTION_REQUIRED' || full.status === 'REJECTED'))
				return '<a href="javascript:void(0)" ng-click="faultIntimationList.resolve(' + full.id + ')">' + value + '</a>';
			else if (UtilsService.containsUserRole(USER_ROLE.supervisor) && full.status === 'DECISION_REQUIRED') {
				return '<a href="javascript:void(0)" ng-click="faultIntimationList.decision(' + full.id + ')">' + value + '</a>';
			} else
				return '<a href="javascript:void(0)" ng-click="faultIntimationList.detail(' + full.id + ')">' + value + '</a>';
		}

		faultIntimationList.close = function(id) {
			$scope.faultIntimationId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/fault-intimation/tmpl/close-form.html',
				controller: 'FaultIntimationCloseFormCtrl',
				controllerAs: 'faultIntimationCloseForm',
				scope: $scope
			});
		}

		faultIntimationList.resolve = function(id) {
			$scope.faultIntimationId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/fault-intimation/tmpl/resolve-form.html',
				controller: 'FaultIntimationResolveFormCtrl',
				controllerAs: 'faultIntimationResolveForm',
				scope: $scope
			});
		}

		faultIntimationList.decision = function(id) {
			$scope.faultIntimationId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/fault-intimation/tmpl/decision-form.html',
				controller: 'FaultIntimationDecisionFormCtrl',
				controllerAs: 'faultIntimationDecisionForm',
				scope: $scope
			});
		}

		faultIntimationList.detail = function(id) {
			$scope.faultIntimationId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/fault-intimation/tmpl/detail.html',
				controller: 'FaultIntimationDetailCtrl',
				controllerAs: 'faultIntimationDetail',
				scope: $scope
			});
		}

		if ($rootScope.faultIntimationId && $rootScope.faultIntimationAction) {
			CallRestApi.getRest('faultintimations/' + $rootScope.faultIntimationId, function(response) {
				if (UtilsService.containsUserRole(USER_ROLE.supervisor) && (response.data.status === 'OPEN' || response.data.status === 'INPROGRESS'))
					faultIntimationList.close(parseInt($rootScope.faultIntimationId));
				else
					faultIntimationList.detail(parseInt($rootScope.faultIntimationId));
			}, 'faultIntimationCloseForm');
		}

	});
