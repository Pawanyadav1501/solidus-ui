angular.module('Solidus.IQC').controller('IQCApproveFormCtrl',
	function ($scope, CallRestApi, ngDialog) {

		var iqcApproveForm = this;

		iqcApproveForm.formData = { spotBuy: { id: $scope.spotBuyId } };
		iqcApproveForm.confirmationOptions = [ {value: true, label: 'Yes'}, {value: false, label: 'No'} ];

		iqcApproveForm.submit = function () {
			if (iqcApproveForm.formData.spotBuy.id && $scope.spotBuyApprovalUrl) {
				CallRestApi.putRest($scope.spotBuyApprovalUrl, iqcApproveForm.formData, function (response) {
					ngDialog.close();
				}, null, 'iqcApproveForm');
			}
		}

	});
