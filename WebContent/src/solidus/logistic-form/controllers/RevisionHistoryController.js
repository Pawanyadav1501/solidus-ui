angular.module('Solidus.LogisticForm').controller('LogisticFormRevisionHistoryCtrl',
	function ($rootScope, $scope, CallRestApi, $filter) {

		var logisticFormRevisionHistory = this;
		logisticFormRevisionHistory.data = {};

		if ($scope.formId) {
			CallRestApi.getRest('forms?start=0&length=100&getRevisionHistory&formId=' + $scope.formId, function (response) {
				angular.forEach(response.data, function (value, index) {
					value.revisionDate = $filter('date')(new Date(value.revisionDate), 'dd-MM-yyyy');
				});
				logisticFormRevisionHistory.data = response.data;
			});
		}
	});


