angular.module('Solidus.SpotBuySubCategory').controller('SpotBuySubCategoryListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, CallRestApi, $location,
			UtilsService, ENVIRONMENT_TYPE) {

		var spotBuySubCategoryList = this;

		var type = 'SPOT_BUY';
		if($location.path().toLowerCase().includes('iqc'))
			type = 'IQC';
		else if($location.path().toLowerCase().includes('pdi'))
			type = 'PDI';
		$scope.spotBuyType = type;

		spotBuySubCategoryList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("name").withTitle('Name'),
			DTColumnBuilder.newColumn("material").withTitle('Material').renderWith(objectNumberHtml),
			DTColumnBuilder.newColumn("material.materialGroup").withTitle('Material Group').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("modelNumber").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous ? 'Model Number' : 'Part Number'),
			DTColumnBuilder.newColumn("materialGroup").withTitle('Material Group').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		if (UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorTitan) {
			spotBuySubCategoryList.dtColumns[2].visible = false;
			spotBuySubCategoryList.dtColumns[3].visible = false;
		}
		if (UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorLuminous)
			spotBuySubCategoryList.dtColumns[4].visible = false;
		if (!($scope.spotBuyType === 'IQC' && UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous))
			spotBuySubCategoryList.dtColumns[5].visible = false;
		if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor)
			spotBuySubCategoryList.dtColumns[4].visible = true;

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'spotbuysubcategories?getByType&type=' + type, spotBuySubCategoryList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		spotBuySubCategoryList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			spotBuySubCategoryList.tableInstance = datatableObj;
		};

		spotBuySubCategoryList.searchTable = function (index, query) {
			$rootScope.errors = [];
			spotBuySubCategoryList.tableInstance.columns(index).search(query).draw();
		};

		function objectNumberHtml(data, type, full, meta) {
			if (data)
				return data.number;
			return ''
		}

		function objectNameHtml(data, type, full, meta) {
			if (data)
				return data.name;
			return ''
		}

		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop2">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="spotBuySubCategoryList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="spotBuySubCategoryList.deleteItem(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}
		spotBuySubCategoryList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		spotBuySubCategoryList.deleteItem = function (id) {
			if (id) {
				if ($window.confirm("Are you sure you want to delete ?")) {
					CallRestApi.deleteRest('spotbuysubcategories/' + id, function (response) {
						spotBuySubCategoryList.tableInstance.draw();
					});
				}
			}
		}

		spotBuySubCategoryList.saveOrUpdate = function (id) {
			$scope.spotBuySubCategoryId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy-sub-category/tmpl/form.html',
				controller: 'SpotBuySubCategoryFormCtrl',
				controllerAs: 'spotBuySubCategoryForm',
				scope: $scope,
				width: '35%'
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			spotBuySubCategoryList.tableInstance.draw();
		});

	});
