angular.module('Solidus.Distributor').controller('DistributorListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi, UtilsService, ENVIRONMENT_TYPE) {

		var distributorList = this;
		distributorList.isVertiv = UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv;

		distributorList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("name").withTitle('Name'),
			DTColumnBuilder.newColumn("supplierCode").withTitle('Supplier Code'),
			DTColumnBuilder.newColumn("supplierType").withTitle('Supplier Type'),
			DTColumnBuilder.newColumn("siteName").withTitle('Site Name'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		if (!distributorList.isVertiv) {
			distributorList.dtColumns[2].visible = false;
			distributorList.dtColumns[3].visible = false;
			distributorList.dtColumns[4].visible = false;
		}

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'distributors', distributorList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		distributorList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			distributorList.tableInstance = datatableObj;
		};

		distributorList.searchTable = function (index, query) {
			$rootScope.errors = [];
			distributorList.tableInstance.columns(index).search(query).draw();
		};

		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop2">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="distributorList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="distributorList.deleteItem(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		distributorList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		distributorList.saveOrUpdate = function (id) {
			$scope.distributorId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/distributor/tmpl/form.html',
				controller: 'DistributorFormCtrl',
				controllerAs: 'distributorForm',
				scope: $scope,
				width: distributorList.isVertiv ? '60%' :'35%'
			});
		}

		distributorList.deleteItem = function (id) {
			$rootScope.errors = [];
			if (id) {
				bootbox.confirm({
					message: 'Are you sure you want to delete ?',
					title: 'Delete',
	                callback: function(data) {
	                	if(data) {
	    					CallRestApi.deleteRest('distributors/' + id, function (response) {
	    						distributorList.tableInstance.draw();
	    					});
	                	}
	            	}
				});
			}
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			distributorList.tableInstance.draw();
		});

	});
