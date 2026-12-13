angular.module('Solidus.Mytask').controller('MyResolvedDefectListCtrl',
	function (DatatableService, DTColumnBuilder, DTOptionsBuilder, $rootScope, $compile, $scope, $filter, ngDialog, UtilsService, ENVIRONMENT_TYPE) {

		var myResolvedDefectList = this;

		myResolvedDefectList.dtColumns = [
			DTColumnBuilder.newColumn("answer.id").notSortable().withTitle('S. No.').renderWith(detailHtml),
			DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("assembly").withTitle('Assembly Name').renderWith(nameHtml),
			DTColumnBuilder.newColumn("modelNumber").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Part Number' : (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) ? 'Part Code' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'Material Number' : 'Model Number').renderWith(dataHtml),
			DTColumnBuilder.newColumn("serialNumber").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'GR/DC/WO/Lot No.' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand ? 'Lot Details' : 'Serial Number').renderWith(dataHtml),
			DTColumnBuilder.newColumn("question.questionText").withTitle('Check Point'),
			DTColumnBuilder.newColumn("answer.id").notSortable().withTitle('Action').renderWith(actionsHtml)
		]

		var order = [1, 'desc'];
		DatatableService.createOTable(this, 'answers?getMyResolvedDefects', myResolvedDefectList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		myResolvedDefectList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			myResolvedDefectList.tableInstance = datatableObj;
		};

		myResolvedDefectList.assemblySearchQuery = '';
		myResolvedDefectList.modelNumberSearchQuery = '';
		myResolvedDefectList.serialNumberSearchQuery = '';

		myResolvedDefectList.searchTable = function (index, query) {
			$rootScope.errors = [];
			myResolvedDefectList.tableInstance.columns(index).search(query).draw();
		};

		function detailHtml(data, type, full, meta) {
			return '<a href="javascript:void(0)" ng-click="myResolvedDefectList.viewDefectDetail(' + data + ')">' + data + '</a>';
		}

		function dateHtml(data, type, full, meta) {
			if (data)
				return $filter('date')(data, 'dd-MM-yyyy');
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
			if(full.result == 'RESOLVED')
				return '<a href="javascript:void(0)" ng-click="myResolvedDefectList.acknowledgement(' + data + ')">Acknowledge</a>';
			else
				return '';
		}


		myResolvedDefectList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		myResolvedDefectList.viewDefectDetail = function (id) {
			$scope.answerId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/inspection/tmpl/defect-detail.html',
				controller: 'DefectDetailCtrl',
				controllerAs: 'defectDetail',
				scope: $scope
			});
		}

		myResolvedDefectList.acknowledgement = function (id) {
			$scope.answerId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/inspection/tmpl/acknowledgement-form.html',
				controller: 'AcknowledgementFormCtrl',
				controllerAs: 'acknowledgementForm',
				scope: $scope
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			myResolvedDefectList.tableInstance.draw();
		});
	});
