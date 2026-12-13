angular.module('Solidus.SpotBuyRequest').controller('SpotBuyRequestRejectFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog) {

		var spotBuyRequestRejectForm = this;

		if($rootScope.spotBuyRequestAction)
			$rootScope.spotBuyRequestAction = null;

		spotBuyRequestRejectForm.formData = { spotBuyRequest: { id: $scope.spotBuyRequestId } };

		CallRestApi.getRest('spotbuydefects/forrequests?start=0&length=100', function (response) {
			spotBuyRequestRejectForm.defects = response.data;
		}, 'spotBuyRequestRejectForm');

		spotBuyRequestRejectForm.submit = function () {
			if (spotBuyRequestRejectForm.formData.spotBuyRequest.id && $scope.spotBuyRequestRejectionUrl) {
				CallRestApi.putRest($scope.spotBuyRequestRejectionUrl, spotBuyRequestRejectForm.formData, function (response) {
					ngDialog.close();
				}, null, 'spotBuyRequestRejectForm');
			}
		}

	});
