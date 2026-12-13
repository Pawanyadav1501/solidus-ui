angular.module('Solidus.PartCategory').controller('PartCategoryListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi) {

		var partCategoryList = this;

		partCategoryList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("name").withTitle('Name'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'partcategories', partCategoryList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		partCategoryList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			partCategoryList.tableInstance = datatableObj;
		};

		partCategoryList.searchTable = function (index, query) {
			$rootScope.errors = [];
			partCategoryList.tableInstance.columns(index).search(query).draw();
		};

		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop2">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="partCategoryList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="partCategoryList.deleteItem(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		partCategoryList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		partCategoryList.saveOrUpdate = function (id) {
			$scope.partCategoryId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/part-category/tmpl/form.html',
				controller: 'PartCategoryFormCtrl',
				controllerAs: 'partCategoryForm',
				scope: $scope,
				width: '35%'
			});
		}

		partCategoryList.deleteItem = function (id) {
			$rootScope.errors =[];
			if (id) {
				bootbox.confirm({
					message:"Are you sure you want to delete ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
	    					CallRestApi.deleteRest('partcategories/' + id, function (response) {
	    						partCategoryList.tableInstance.draw();
	    					});
	                	}
	            	}
				});
			}
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			partCategoryList.tableInstance.draw();
		});

	});
