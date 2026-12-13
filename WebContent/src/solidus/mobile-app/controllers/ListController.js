angular.module('Solidus.MobileApp').controller('MobileAppListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder,
			ngDialog, $compile, CallRestApi, $filter) {

		var mobileAppList = this;

		mobileAppList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
            DTColumnBuilder.newColumn("organization").withTitle('Organization').renderWith(organizationHtml),
			DTColumnBuilder.newColumn("releaseType").withTitle('Release Type'),
			DTColumnBuilder.newColumn("version").withTitle('Version'),
			DTColumnBuilder.newColumn("releaseNote").withTitle('Release Note'),
			DTColumnBuilder.newColumn("description").withTitle('Description'),
			DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml)
		]

		var order = [0, 'desc']
		DatatableService.createOTable(this, 'mobileapps', mobileAppList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		mobileAppList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			mobileAppList.tableInstance = datatableObj;
		};

		mobileAppList.searchTable = function (index, query) {
			$rootScope.errors = [];
			mobileAppList.tableInstance.columns(index).search(query).draw();
		};

		function dateHtml(data, type, full, meta) {
			if (data)
				return $filter('date')(new Date(data), "dd-MM-yyyy");
			return '';
		}
        function organizationHtml(data, type, full, meta){
        	if(data)
        		return data.name;
        	return '';
     	}
		function actionHtml(data, type, full, meta) {
			var html = '';
			html += '<a ng-click="mobileAppList.deleteItem(' + data + ')" title="Delete" class="cursor-pointer" ><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span></a>';
			return html;
		}

		mobileAppList.dtOptions.withOption('fnRowCallback', function (nRow, data, dataIndex) {
			$compile(nRow)($scope);
		});

		mobileAppList.deleteItem = function (id) {
			if (id) {
				bootbox.confirm({
					message:"Are you sure you want to delete ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
	    					CallRestApi.deleteRest('mobileapps/' + id, function (response) {
	    						mobileAppList.tableInstance.draw();
	    					});
	                	}
	            	}
				});
			}
		}

		mobileAppList.saveOrUpdate = function () {
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/mobile-app/tmpl/form.html',
				controller: 'MobileAppFormCtrl',
				controllerAs: 'mobileAppForm',
				scope: $scope,
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			mobileAppList.tableInstance.draw();
		});

	});
