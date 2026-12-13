angular.module('Solidus.SpotBuyChecklist').controller('SpotBuyChecklistListCtrl',
	function ($rootScope, $scope, $filter, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi, $window, $location,
			UtilsService, ENVIRONMENT_TYPE) {

		var spotBuyChecklist = this;

		var type = 'SPOT_BUY';
		if($location.path().toLowerCase().includes('iqc'))
			type = 'IQC';
		else if($location.path().toLowerCase().includes('pdi'))
			type = 'PDI';
		$rootScope.spotBuyType = type;

		spotBuyChecklist.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("number").withTitle('Number'),
			DTColumnBuilder.newColumn("title").withTitle('Title').renderWith(titleHtml),
			DTColumnBuilder.newColumn("checkListRevision.revisionNumber").withTitle('Revision Number').renderWith(revisionHtml),
			DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("spotBuySubCategory").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand ? 'Commodity Category' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'Stage' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous ? 'Material' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Part' : 'Category').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("spotBuySubCategory.material").withTitle('Material').renderWith(objectNumberHtml),
			DTColumnBuilder.newColumn("spotBuySubCategory.material.materialGroup").withTitle('Material Group').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("spotBuySubCategory.modelNumber").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Part Number' : 'Model Number'),
			DTColumnBuilder.newColumn("spotBuySubCategory.materialGroup").withTitle('Material Group').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml),
		]

		if (UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorTitan) {
			spotBuyChecklist.dtColumns[6].visible = false;
			spotBuyChecklist.dtColumns[7].visible = false;
		}
		if (UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorLuminous && UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendor)
			spotBuyChecklist.dtColumns[8].visible = false;
		if (!($rootScope.spotBuyType === 'IQC' && UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous))
			spotBuyChecklist.dtColumns[9].visible = false;

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'checklists?getForSpotBuyByType&type=' + type, spotBuyChecklist.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		spotBuyChecklist.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			spotBuyChecklist.tableInstance = datatableObj;
		};

		spotBuyChecklist.searchTable = function (index, query) {
			$rootScope.errors =[];
			spotBuyChecklist.tableInstance.columns(index).search(query).draw();
		};

		function objectNameHtml(data, type, full, meta) {
			if (data)
				return data.name;
			return '';
		}

		function objectNumberHtml(data, type, full, meta) {
			if (data)
				return data.number;
			return ''
		}

		function dateHtml(data, type, full, meta) {
			if (data)
				return $filter('date')(new Date(full.createdOn), 'dd-MM-yyyy');
			return '';
		}
		function titleHtml(data, type, full, meta) {
			if (data)
				return html = '<a title="View Details" href="javascript:void(0)" ng-click="spotBuyChecklist.viewDetail(' + full.id + ')">' + data + '</a>';
			return '';
		}

		function revisionHtml(data, type, full, meta) {
			if (data)
				return html = '<a title="View Revision History" href="javascript:void(0)" ng-click="spotBuyChecklist.viewRevisionHistory(' + full.id + ')">' + data + '</a>';
			return '';
		}

		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			if($rootScope.spotBuyType === 'PDI'){
				html += '<li><a title="Copy Check List" href="javascript:void(0)" ng-click="spotBuyChecklist.copyChecklist(' + data + ')"><span class="icomoon-icon-copy  green" aria-hidden="true"></span>Copy Check List</a></li>';
			}
			html += '<li><a href="javascript:void(0)" ng-click="spotBuyChecklist.deleteItem(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
				html += '<li><a title="Upload Drawing" href="javascript:void(0)" ng-click="spotBuyChecklist.uploadDrawing(' + data + ')"><span class=" icomoon-icon-file-upload green" aria-hidden="true"></span>Upload Drawing</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		spotBuyChecklist.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		spotBuyChecklist.deleteItem = function (id) {
			if (id) {
				if ($window.confirm("Are you sure you want to delete ?")) {
					CallRestApi.deleteRest('checklists/' + id, function (response) {
						spotBuyChecklist.tableInstance.draw();
					});
				}
			}
		}

		spotBuyChecklist.copyChecklist = function (id) {
			if (id) {
				$scope.checkListId = id;
				$rootScope.errors = [];
				ngDialog.open({
					templateUrl: 'src/solidus/spot-buy-checklist/tmpl/copy-checklist-form.html',
					controller: 'CopyCheckListSpotBuySubCategoryFormCtrl',
					controllerAs: 'copyCheckListSpotBuySubCategoryForm',
					scope: $scope,
					width: '29%'
				});
			}
		}

		spotBuyChecklist.viewRevisionHistory = function (id) {
			$scope.checkListId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/checklist/tmpl/checklist-revision-history.html',
				controller: 'CheckListRevisionHistoryCtrl',
				controllerAs: 'checkListRevisionHistory',
				scope: $scope,
				width: '100%'
			});
		}

		spotBuyChecklist.viewDetail = function (id) {
			$scope.checklistId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy-checklist/tmpl/checklist-detail.html',
				controller: 'SpotBuyChecklistDetailCtrl',
				controllerAs: 'spotBuyChecklistDetail',
				scope: $scope,
				width: '100%'
			});
		}

		spotBuyChecklist.uploadDrawing = function(id) {
			$scope.checklistId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy-checklist/tmpl/upload-drawing.html',
				controller: 'UploadDrawingCtrl',
				controllerAs: 'uploadDrawingForm',
				scope: $scope,
				width: '29%'
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			spotBuyChecklist.tableInstance.draw();
		});

	});
