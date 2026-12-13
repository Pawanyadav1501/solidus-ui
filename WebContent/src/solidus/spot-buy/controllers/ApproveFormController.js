angular.module('Solidus.SpotBuy').controller('SpotBuyApproveFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog) {

		var spotBuyApproveForm = this;

		if($rootScope.spotBuyAction)
			$rootScope.spotBuyAction = null;

		spotBuyApproveForm.formData = { spotBuy: { id: $scope.spotBuyId } };

		spotBuyApproveForm.submit = function () {
			if (spotBuyApproveForm.formData.spotBuy.id && $scope.spotBuyApprovalUrl) {
				CallRestApi.putRest($scope.spotBuyApprovalUrl, spotBuyApproveForm.formData, function (response) {
					ngDialog.close();
				}, null, 'spotBuyApproveForm');
			}
		}

	});
