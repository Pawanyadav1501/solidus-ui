angular.module('Solidus.Escalation').controller('MyEscalationListCtrl',
	function ($rootScope, DatatableService, DTColumnBuilder, DTOptionsBuilder, CallRestApi, $filter, $scope, $compile, ngDialog) {

		var myEscalationList = this;

		myEscalationList.maxDate = new Date();

		myEscalationList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('S. No.'),
			DTColumnBuilder.newColumn("activity").withTitle('Activity'),
			DTColumnBuilder.newColumn("escelatedOn").withTitle('Escalated On').renderWith(escelatedDateHtml),
			DTColumnBuilder.newColumn("escelatedFor").withTitle('Escalated Level').renderWith(escelatedForHtml),
			DTColumnBuilder.newColumn("id").withTitle('Actions').renderWith(actionsHtml)
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'escalations?get=myEscalations', myEscalationList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		myEscalationList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			myEscalationList.tableInstance = datatableObj;
		};

		myEscalationList.activitySearchQuery = '';

		$scope.$watch('myEscalationList.escalatedOn', function (newDate) {
			if (newDate) {
				var query = $filter('date')(new Date(newDate), 'dd-MM-yyyy');
				myEscalationList.tableInstance.columns(2).search(query).draw();
			} else {
				myEscalationList.tableInstance.columns(2).search('').draw();
			}
		}, false);

		myEscalationList.activitySearchTable = function () {
			var query = myEscalationList.activitySearchQuery;
			myEscalationList.tableInstance.columns(1).search(query).draw();
		};

		myEscalationList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		function actionsHtml(data, type, full, meta) {
			if (full.nonConformance)
				return '<a href="javascript:void(0)" ng-click="myEscalationList.ncDetail(' + full.nonConformance.id + ')">View NC Details</a>';
			else if (full.answer)
				return '<a href="javascript:void(0)" ng-click="myEscalationList.defectDetail(' + full.answer.id + ')">View Defect Details</a>';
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

		myEscalationList.ncDetail = function (id) {
			$scope.nonConformanceId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/non-conformance/tmpl/detail.html',
				controller: 'NonConformanceDetailCtrl',
				controllerAs: 'nonConformanceDetail',
				scope: $scope
			});
		}
    
		myEscalationList.defectDetail = function (id) {
			$scope.answerId = id;
			ngDialog.open({
				templateUrl: 'src/solidus/inspection/tmpl/defect-detail.html',
				controller: 'DefectDetailCtrl',
				controllerAs: 'defectDetail',
				scope: $scope
			});
		}

	});
