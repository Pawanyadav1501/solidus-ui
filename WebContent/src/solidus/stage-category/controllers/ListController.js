angular.module('Solidus.StageCategory').controller('StageCategoryListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, $route, CallRestApi) {

		var stageCategoryList = this;
		
		stageCategoryList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("name").withTitle('Stage Category').renderWith(nameHtml),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		var order=[0, 'desc'];

		DatatableService.createOTable(this, 'stagecategories', stageCategoryList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		stageCategoryList.dtInstanceCallback = function(dtInstance) {
			var datatableObj = dtInstance.DataTable;
			stageCategoryList.tableInstance = datatableObj;
		};
		
		stageCategoryList.nameSearchQuery = '';
		stageCategoryList.productFamilySearchQuery = '';
		stageCategoryList.productLabelSearchQuery = '';

		stageCategoryList.nameSearchTable = function() {
			var query = stageCategoryList.nameSearchQuery;
			stageCategoryList.tableInstance.columns(1).search(query).draw();
		};

		function nameHtml(data, type, full, meta) {
			if(full.defaultCategory)
				data += '<span class="blue"> (default)<span>';
			return data;
		}
		
		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop2">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="stageCategoryList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			if(!full.defaultCategory) {
				html += '<li><a href="javascript:void(0)" ng-click="stageCategoryList.makeDefault('+data+')"><span class="icomoon-icon-checkmark-3" aria-hidden="true"></span>Set Default</a></li>';
				html += '<li><a href="javascript:void(0)" ng-click="stageCategoryList.deleteStageCategory('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			}
			else
			html += '</ul>';
			html += '</div>';
			return html;
		}

		stageCategoryList.dtOptions.withOption('fnRowCallback', function(nRow) {
			$compile(nRow)($scope);
		});

		stageCategoryList.saveOrUpdate = function(id) {
			$scope.stageCategoryId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/stage-category/tmpl/form.html',
				controller: 'StageCategoryFormCtrl',
				controllerAs: 'stageCategoryForm',
				scope: $scope,
				width: '35%'
			});
		}

		stageCategoryList.makeDefault = function(id) {
			if(id) {
				if($window.confirm("Are you sure you want change Default?")) {
					CallRestApi.putRest('stagecategories/' + id + '?operation=makeDefault', null, function(response) {
						stageCategoryList.tableInstance.draw();
					});
				}
			}
		}

		stageCategoryList.deleteStageCategory = function(id) {
			if(id) {
				if($window.confirm("Are you sure you want to delete?")) {
					CallRestApi.deleteRest('stagecategories/' + id, function(response) {
						stageCategoryList.tableInstance.draw();
					});
				}
			}
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			stageCategoryList.tableInstance.draw();
		});

	});
