angular.module('Solidus.Mytask').controller('MyDefectListCtrl',
	function (DatatableService, DTColumnBuilder, DTOptionsBuilder, $rootScope, $compile, $scope, $filter, ngDialog, UtilsService, ENVIRONMENT_TYPE) {

		var myDefectList = this;

		myDefectList.dtColumns = [
			DTColumnBuilder.newColumn("answer.id").notSortable().withTitle('S. No.').renderWith(detailHtml),
			DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("assembly").withTitle('Assembly Name').renderWith(nameHtml),
			DTColumnBuilder.newColumn("modelNumber").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Part Number' : (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) ? 'Part Code' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'Material Number' : 'Model Number').renderWith(dataHtml),
			DTColumnBuilder.newColumn("serialNumber").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'GR/DC/WO/Lot No.' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand ? 'Lot Details' : 'Serial Number').renderWith(dataHtml),
			DTColumnBuilder.newColumn("question.questionText").withTitle('Check Point'),
			DTColumnBuilder.newColumn("answer.id").notSortable().withTitle('Action').renderWith(actionsHtml)
		]

		var order = [1, 'desc'];
		DatatableService.createOTable(this, 'answers?getMyDefect', myDefectList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		myDefectList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			myDefectList.tableInstance = datatableObj;
		};

		myDefectList.assemblySearchQuery = '';
		myDefectList.modelNumberSearchQuery = '';
		myDefectList.serialNumberSearchQuery = '';

		myDefectList.searchTable = function (index, query) {
			$rootScope.errors = [];
			myDefectList.tableInstance.columns(index).search(query).draw();
		};

		function detailHtml(data, type, full, meta) {
			return '<a href="javascript:void(0)" ng-click="myDefectList.viewDefectDetail(' + data + ')">' + data + '</a>';
		}

		function dateHtml(data, type, full, meta) {
			if (data)
				return $filter('date')(data, 'dd-MM-yyyy');
			return '';
		}

		function actionsHtml(data, type, full, meta) {
			return '<a href="javascript:void(0)" ng-click="myDefectList.resolve(' + data + ')">Resolve</a>';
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

		myDefectList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		myDefectList.viewDefectDetail = function (id) {
			$scope.answerId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/inspection/tmpl/defect-detail.html',
				controller: 'DefectDetailCtrl',
				controllerAs: 'defectDetail',
				scope: $scope
			});
		}

		myDefectList.resolve = function (id) {
			$scope.answerId = id;
			$scope.fromMydefect = true;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/inspection/tmpl/resolve-defect.html',
				controller: 'ResolveDefectCtrl',
				controllerAs: 'resolveDefect',
				scope: $scope
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			myDefectList.tableInstance.draw();
		});
	});
