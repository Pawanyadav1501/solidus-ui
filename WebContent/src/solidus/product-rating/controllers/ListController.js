angular.module('Solidus.ProductRating').controller('ProductRatingListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi) {

		var productRatingList = this;

		productRatingList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("name").withTitle('Name'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'productratings', productRatingList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		productRatingList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			productRatingList.tableInstance = datatableObj;
		};

		productRatingList.searchTable = function (index, query) {
			$rootScope.errors = [];
			productRatingList.tableInstance.columns(index).search(query).draw();
		};

		function actionHtml(data, type, full, meta) {
			var html = '';
			html += '<a ng-click="productRatingList.saveOrUpdate(' + data + ')" title="Update" class="cursor-pointer" ><span class="icomoon-icon-pencil blue" aria-hidden="true"></span></a>';
			html += '<a ng-click="productRatingList.deleteItem(' + data + ')" title="Delete" class="cursor-pointer" ><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span></a>';
			return html;
		}

		productRatingList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		productRatingList.saveOrUpdate = function (id) {
			$scope.productRatingId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/product-rating/tmpl/form.html',
				controller: 'ProductRatingFormCtrl',
				controllerAs: 'productRatingForm',
				scope: $scope,
				width: '35%'
			});
		}

		productRatingList.deleteItem = function (id) {
			$rootScope.errors = [];
			if (id) {
				bootbox.confirm({
					message: 'Are you sure you want to delete ?',
					title: 'Delete',
	                callback: function(data) {
	                	if(data) {
	    					CallRestApi.deleteRest('productratings/' + id, function (response) {
	    						productRatingList.tableInstance.draw();
	    					});
	                	}
	            	}
				});
			}
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			productRatingList.tableInstance.draw();
		});

	});
