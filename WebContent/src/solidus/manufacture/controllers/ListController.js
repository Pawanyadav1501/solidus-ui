angular.module('Solidus.Manufacture').controller('ManufactureListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi) {

		var manufactureList = this;

		manufactureList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("name").withTitle('Name'),
			DTColumnBuilder.newColumn("vendorCode").withTitle('Vendor Code'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'manufactures', manufactureList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		manufactureList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			manufactureList.tableInstance = datatableObj;
		};

		manufactureList.searchTable = function (index, query) {
			$rootScope.errors = [];
			manufactureList.tableInstance.columns(index).search(query).draw();
		};

		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop2">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="manufactureList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="manufactureList.deleteItem(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		manufactureList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		manufactureList.saveOrUpdate = function (id) {
			$scope.manufactureId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/manufacture/tmpl/form.html',
				controller: 'ManufactureFormCtrl',
				controllerAs: 'manufactureForm',
				scope: $scope,
				width: '35%'
			});
		}

		manufactureList.deleteItem = function (id) {
			$rootScope.errors =[];
			if (id) {
				bootbox.confirm({
					message:"Are you sure you want to delete ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
	    					CallRestApi.deleteRest('manufactures/' + id, function (response) {
	    						manufactureList.tableInstance.draw();
	    					});
	                	}
	            	}
				});
			}
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			manufactureList.tableInstance.draw();
		});

	});
