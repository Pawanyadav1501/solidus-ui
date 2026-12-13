angular.module('Solidus.IQC').controller('IQCRejectFormCtrl',
	function ($scope, CallRestApi, ngDialog) {

		var iqcRejectForm = this;

		iqcRejectForm.formData = { spotBuy: { id: $scope.spotBuyId } };
		iqcRejectForm.confirmationOptions = [ {value: true, label: 'Yes'}, {value: false, label: 'No'} ];

		CallRestApi.getRest('spotbuydefects/forinspections?spotBuyType=IQC&start=0&length=100', function (response) {
			iqcRejectForm.defects = response.data;
		}, 'iqcRejectForm');

		iqcRejectForm.submit = function () {
			if (iqcRejectForm.formData.spotBuy.id && $scope.spotBuyRejectionUrl) {
				CallRestApi.putRest($scope.spotBuyRejectionUrl, iqcRejectForm.formData, function (response) {
					ngDialog.close();
				}, null, 'iqcRejectForm');
			}
		}

	});
