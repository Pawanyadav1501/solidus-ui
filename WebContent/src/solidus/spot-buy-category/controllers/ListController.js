angular.module('Solidus.SpotBuyCategory').controller('SpotBuyCategoryListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, $route, CallRestApi) {

		var spotBuyCategoryList = this;

		spotBuyCategoryList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("name").withTitle('Name'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'spotbuycategories', spotBuyCategoryList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		spotBuyCategoryList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			spotBuyCategoryList.tableInstance = datatableObj;
		};
		
		spotBuyCategoryList.searchTable = function (index, query) {
			$rootScope.errors =[];
			spotBuyCategoryList.tableInstance.columns(index).search(query).draw();
		};

		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop2">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="spotBuyCategoryList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="spotBuyCategoryList.deleteItem(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		spotBuyCategoryList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		spotBuyCategoryList.deleteItem = function (id) {
			if (id) {
				if ($window.confirm("Are you sure you want to delete ?")) {
					CallRestApi.deleteRest('spotbuycategories/' + id, function (response) {
						spotBuyCategoryList.tableInstance.draw();
					});
				}
			}
		}

		spotBuyCategoryList.saveOrUpdate = function (id) {
			$scope.spotBuyCategoryId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy-category/tmpl/form.html',
				controller: 'SpotBuyCategoryFormCtrl',
				controllerAs: 'spotBuyCategoryForm',
				scope: $scope,
				width: '35%'
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			spotBuyCategoryList.tableInstance.draw();
		});

	});
