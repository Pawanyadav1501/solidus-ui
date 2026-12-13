angular.module('Solidus.MaterialGroup').controller('MaterialGroupListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, $route, CallRestApi) {

		var materialGroupList = this;
		
		materialGroupList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("name").withTitle('Name'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		var order=[0, 'desc'];
		DatatableService.createOTable(this, 'materialgroups', materialGroupList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		materialGroupList.dtInstanceCallback = function(dtInstance) {
			var datatableObj = dtInstance.DataTable;
			materialGroupList.tableInstance = datatableObj;
		};
		
		materialGroupList.searchTable = function(index, query) {
			$rootScope.errors = [];
			materialGroupList.tableInstance.columns(index).search(query).draw();
		};

		function actionHtml(data, type, full, meta) {
			var html = '';
			html += '<a ng-click="materialGroupList.saveOrUpdate(' + data + ')" title="Update" class="cursor-pointer" ><span class="icomoon-icon-pencil blue" aria-hidden="true"></span></a>';
			html += '<a ng-click="materialGroupList.deleteItem(' + data + ')" title="Delete" class="cursor-pointer" ><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span></a>';
			return html;
		}

		materialGroupList.dtOptions.withOption('fnRowCallback', function(nRow) {
			$compile(nRow)($scope);
		});

		materialGroupList.saveOrUpdate = function(id) {
			$scope.materialGroupId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/material-group/tmpl/form.html',
				controller: 'MaterialGroupFormCtrl',
				controllerAs: 'materialGroupForm',
				scope: $scope,
				width: '35%'
			});
		}

		materialGroupList.deleteItem = function(id) {
			if(id) {
				bootbox.confirm({
					message:"Are you sure you want to delete ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
        					CallRestApi.deleteRest('materialgroups/' + id, function (response) {
        						materialGroupList.tableInstance.draw();
        					});
	                	}
	            	}
				});
			}
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			materialGroupList.tableInstance.draw();
		});

	});
