angular.module('Solidus.Material').controller('MaterialListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, $route, CallRestApi) {

		var materialList = this;
		
		materialList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("number").withTitle('Number'),
			DTColumnBuilder.newColumn("description").withTitle('Description'),
			DTColumnBuilder.newColumn("materialGroup").withTitle('Material Group').renderWith(nameHtml),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		var order=[0, 'desc'];
		DatatableService.createOTable(this, 'materials', materialList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		materialList.dtInstanceCallback = function(dtInstance) {
			var datatableObj = dtInstance.DataTable;
			materialList.tableInstance = datatableObj;
		};
		
		materialList.searchTable = function(index, query) {
			$rootScope.errors = [];
			materialList.tableInstance.columns(index).search(query).draw();
		};

		function nameHtml(data, type, full, meta) {
			if(data)
				return data.name;
			return '';
		}
		
		function actionHtml(data, type, full, meta) {
			var html = '';
			html += '<a ng-click="materialList.saveOrUpdate(' + data + ')" title="Update" class="cursor-pointer" ><span class="icomoon-icon-pencil blue" aria-hidden="true"></span></a>';
			html += '<a ng-click="materialList.deleteItem(' + data + ')" title="Delete" class="cursor-pointer" ><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span></a>';
			return html;
		}

		materialList.dtOptions.withOption('fnRowCallback', function(nRow) {
			$compile(nRow)($scope);
		});

		materialList.saveOrUpdate = function(id) {
			$scope.materialId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/material/tmpl/form.html',
				controller: 'MaterialFormCtrl',
				controllerAs: 'materialForm',
				scope: $scope,
				width: '35%'
			});
		}

		materialList.deleteItem = function(id) {
			if(id) {
				bootbox.confirm({
					message:"Are you sure you want to delete ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
        					CallRestApi.deleteRest('materials/' + id, function (response) {
        						materialList.tableInstance.draw();
        					});
	                	}
	            	}
				});
			}
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			materialList.tableInstance.draw();
		});

	});
