angular.module('Solidus.EscalationConfiguration').controller('EscalationConfigurationListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, $route, CallRestApi) {

		var escalationConfigurationList = this;
		escalationConfigurationList.escalationType = 'NON_CONFORMANCE_ESCALATION';

		escalationConfigurationList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("escalationType"),
			DTColumnBuilder.newColumn("escalationTime").withTitle('Escalation Time'),
			DTColumnBuilder.newColumn("level").withTitle('Level'),
			DTColumnBuilder.newColumn("department").withTitle('Department').renderWith(nameHtml),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		var order = [0, 'desc'];
		escalationConfigurationList.dtColumns[1].visible = false;
		
		DatatableService.createOTable(this, 'escalationconfigurations', escalationConfigurationList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		escalationConfigurationList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			escalationConfigurationList.tableInstance = datatableObj;
		};
		
		escalationConfigurationList.levelSearchQuery = '';
		escalationConfigurationList.departmentSearchQuery = '';

		escalationConfigurationList.levelSearchTable = function () {
			var query = escalationConfigurationList.levelSearchQuery;
			escalationConfigurationList.tableInstance.columns(3).search(query).draw();
		};
		
		escalationConfigurationList.departmentSearchTable = function () {
			var query = escalationConfigurationList.departmentSearchQuery;
			escalationConfigurationList.tableInstance.columns(4).search(query).draw();
		};

		escalationConfigurationList.updateEscalationTypeSelection = function(value) {
			escalationConfigurationList.escalationType = value;
			escalationConfigurationList.tableInstance.columns(1).search(value).draw();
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
			html += '<li><a href="javascript:void(0)" ng-click="escalationConfigurationList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="escalationConfigurationList.deleteEscalationConfiguration(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		escalationConfigurationList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		escalationConfigurationList.deleteEscalationConfiguration = function (id) {
			if (id) {
				if ($window.confirm("Are you sure you want to delete ?")) {
					CallRestApi.deleteRest('escalationconfigurations/' + id, function (response) {
						escalationConfigurationList.tableInstance.draw();
					});
				}
			}
		}

		escalationConfigurationList.saveOrUpdate = function (id) {
			$scope.escalationConfigurationId = id;
			$scope.escalationType = escalationConfigurationList.escalationType;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/escalation-configuration/tmpl/form.html?key=vvvvv',
				controller: 'EscalationConfigurationFormCtrl',
				controllerAs: 'escalationConfigurationForm',
				scope: $scope,
				width: '35%'
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			escalationConfigurationList.tableInstance.draw();
		});

	});
