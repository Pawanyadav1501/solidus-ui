angular.module('Solidus.Commodity').controller('CommodityListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi, UtilsService, ENVIRONMENT_TYPE) {

		var commodityList = this;

		commodityList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("name").withTitle('Name'),
			DTColumnBuilder.newColumn("starCommodity").withTitle('Star Commodity'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
			commodityList.dtColumns[2].visible = false;

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'commodities', commodityList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		commodityList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			commodityList.tableInstance = datatableObj;
		};

		commodityList.searchTable = function (index, query) {
			$rootScope.errors = [];
			commodityList.tableInstance.columns(index).search(query).draw();
		};

		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop2">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="commodityList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="commodityList.deleteItem(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		commodityList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		commodityList.saveOrUpdate = function (id) {
			$scope.commodityId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/commodity/tmpl/form.html',
				controller: 'CommodityFormCtrl',
				controllerAs: 'commodityForm',
				scope: $scope,
				width: '35%'
			});
		}

		commodityList.deleteItem = function (id) {
			$rootScope.errors =[];
			if (id) {
				bootbox.confirm({
					message:"Are you sure you want to delete ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
	    					CallRestApi.deleteRest('commodities/' + id, function (response) {
	    						commodityList.tableInstance.draw();
	    					});
	                	}
	            	}
				});
			}
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			commodityList.tableInstance.draw();
		});

	});
