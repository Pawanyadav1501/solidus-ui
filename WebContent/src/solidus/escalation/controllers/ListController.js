angular.module('Solidus.Escalation').controller('EscalationListCtrl',
	function ($rootScope, DatatableService, DTColumnBuilder, DTOptionsBuilder, CallRestApi, $filter, $scope, $compile, ngDialog) {

		var escalationList = this;

		escalationList.maxDate = new Date();

		escalationList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('S. No.'),
			DTColumnBuilder.newColumn("activity").withTitle('Activity'),
			DTColumnBuilder.newColumn("escelatedOn").withTitle('Escalated On').renderWith(escelatedDateHtml),
			DTColumnBuilder.newColumn("escelatedFor").withTitle('Escalated For').renderWith(escelatedForHtml),
			DTColumnBuilder.newColumn("id").withTitle('Actions').renderWith(actionsHtml),
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'escalations', escalationList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		escalationList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			escalationList.tableInstance = datatableObj;
		};

		escalationList.activitySearchQuery = '';

		$scope.$watch('escalationList.escalatedOn', function (newDate) {
			if (newDate) {
				var query = $filter('date')(new Date(newDate), 'dd-MM-yyyy');
				escalationList.tableInstance.columns(2).search(query).draw();
			} else {
				escalationList.tableInstance.columns(2).search('').draw();
			}
		}, false);

		escalationList.activitySearchTable = function () {
			var query = escalationList.activitySearchQuery;
			escalationList.tableInstance.columns(1).search(query).draw();
		};

		escalationList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		function actionsHtml(data, type, full, meta) {
			if (full.nonConformance)
				return '<a href="javascript:void(0)" ng-click="escalationList.ncDetail(' + full.nonConformance.id + ')">View NC Details</a>';
			else if (full.answer)
				return '<a href="javascript:void(0)" ng-click="escalationList.defectDetail(' + full.answer.id + ')">View Defect Details</a>';
			else
				return '';
		}

		function escelatedForHtml(data, type, full, meta) {
			if (data) {
				return data.escalationConfiguration.level;
			}
			return '';
		}

		function escelatedDateHtml(data, type, full, meta) {
			if (data) {
				return $filter('date')(new Date(data), "dd-MM-yyyy");
			}
			return '';
		}

		escalationList.ncDetail = function (id) {
			$scope.nonConformanceId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/non-conformance/tmpl/detail.html',
				controller: 'NonConformanceDetailCtrl',
				controllerAs: 'nonConformanceDetail',
				scope: $scope
			});
		}

		escalationList.defectDetail = function (id) {
			$scope.answerId = id;
			ngDialog.open({
				templateUrl: 'src/solidus/inspection/tmpl/defect-detail.html',
				controller: 'DefectDetailCtrl',
				controllerAs: 'defectDetail',
				scope: $scope
			});
		}
    
	});
