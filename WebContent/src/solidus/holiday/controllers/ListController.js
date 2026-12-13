angular.module('Solidus.Holiday').controller('HolidayListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder,$filter, ngDialog, $compile, $window, $route, CallRestApi) {

		var holidayList = this;
		
		holidayList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("date").withTitle('Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("note").withTitle('Note'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		var order=[0, 'desc'];

		DatatableService.createOTable(this, 'holidays', holidayList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		holidayList.dtInstanceCallback = function(dtInstance) {
			var datatableObj = dtInstance.DataTable;
			holidayList.tableInstance = datatableObj;
		};
		
		holidayList.dateSearchQuery = '';

		$scope.$watch('holidayList.date', function(newDate) {
			if(newDate){
				var query=$filter('date')(new Date(newDate), 'dd-MM-yyyy');
				holidayList.tableInstance.columns(1).search(query).draw();
			}else{
				holidayList.tableInstance.columns(1).search('').draw();
			}
		}, false);

		function dateHtml(data, type, full, meta) {
			if(data)
				return $filter('date')(new Date(data), 'dd-MM-yyyy');
			return '';
		}
		
		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop2">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="holidayList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="holidayList.deleteDefect('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		holidayList.dtOptions.withOption('fnRowCallback', function(nRow) {
			$compile(nRow)($scope);
		});

		holidayList.saveOrUpdate = function(id) {
			$scope.holidayId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/holiday/tmpl/form.html',
				controller: 'HolidayFormCtrl',
				controllerAs: 'holidayForm',
				scope: $scope,
				width: '35%'
			});
		}

		holidayList.deleteDefect = function(id) {
			if(id) {
				if($window.confirm("Are you sure you want to delete?")) {
					CallRestApi.deleteRest('holidays/' + id, function(response) {
						holidayList.tableInstance.draw();
					});
				}
			}
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			holidayList.tableInstance.draw();
		});

	});
