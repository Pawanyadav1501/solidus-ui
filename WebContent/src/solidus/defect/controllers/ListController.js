angular.module('Solidus.Defect').controller('DefectListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, $route, CallRestApi) {

		var defectList = this;
		
		defectList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("name").withTitle('Defect'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		var order=[0, 'desc'];

		DatatableService.createOTable(this, 'defects', defectList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		defectList.dtInstanceCallback = function(dtInstance) {
			var datatableObj = dtInstance.DataTable;
			defectList.tableInstance = datatableObj;
		};
		
		defectList.nameSearchQuery = '';

		defectList.nameSearchTable = function() {
			var query = defectList.nameSearchQuery;
			defectList.tableInstance.columns(1).search(query).draw();
		};

		function nameHtml(data, type, full, meta) {
			if(data)
				return data.name;
			return '';
		}
		
		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop2">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="defectList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="defectList.deleteDefect('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		defectList.dtOptions.withOption('fnRowCallback', function(nRow) {
			$compile(nRow)($scope);
		});

		defectList.saveOrUpdate = function(id) {
			$scope.defectId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/defect/tmpl/form.html',
				controller: 'DefectFormCtrl',
				controllerAs: 'defectForm',
				scope: $scope,
				width: '35%'
			});
		}

		defectList.deleteDefect = function(id) {
			if(id) {
				if($window.confirm("Are you sure you want to delete?")) {
					CallRestApi.deleteRest('defects/' + id, function(response) {
						defectList.tableInstance.draw();
					});
				}
			}
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			defectList.tableInstance.draw();
		});

	});
