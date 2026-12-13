angular.module('Solidus.IQC').controller('IQCApproveDeviationFormCtrl',
	function ($scope, CallRestApi, ngDialog) {

		var iqcApproveDeviationForm = this;

		iqcApproveDeviationForm.formData = { spotBuy: { id: $scope.spotBuyId } };
		iqcApproveDeviationForm.confirmationOptions = [ {value: true, label: 'Yes'}, {value: false, label: 'No'} ];

		iqcApproveDeviationForm.submit = function () {
			if (iqcApproveDeviationForm.formData.spotBuy.id && $scope.spotBuyApproveDeviationUrl) {
				CallRestApi.putRest($scope.spotBuyApproveDeviationUrl, iqcApproveDeviationForm.formData, function (response) {
					ngDialog.close();
				}, null, 'iqcApproveDeviationForm');
			}
		}

	});
