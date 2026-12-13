angular.module('Solidus.AssignSpotBuy').controller('AssignSpotBuyListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, CallRestApi, $location, UtilsService, ENVIRONMENT_TYPE) {

		var assignSpotBuyList = this;

		var type = 'SPOT_BUY';
		if($location.path().toLowerCase().includes('iqc'))
			type = 'IQC';
		else if($location.path().toLowerCase().includes('pdi'))
			type = 'PDI';
		$scope.spotBuyType = type;

		assignSpotBuyList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('Id'),
			DTColumnBuilder.newColumn("spotBuySubCategory").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Part' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo ? 'Commodity Category' : 'Category').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("spotBuySubCategory.modelNumber").withTitle('Part Number'),
			DTColumnBuilder.newColumn("inspectors").withTitle('Inspectors').notSortable().renderWith(inspectorHtml),
			DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml),
		]
		
		if(UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendor)
			assignSpotBuyList.dtColumns[2].visible = false;
			

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'assignspotbuys?type=' + type, assignSpotBuyList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		assignSpotBuyList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			assignSpotBuyList.tableInstance = datatableObj;
		};

		assignSpotBuyList.searchTable = function (index, query) {
			$rootScope.errors = [];
			assignSpotBuyList.tableInstance.columns(index).search(query).draw();
		};

		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="assignSpotBuyList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="assignSpotBuyList.deleteItem(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		function objectNameHtml(data, type, full, meta) {
			if (data)
				return data.name;
			return '';
		}

		function inspectorHtml(data, type, full, meta) {
			var inspector = '';
			if (data.length > 0) {
				angular.forEach(data, function (value, index) {
					if (data.length - 1 === index)
						inspector = inspector + " " + value.firstName + " " + value.lastName;
					else
						inspector = inspector + " " + value.firstName + " " + value.lastName + " , ";
				});
			}
			return inspector;
		}

		assignSpotBuyList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		assignSpotBuyList.deleteItem = function (id) {
			if (id) {
				if ($window.confirm("Are you sure you want to delete ?")) {
					CallRestApi.deleteRest('assignspotbuys/' + id, function (response) {
						assignSpotBuyList.tableInstance.draw();
					});
				}
			}
		}

		assignSpotBuyList.saveOrUpdate = function (id) {
			$scope.assignSpotBuyId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/assign-spot-buy/tmpl/form.html',
				controller: 'AssignSpotBuyFormCtrl',
				controllerAs: 'assignSpotBuyForm',
				scope: $scope,
				width: '30%'
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			assignSpotBuyList.tableInstance.draw();
		});

	});
