angular.module('Solidus.AuditChecklist').controller('AuditChecklistListCtrl',
	function ($rootScope, $scope, $filter, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi, $window, $route) {

		var auditChecklistList = this;
		auditChecklistList.auditType = 'PROCESS_AUDIT';
		$rootScope.auditType = 'PROCESS_AUDIT';

		auditChecklistList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("title").withTitle('Title').renderWith(titleHtml),
			DTColumnBuilder.newColumn("checkListRevision.revisionNumber").withTitle('Revision Number').renderWith(revisionHtml),
			DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("auditArea").withTitle('Audit Area').renderWith(nameHtml),
			DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml),
			DTColumnBuilder.newColumn("processAudit").withTitle('')
		]

		auditChecklistList.dtColumns[6].visible = false;
		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'checklists?getAllAuditChecklists', auditChecklistList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		auditChecklistList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			auditChecklistList.tableInstance = datatableObj;
		};

		auditChecklistList.searchTable = function (index, query) {
			$rootScope.errors = [];
			auditChecklistList.tableInstance.columns(index).search(query).draw();
		};

		auditChecklistList.updateProcessAuditSelection = function (value) {
			auditChecklistList.auditType = value;
			$rootScope.auditType = value;
			auditChecklistList.searchTable(6, value);
		};

		function nameHtml(data, type, full, meta) {
			if (data)
				return data.name;
			return '';
		}

		function dateHtml(data, type, full, meta) {
			if (data)
				return $filter('date')(new Date(full.createdOn), 'dd-MM-yyyy');
			else
				return '';
		}
		function titleHtml(data, type, full, meta) {
			return html = '<a title="View Details" href="javascript:void(0)" ng-click="auditChecklistList.viewDetail(' + full.id + ')">' + data + '</a>';
		}

		function revisionHtml(data, type, full, meta) {
			if (data)
				return html = '<a title="View Revision History" href="javascript:void(0)" ng-click="auditChecklistList.viewRevisionHistory(' + full.id + ')">' + data + '</a>';
			return '';
		}

		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			//html += '<li><a title="Copy Checklist" href="javascript:void(0)" ng-click="auditChecklistList.copyAuditCheckList('+data+')"><span class="icomoon-icon-copy  green" aria-hidden="true"></span>Copy Checklist</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="auditChecklistList.deleteCheckList(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		auditChecklistList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		auditChecklistList.deleteCheckList = function (id) {
			if (id) {
				if ($window.confirm("Are you sure you want to delete ?")) {
					CallRestApi.deleteRest('checklists/' + id, function (response) {
						auditChecklistList.tableInstance.draw();
					});
				}
			}
		}

   	auditChecklistList.copyAuditCheckList=function(id){
		 if(id){
			 $scope.checkListId=id;
			 $rootScope.errors =[];
	   		 ngDialog.open({
	   			templateUrl: 'src/solidus/audit-checklist/tmpl/copy-audit-checklist-form.html',
	   			controller:'CopyAuditCheckListFormCtrl',
	   			controllerAs:'copyAuditCheckListForm',
	   			scope: $scope,
	   			width: '30%'
	   			});
		 }
	 }
		auditChecklistList.viewRevisionHistory = function (id) {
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

		auditChecklistList.viewDetail = function (id) {
			$scope.checkListId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/checklist/tmpl/checklistdetail.html',
				controller: 'CheckListDetailCtrl',
				controllerAs: 'checkDetail',
				draggable: true,
				scope: $scope,
 			  width: '90%'
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			auditChecklistList.tableInstance.draw();
		});

	});
