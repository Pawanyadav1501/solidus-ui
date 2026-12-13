angular.module('Solidus.OrganizationAdmin').controller('ReportDefectListCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, $window, BASE_URL, $routeParams, $location, Lightbox, $filter) {
	
		var reportDefectList = this;
		reportDefectList.defects = [];
		reportDefectList.displayMessage = 'Loading..';

		if ($scope.factoryId) {
			reportDefectList.defects = [];

			var fromDate = $filter('date')($scope.fromDate, 'dd-MM-yyyy');
			var tillDate = $filter('date')($scope.tillDate, 'dd-MM-yyyy');
			CallRestApi.getRest('reports?find=factoryWaiseDefcetReport&start=0&length=100&factoryId=' + $scope.factoryId
				+ '&fromDate=' + fromDate + '&tillDate=' + tillDate, function (response) {
					reportDefectList.defects = response.data;
					if(reportDefectList.defects.length === 0)
						reportDefectList.displayMessage = 'No data found..';
				}, 'reportDefectList');
		}

		reportDefectList.viewDefectDetail = function (id) {
			$scope.answerId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/inspection/tmpl/defect-detail.html',
				controller: 'DefectDetailCtrl',
				controllerAs: 'defectDetail',
				scope: $scope
			});
		}

	});
