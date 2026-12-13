angular.module('Solidus.SpotBuyDefect').controller('SpotBuyDefectListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, CallRestApi, $location, UtilsService, ENVIRONMENT_TYPE) {

		var spotBuyDefectList = this;

		var spotBuyType = 'SPOT_BUY';
		if($location.path().toLowerCase().includes('iqc'))
			spotBuyType = 'IQC';
		else if($location.path().toLowerCase().includes('pdi'))
			spotBuyType = 'PDI';
		$scope.spotBuyType = spotBuyType;

		spotBuyDefectList.isSpotBuySubCategory = UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand;

		if(spotBuyType === 'SPOT_BUY')
			spotBuyDefectList.types = [ {value: '', label: 'Type'}, {value: 'SPOT_BUY_REQUEST', label: 'Request Defects'},
					{value: 'SPOT_BUY_ANSWER', label: 'Answer/Checklist Defects'}, {value: 'SPOT_BUY_INSPECTION', label: 'Inspection Defects'} ];
		else
			spotBuyDefectList.types = [ {value: '', label: 'Type'}, {value: 'SPOT_BUY_ANSWER', label: 'Answer/Checklist Defects'}, {value: 'SPOT_BUY_INSPECTION', label: 'Supervisor Comment'} ];

		spotBuyDefectList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("name").withTitle('Name'),
			DTColumnBuilder.newColumn("type").withTitle('Type').renderWith(typeHtml),
			DTColumnBuilder.newColumn("spotBuySubCategory").withTitle('Commodity Category').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		if(!spotBuyDefectList.isSpotBuySubCategory)
			spotBuyDefectList.dtColumns[3].visible = false;

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'spotbuydefects?spotBuyType=' + spotBuyType, spotBuyDefectList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		spotBuyDefectList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			spotBuyDefectList.tableInstance = datatableObj;
		};

		spotBuyDefectList.typeSearchQuery = '';
		spotBuyDefectList.searchTable = function (index, query) {
			$rootScope.errors = [];
			spotBuyDefectList.tableInstance.columns(index).search(query).draw();
		};

		function typeHtml(data, type, full, meta) {
			var typeString = data === 'SPOT_BUY_REQUEST' ? 'Request Defects' : data === 'SPOT_BUY_ANSWER' ? 'Answer/Checklist Defects' : data === 'SPOT_BUY_INSPECTION' ? 'Supervisor Comment' : '';
			return typeString;
		}
		
		function objectNameHtml(data, type, full, meta) {
			if (data)
				return data.name;
			return '';
		}

		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop2">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="spotBuyDefectList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="spotBuyDefectList.deleteItem(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		spotBuyDefectList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		spotBuyDefectList.saveOrUpdate = function (id) {
			$scope.spotBuyDefectId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy-defect/tmpl/form.html',
				controller: 'SpotBuyDefectFormCtrl',
				controllerAs: 'spotBuyDefectForm',
				scope: $scope,
				width: '35%'
			});
		}

		spotBuyDefectList.deleteItem = function (id) {
			if (id) {
				if ($window.confirm("Are you sure you want to delete?")) {
					CallRestApi.deleteRest('spotbuydefects/' + id, function (response) {
						spotBuyDefectList.tableInstance.draw();
					});
				}
			}
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			spotBuyDefectList.tableInstance.draw();
		});

	});
