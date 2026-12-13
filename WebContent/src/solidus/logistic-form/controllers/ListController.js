angular.module('Solidus.LogisticForm').controller('LogisticFormListCtrl',
	function ($rootScope, $scope, $filter, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi, UtilsService, ENVIRONMENT_TYPE) {

		var logisticFormList = this;

		logisticFormList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("title").withTitle('Title').renderWith(titleHtml),
			DTColumnBuilder.newColumn("formRevision.revisionNumber").withTitle('Revision Number').renderWith(revisionHtml),
			DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("spotBuySubCategory").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand ? 'Commodity Category' : 'Category').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml),
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'forms', logisticFormList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		logisticFormList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			logisticFormList.tableInstance = datatableObj;
		};

		logisticFormList.searchTable = function (index, query) {
			$rootScope.errors = [];
			logisticFormList.tableInstance.columns(index).search(query).draw();
		};

		function objectNameHtml(data, type, full, meta) {
			if (data)
				return data.name;
			return '';
		}
		function dateHtml(data, type, full, meta) {
			if (data)
				return $filter('date')(new Date(full.createdOn), 'dd-MM-yyyy');
			return '';
		}
		function titleHtml(data, type, full, meta) {
			if (data)
				return html = '<a title="View Details" href="javascript:void(0)" ng-click="logisticFormList.viewDetail(' + full.id + ')">' + data + '</a>';
			return '';
		}
		function revisionHtml(data, type, full, meta) {
			if (data)
				return html = '<a title="View Revision History" href="javascript:void(0)" ng-click="logisticFormList.viewRevisionHistory(' + full.id + ')">' + data + '</a>';
			return '';
		}
		function actionHtml(data, type, full, meta) {
			var html = '';
			html += '<a ng-click="logisticFormList.deleteItem(' + data + ')" title="Delete" class="cursor-pointer" ><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span></a>';
			return html;
		}

		logisticFormList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		logisticFormList.deleteItem = function (id) {
			if (id) {
				bootbox.confirm({
					message:"Are you sure you want to delete ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
        					CallRestApi.deleteRest('forms/' + id, function (response) {
        						logisticFormList.tableInstance.draw();
        					});
	                	}
	            	}
				});
			}
		}

		logisticFormList.viewRevisionHistory = function (id) {
			$scope.formId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/logistic-form/tmpl/revision-history.html',
				controller: 'LogisticFormRevisionHistoryCtrl',
				controllerAs: 'logisticFormRevisionHistory',
				scope: $scope,
				width: '100%'
			});
		}

		logisticFormList.viewDetail = function (id) {
			$scope.formId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/logistic-form/tmpl/detail.html',
				controller: 'LogisticFormDetailCtrl',
				controllerAs: 'logisticFormDetail',
				scope: $scope
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			logisticFormList.tableInstance.draw();
		});

	});
