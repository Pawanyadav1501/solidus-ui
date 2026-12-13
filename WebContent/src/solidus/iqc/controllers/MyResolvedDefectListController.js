angular.module('Solidus.IQC').controller('MyResolvedDefectPDIListCtrl',
	function (DatatableService, DTColumnBuilder, DTOptionsBuilder, $rootScope, $compile,$location, $scope, $filter, ngDialog, UtilsService, ENVIRONMENT_TYPE) {

		var myResolvedDefectPDIList = this;
		myResolvedDefectPDIList.maxDate = new Date();
		
		myResolvedDefectPDIList.type = 'IQC';
		if($location.path().toLowerCase().includes('pdi'))
			myResolvedDefectPDIList.type = 'PDI';

		myResolvedDefectPDIList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('S. No.').renderWith(detailHtml),
			DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("spotBuy.spotBuySubCategory.modelNumber").withTitle('Model Number').renderWith(stringHtml),
            DTColumnBuilder.newColumn("spotBuy.lotCode").withTitle('Lot Number'),
            DTColumnBuilder.newColumn("sampleInspection.serialNumber").withTitle('Serial Number').renderWith(stringHtml),
            DTColumnBuilder.newColumn("spotBuy.receivedQuantity").withTitle('Lot Quantity'),
            DTColumnBuilder.newColumn("question.questionText").withTitle('Check Point'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Action').renderWith(actionsHtml)
		]
		
		if (myResolvedDefectPDIList.type === 'IQC')
			myResolvedDefectPDIList.dtColumns[4].visible = false;

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'spotbuyanswers/getAllResolvedDefects?type=' + myResolvedDefectPDIList.type, myResolvedDefectPDIList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		myResolvedDefectPDIList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			myResolvedDefectPDIList.tableInstance = datatableObj;
		};
		
		myResolvedDefectPDIList.datePickerOptions = {
 				singleDatePicker: false,
 				locale: {
 					format: 'DD-MM-YYYY',
 					cancelLabel: 'Clear'
 				},
 				eventHandlers: {
 					'cancel.daterangepicker': function (ev, picker) {
 						myResolvedDefectPDIList.date = { startDate: null, endDate: null };
 						myResolvedDefectPDIList.tableInstance.columns(1).search('').columns(0).search('').draw();
 					},
 					'apply.daterangepicker': function (ev, picker) {
 						if (myResolvedDefectPDIList.date.startDate && myResolvedDefectPDIList.date.endDate) {
 							$rootScope.errors = [];
 							var fromDate = $filter('date')(new Date(myResolvedDefectPDIList.date.startDate), 'dd-MM-yyyy');
 							var tillDate = $filter('date')(new Date(myResolvedDefectPDIList.date.endDate), 'dd-MM-yyyy');
 							myResolvedDefectPDIList.tableInstance.columns(1).search(fromDate).columns(0).search(tillDate).draw();
 						}
 					}
 				}
 		};

		myResolvedDefectPDIList.modelNumberSearchQuery = '';
		myResolvedDefectPDIList.serialNumberSearchQuery = '';
		myResolvedDefectPDIList.lotNumberSearchQuery = '';

		myResolvedDefectPDIList.modelNumberSearchTable = function () {
			var query = myResolvedDefectPDIList.modelNumberSearchQuery;
			myResolvedDefectPDIList.tableInstance.columns(2).search(query).draw();
		};
		myResolvedDefectPDIList.serialNumberSearchTable = function () {
			var query = myResolvedDefectPDIList.serialNumberSearchQuery;
			myResolvedDefectPDIList.tableInstance.columns(4).search(query).draw();
		};
		myResolvedDefectPDIList.lotNumberSearchTable = function () {
			var query = myResolvedDefectPDIList.lotNumberSearchQuery;
			myResolvedDefectPDIList.tableInstance.columns(3).search(query).draw();
		};

		function detailHtml(data, type, full, meta) {
			return '<a href="javascript:void(0)" ng-click="myResolvedDefectPDIList.viewDefectDetail(' + data + ')">' + data + '</a>';
		}

		function dateHtml(data, type, full, meta) {
			if (data)
				return $filter('date')(data, 'dd-MM-yyyy');
			return '';
		}
		
		 function stringHtml(data, type, full, meta) {
	 			if (data)
	 				return data;
	 			return '';
	 	}

		function nameHtml(data, type, full, meta) {
			if (data)
				return data.name;
			return '';
		}

		function dataHtml(data, type, full, meta) {
			if (data)
				return data;
			return '';
		}
		function actionsHtml(data, type, full, meta) {
			if(!full.acknowledged)
				return '<a href="javascript:void(0)" ng-click="myResolvedDefectPDIList.acknowledgement(' + data + ')">Acknowledge</a>';
			else
				return '';
		}

		myResolvedDefectPDIList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		myResolvedDefectPDIList.viewDefectDetail = function (id) {
			$scope.spotbuyAnswerId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/iqc/tmpl/defect-detail.html',
				controller: 'defectDetailPDICtrl',
				controllerAs: 'defectDetailPDI',
				scope: $scope
			});
		}

		myResolvedDefectPDIList.acknowledgement = function (id) {
			$scope.spotbuyAnswerId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/iqc/tmpl/acknowledgement-form.html',
				controller: 'AcknowledgementFormPDICtrl',
				controllerAs: 'acknowledgementFormPDI',
				scope: $scope
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			myResolvedDefectPDIList.tableInstance.draw();
		});
	});
