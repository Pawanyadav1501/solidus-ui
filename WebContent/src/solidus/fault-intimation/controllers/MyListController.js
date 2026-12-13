angular.module('Solidus.FaultIntimation').controller('FaultIntimationMyListCtrl',
	function($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, $compile, $filter, ngDialog, UtilsService, USER_ROLE, CallRestApi) {

		var faultIntimationMyList = this;
		faultIntimationMyList.maxDate = new Date();
		faultIntimationMyList.date = null;

		faultIntimationMyList.dtColumns = [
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
			DTColumnBuilder.newColumn("defectNote").withTitle('Description').renderWith(descriptionHtml),
			DTColumnBuilder.newColumn("status").withTitle('Status').renderWith(actionsHtml),
			DTColumnBuilder.newColumn("type").withTitle('Type'),
			DTColumnBuilder.newColumn("spotBuy.invoiceNumber").withTitle('Invoice Number'),
			DTColumnBuilder.newColumn("closedOn").withTitle('Closure Date').renderWith(dateHtml)
		]



		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'faultintimations?getAllMyFins', faultIntimationMyList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		faultIntimationMyList.dtInstanceCallback = function(dtInstance) {
			var datatableObj = dtInstance.DataTable;
			faultIntimationMyList.tableInstance = datatableObj;
		};

		faultIntimationMyList.datePickerOptions = {
			singleDatePicker: false,
			locale: {
				format: 'DD-MM-YYYY',
				cancelLabel: 'Clear'
			},
			eventHandlers: {
				'cancel.daterangepicker': function(ev, picker) {
					faultIntimationMyList.date = { startDate: null, endDate: null };
					faultIntimationMyList.tableInstance.columns(2).search('').columns(16).search('').draw();
				},
				'apply.daterangepicker': function(ev, picker) {
					if (faultIntimationMyList.date.startDate && faultIntimationMyList.date.endDate) {
						var fromDate = $filter('date')(new Date(faultIntimationMyList.date.startDate), 'dd-MM-yyyy');
						var tillDate = $filter('date')(new Date(faultIntimationMyList.date.endDate), 'dd-MM-yyyy');
						faultIntimationMyList.tableInstance.columns(2).search(fromDate).columns(16).search(tillDate).draw();
					}
				}
			}
		};

		faultIntimationMyList.statusSearchQuery = '';
		faultIntimationMyList.searchTable = function(index, query) {
			$rootScope.errors = [];
			faultIntimationMyList.tableInstance.columns(index).search(query).draw();
		};

		faultIntimationMyList.dtOptions.withOption('fnRowCallback', function(nRow, data, dataIndex) {
			if (data.status === 'OPEN') {
				$('td', nRow).css('background-color', '#ff1717');
				$('td', nRow).css('color', '#FFF');
				$('td a', nRow).css('color', '#CCC');
			} else if (data.status === 'INPROGRESS' || data.status === 'DECISION_REQUIRED') {
				$('td', nRow).css('background-color', '#fff817c7l');
			} else if (data.status === 'ACTION_REQUIRED') {
				$('td', nRow).css('background-color', '##0000FF');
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

		faultIntimationMyList.exportToExcel = function() {
			$rootScope.errors = [];
			UtilsService.downloadExcel(patchFilters('excel?download=myFaultIntimationReport'));
		}

		function patchFilters(url) {
			var filterCount = 0;
			if (faultIntimationMyList.date) {
				if (faultIntimationMyList.date.startDate && faultIntimationMyList.date.endDate) {
					var fromDate = $filter('date')(new Date(faultIntimationMyList.date.startDate), 'dd-MM-yyyy');
					var tillDate = $filter('date')(new Date(faultIntimationMyList.date.endDate), 'dd-MM-yyyy');
					url += generateFilterString('createdOn', filterCount++, fromDate);
					url += generateFilterString('closedOn', filterCount++, tillDate);
				}
			}
			if (faultIntimationMyList.referenceNumberSearchQuery)
				url += generateFilterString('referenceNumber', filterCount++, faultIntimationMyList.referenceNumberSearchQuery);
			if (faultIntimationMyList.itemNumberSearchQuery)
				url += generateFilterString('spotBuy.spotBuyRequest.item', filterCount++, faultIntimationMyList.itemNumberSearchQuery);
			if (faultIntimationMyList.typeSearchQuery)
				url += generateFilterString('type', filterCount++, faultIntimationMyList.typeSearchQuery);
			if (faultIntimationMyList.responsiblePersonSearchQuery)
				url += generateFilterString('responsiblePerson', filterCount++, faultIntimationMyList.responsiblePersonSearchQuery);
			if (faultIntimationMyList.distributorSearchQuery)
				url += generateFilterString('distributor', filterCount++, faultIntimationMyList.distributorSearchQuery);
			if (faultIntimationMyList.statusSearchQuery)
				url += generateFilterString('status', filterCount++, faultIntimationMyList.statusSearchQuery);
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
				return '<a href="javascript:void(0)" ng-click="faultIntimationMyList.close(' + full.id + ')">' + value + '</a>';
			else if (UtilsService.getCurrentUserRole() === USER_ROLE.supportgroup && (full.status === 'ACTION_REQUIRED' || full.status === 'REJECTED'))
				return '<a href="javascript:void(0)" ng-click="faultIntimationMyList.resolve(' + full.id + ')">' + value + '</a>';
			else if (UtilsService.containsUserRole(USER_ROLE.supervisor) && full.status === 'DECISION_REQUIRED') {
				return '<a href="javascript:void(0)" ng-click="faultIntimationMyList.decision(' + full.id + ')">' + value + '</a>';
			} else
				return '<a href="javascript:void(0)" ng-click="faultIntimationMyList.detail(' + full.id + ')">' + value + '</a>';
		}

		function descriptionHtml(data, type, full, meta) {
			if (data) {
				return data;
			} else if (full.description) {
				return full.description;
			} else if (full.faultIntimationDefects) {
				console.log(full.faultIntimationDefects);
				return full.faultIntimationDefects.map(function(defect) {
					return defect.defectNote;
				}).join(', ');
			}
		}

		faultIntimationMyList.close = function(id) {
			$scope.faultIntimationId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/fault-intimation/tmpl/close-form.html',
				controller: 'FaultIntimationCloseFormCtrl',
				controllerAs: 'faultIntimationCloseForm',
				scope: $scope
			});
		}

		faultIntimationMyList.resolve = function(id) {
			$scope.faultIntimationId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/fault-intimation/tmpl/resolve-form.html',
				controller: 'FaultIntimationResolveFormCtrl',
				controllerAs: 'faultIntimationResolveForm',
				scope: $scope
			});
		}

		faultIntimationMyList.decision = function(id) {
			$scope.faultIntimationId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/fault-intimation/tmpl/decision-form.html',
				controller: 'FaultIntimationDecisionFormCtrl',
				controllerAs: 'faultIntimationDecisionForm',
				scope: $scope
			});
		}

		faultIntimationMyList.detail = function(id) {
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
					faultIntimationMyList.close(parseInt($rootScope.faultIntimationId));
				else
					faultIntimationMyList.detail(parseInt($rootScope.faultIntimationId));
			}, 'faultIntimationCloseForm');
		}

	});
