angular.module('Solidus.ProductLine').controller('ProductLineListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi) {

		var productLineList = this;

		productLineList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("name").withTitle('Name'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'productlines', productLineList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		productLineList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			productLineList.tableInstance = datatableObj;
		};

		productLineList.searchTable = function (index, query) {
			$rootScope.errors = [];
			productLineList.tableInstance.columns(index).search(query).draw();
		};

		function actionHtml(data, type, full, meta) {
			var html = '';
			html += '<a ng-click="productLineList.saveOrUpdate(' + data + ')" title="Update" class="cursor-pointer" ><span class="icomoon-icon-pencil blue" aria-hidden="true"></span></a>';
			html += '<a ng-click="productLineList.deleteItem(' + data + ')" title="Delete" class="cursor-pointer" ><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span></a>';
			return html;
		}

		productLineList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		productLineList.saveOrUpdate = function (id) {
			$scope.productLineId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/product-line/tmpl/form.html',
				controller: 'ProductLineFormCtrl',
				controllerAs: 'productLineForm',
				scope: $scope,
				width: '35%'
			});
		}

		productLineList.deleteItem = function (id) {
			$rootScope.errors = [];
			if (id) {
				bootbox.confirm({
					message: 'Are you sure you want to delete ?',
					title: 'Delete',
	                callback: function(data) {
	                	if(data) {
	    					CallRestApi.deleteRest('productlines/' + id, function (response) {
	    						productLineList.tableInstance.draw();
	    					});
	                	}
	            	}
				});
			}
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			productLineList.tableInstance.draw();
		});

	});
