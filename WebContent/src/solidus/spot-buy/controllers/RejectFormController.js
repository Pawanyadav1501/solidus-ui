angular.module('Solidus.SpotBuy').controller('SpotBuyRejectFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog) {

		var spotBuyRejectForm = this;
		
		if($rootScope.spotBuyAction)
			$rootScope.spotBuyAction = null;

		spotBuyRejectForm.formData = { spotBuy: { id: $scope.spotBuyId } };

		CallRestApi.getRest('spotbuydefects/forinspections?spotBuyType=SPOT_BUY&start=0&length=100', function (response) {
			spotBuyRejectForm.defects = response.data;
		}, 'spotBuyRejectForm');

		spotBuyRejectForm.submit = function () {
			if (spotBuyRejectForm.formData.spotBuy.id && $scope.spotBuyRejectionUrl) {
				CallRestApi.putRest($scope.spotBuyRejectionUrl, spotBuyRejectForm.formData, function (response) {
					ngDialog.close();
				}, null, 'spotBuyRejectForm');
			}
		}

	});
