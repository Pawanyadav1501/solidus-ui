angular.module('Solidus.IQC').controller('RejectedIQCListCtrl',
	function ($rootScope, DatatableService, DTColumnBuilder, DTOptionsBuilder, $compile, $scope, ngDialog, $filter, $location, UtilsService, ENVIRONMENT_TYPE) {

		var rejectedIQCList = this;
		rejectedIQCList.maxDate = new Date();
    	rejectedIQCList.isItem = false;

    	rejectedIQCList.type = 'IQC';
		if($location.path().toLowerCase().includes('pdi'))
			rejectedIQCList.type = 'PDI';

        if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
        	rejectedIQCList.isItem = true;

		rejectedIQCList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('S. No.'),
			DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.part").withTitle('Part Number').renderWith(objectNumberHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.part.description").withTitle('Part Description').renderWith(stringHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.item").withTitle('Item Number').renderWith(objectNumberHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.item.description").withTitle('Item Description').renderWith(stringHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.distributor").withTitle('Supplier Name').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.manufacture").withTitle('Vendor').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.manufacturingPart").withTitle(rejectedIQCList.isItem ? 'Preferred Manufacturing Part Number' : 'Manufacturing Part Number').renderWith(objectNumberHtml),
			DTColumnBuilder.newColumn("inspectionType").withTitle('Inspection Type'),
			DTColumnBuilder.newColumn("lotType").withTitle('Lot Type'),
			DTColumnBuilder.newColumn("id").notSortable().renderWith(actionsHtml)
		]

        if(rejectedIQCList.isItem) {
        	rejectedIQCList.dtColumns[2].visible = false;
        	rejectedIQCList.dtColumns[3].visible = false;
        	rejectedIQCList.dtColumns[9].visible = false;
        	rejectedIQCList.dtColumns[10].visible = false;
        } else {
        	rejectedIQCList.dtColumns[4].visible = false;
        	rejectedIQCList.dtColumns[5].visible = false;
        	rejectedIQCList.dtColumns[6].visible = false;
        }
		
		if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo){
			rejectedIQCList.dtColumns[8].visible = false;
		}

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'iqcs/rejected?type=' + rejectedIQCList.type, rejectedIQCList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		rejectedIQCList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			rejectedIQCList.tableInstance = datatableObj;
		};

		rejectedIQCList.searchTable = function (index, query) {
			$rootScope.errors = [];
			rejectedIQCList.tableInstance.columns(index).search(query).draw();
		};
		rejectedIQCList.datePickerOptions = {
			singleDatePicker: false,
			locale: {
				format: 'DD-MM-YYYY',
				cancelLabel: 'Clear'
			},
			eventHandlers: {
				'cancel.daterangepicker': function (ev, picker) {
					rejectedIQCList.date = { startDate: null, endDate: null };
					rejectedIQCList.tableInstance.columns(1).search('').columns(0).search('').draw();
				},
				'apply.daterangepicker': function (ev, picker) {
					if (rejectedIQCList.date.startDate && rejectedIQCList.date.endDate) {
						$rootScope.errors = [];
						var fromDate = $filter('date')(new Date(rejectedIQCList.date.startDate), 'dd-MM-yyyy');
						var tillDate = $filter('date')(new Date(rejectedIQCList.date.endDate), 'dd-MM-yyyy');
						rejectedIQCList.tableInstance.columns(1).search(fromDate).columns(0).search(tillDate).draw();
					}
				}
			}
		};


		rejectedIQCList.dtOptions.withOption('fnRowCallback', function (nRow) {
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
		
		function actionsHtml(data, type, full, meta) {
			return '<a href="javascript:void(0)" ng-click="rejectedIQCList.report(' + data + ')">Report</a>';
		}

		rejectedIQCList.report = function (id) {
			$scope.spotBuyId = id;
			$scope.spotBuyReportMode = 'Rejected';
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/iqc/tmpl/report.html',
				controller: 'IQCReportCtrl',
				controllerAs: 'iqcReport',
				scope: $scope,
				width: '100%'
			});
		}
	});
