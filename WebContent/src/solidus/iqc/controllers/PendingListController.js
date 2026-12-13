angular.module('Solidus.IQC').controller('PendingPDIListCtrl',
	function ($rootScope, DatatableService, DTColumnBuilder, DTOptionsBuilder, $compile, $scope, ngDialog, $filter, $location, UtilsService, ENVIRONMENT_TYPE) {

		var pendingPDIList = this;
		pendingPDIList.maxDate = new Date();
		
		if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
			pendingPDIList.isItem = true;
		
		pendingPDIList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('S. No.'),
			DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.item").withTitle('Item Number').renderWith(objectNumberHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.item.description").withTitle('Item Description'),
			DTColumnBuilder.newColumn("spotBuyRequest.distributor").withTitle('Supplier Name').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.manufacture").withTitle('Manufacturer').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.manufacturingPart").withTitle('Manufacturing Part Number').renderWith(objectNumberHtml),
			DTColumnBuilder.newColumn("id").notSortable().renderWith(actionsHtml)
		]
		
		if(pendingPDIList.isItem){
			pendingPDIList.dtColumns[5].visible = false;
		}else{
			pendingPDIList.dtColumns[4].visible = false;
		}
		
		if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo)
			pendingPDIList.dtColumns[5].visible = false;
			pendingPDIList.dtColumns[6].visible = false;
			
		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'iqcs?get=pendingPDIsForIQC', pendingPDIList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		pendingPDIList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			pendingPDIList.tableInstance = datatableObj;
		};

		pendingPDIList.searchTable = function (index, query) {
			$rootScope.errors = [];
			pendingPDIList.tableInstance.columns(index).search(query).draw();
		};
		pendingPDIList.datePickerOptions = {
			singleDatePicker: false,
			locale: {
				format: 'DD-MM-YYYY',
				cancelLabel: 'Clear'
			},
			eventHandlers: {
				'cancel.daterangepicker': function (ev, picker) {
					pendingPDIList.date = { startDate: null, endDate: null };
					pendingPDIList.tableInstance.columns(1).search('').columns(0).search('').draw();
				},
				'apply.daterangepicker': function (ev, picker) {
					if (pendingPDIList.date.startDate && pendingPDIList.date.endDate) {
						$rootScope.errors = [];
						var fromDate = $filter('date')(new Date(pendingPDIList.date.startDate), 'dd-MM-yyyy');
						var tillDate = $filter('date')(new Date(pendingPDIList.date.endDate), 'dd-MM-yyyy');
						pendingPDIList.tableInstance.columns(1).search(fromDate).columns(0).search(tillDate).draw();
					}
				}
			}
		};


		pendingPDIList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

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

		function actionsHtml(data, type, full, meta) {
			return '<a href="javascript:void(0)" ng-click="pendingPDIList.inspect(' + data + ')">Inspect</a>';
		}

		pendingPDIList.inspect = function (id) {
			var url = '/preiqcs/' + id;
			$location.path(url);
		}
		
	});
