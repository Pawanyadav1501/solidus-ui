angular.module('Solidus.DefectTeam').controller('DefectTeamListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, $route, CallRestApi) {

		var defectTeamList = this;

		defectTeamList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("name").withTitle('Name'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'defectteams', defectTeamList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		defectTeamList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			defectTeamList.tableInstance = datatableObj;
		};
		defectTeamList.nameSearchQuery = '';

		defectTeamList.nameSearchTable = function () {
			var query = defectTeamList.nameSearchQuery;
			defectTeamList.tableInstance.columns(1).search(query).draw();
		};

		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop2">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="defectTeamList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="defectTeamList.deleteDefectTeam(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		defectTeamList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		defectTeamList.deleteDefectTeam = function (id) {
			if (id) {
				if ($window.confirm("Are you sure you want to delete ?")) {
					CallRestApi.deleteRest('defectteams/' + id, function (response) {
						defectTeamList.tableInstance.draw();
					});
				}
			}
		}

		defectTeamList.saveOrUpdate = function (id) {
			$scope.defectTeamId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/defect-team/tmpl/form.html',
				controller: 'DefectTeamFormCtrl',
				controllerAs: 'defectTeamForm',
				scope: $scope,
				width: '35%'
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			defectTeamList.tableInstance.draw();
		});

	});
