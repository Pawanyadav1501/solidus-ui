angular.module('Solidus.EscalationEmailTemplate').controller('EscalationEmailTemplateListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, $route, CallRestApi) {

		var escalationEmailTemplateList = this;
		escalationEmailTemplateList.escalationType = 'NON_CONFORMANCE_ESCALATION';

		escalationEmailTemplateList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("escalationConfiguration.escalationType"),
			DTColumnBuilder.newColumn("subject").withTitle('Subject'),
			DTColumnBuilder.newColumn("escalationConfiguration.level").withTitle('Escalation Level'),
			DTColumnBuilder.newColumn("escalationConfiguration.department").withTitle('Department').renderWith(nameHtml),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		var order = [0, 'desc'];
		escalationEmailTemplateList.dtColumns[1].visible = false;
		
		DatatableService.createOTable(this, 'escalationemailtemplates', escalationEmailTemplateList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		escalationEmailTemplateList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			escalationEmailTemplateList.tableInstance = datatableObj;
		};
		escalationEmailTemplateList.nameSearchQuery = '';
		escalationEmailTemplateList.levelSearchQuery = '';
		escalationEmailTemplateList.departmentSearchQuery = '';

		escalationEmailTemplateList.nameSearchTable = function () {
			var query = escalationEmailTemplateList.nameSearchQuery;
			escalationEmailTemplateList.tableInstance.columns(2).search(query).draw();
		};
		escalationEmailTemplateList.levelSearchTable = function () {
			var query = escalationEmailTemplateList.levelSearchQuery;
			escalationEmailTemplateList.tableInstance.columns(3).search(query).draw();
		};
		
		escalationEmailTemplateList.departmentSearchTable = function () {
			var query = escalationEmailTemplateList.departmentSearchQuery;
			escalationEmailTemplateList.tableInstance.columns(4).search(query).draw();
		};

		escalationEmailTemplateList.updateEscalationTypeSelection = function(value) {
			escalationEmailTemplateList.escalationType = value;
			escalationEmailTemplateList.tableInstance.columns(1).search(value).draw();
		};
		
		function nameHtml(data, type, full, meta) {
 			if (data)
 				return data.name;
 			return '';
 		}
    	 
		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop2">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="escalationEmailTemplateList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="escalationEmailTemplateList.deleteEscalationEmailTemplate(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		escalationEmailTemplateList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		escalationEmailTemplateList.deleteEscalationEmailTemplate = function (id) {
			if (id) {
				if ($window.confirm("Are you sure you want to delete ?")) {
					CallRestApi.deleteRest('escalationemailtemplates/' + id, function (response) {
						escalationEmailTemplateList.tableInstance.draw();
					});
				}
			}
		}

		escalationEmailTemplateList.saveOrUpdate = function (id) {
			$scope.escalationEmailTemplateId = id;
			$scope.escalationType = escalationEmailTemplateList.escalationType;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/escalation-email-template/tmpl/form.html?key=vvvvv',
				controller: 'EscalationEmailTemplateFormCtrl',
				controllerAs: 'escalationEmailTemplateForm',
				scope: $scope,
				width: '35%'
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			escalationEmailTemplateList.tableInstance.draw();
		});

	});
