angular.module('Solidus.SAP').controller('SAPDetailCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog) {

		var sapDetail = this;
		sapDetail.data = {};

		if ($scope.sapId) {
			CallRestApi.getRest('saps/' + $scope.sapId, function (response) {
				sapDetail.data = response.data;
			}, 'sapDetail');
		}

	});
