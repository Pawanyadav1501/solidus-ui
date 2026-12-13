angular.module('Solidus.OrganizationAdmin').controller('ReportNonConformanceListCtrl', function ($rootScope, $scope, CallRestApi, ngDialog, $route, $window, BASE_URL, Lightbox, $filter) {

	var reportNonConformanceList = this;
	reportNonConformanceList.nonConformanceReports = [];
	reportNonConformanceList.displayMessage = 'Loading..';

	if ($scope.factoryId) {
		reportNonConformanceList.nonConformanceReports = [];

		var fromDate = $filter('date')($scope.fromDate, 'dd-MM-yyyy');
		var tillDate = $filter('date')($scope.tillDate, 'dd-MM-yyyy');
		CallRestApi.getRest('reports?find=factoryWaiseNonConformanceReport&start=0&length=100&factoryId=' + $scope.factoryId
			+ '&fromDate=' + fromDate + '&tillDate=' + tillDate, function (response) {
				reportNonConformanceList.nonConformanceReports = response.data;
				if (reportNonConformanceList.nonConformanceReports.length === 0)
					reportNonConformanceList.displayMessage = 'No data found..';
			}, 'reportNonConformanceList');
	}

	reportNonConformanceList.viewNCDetail = function (id) {
		$scope.nonConformanceId = id;
		$rootScope.errors = [];
		ngDialog.open({
			templateUrl: 'src/solidus/non-conformance/tmpl/detail.html',
			controller: 'NonConformanceDetailCtrl',
			controllerAs: 'nonConformanceDetail',
			scope: $scope
		});
	}

});
