angular.module('Solidus.ProductLine').controller('ProductLineFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog) {

		var productLineForm = this;
		productLineForm.formData = {};

		if ($scope.productLineId) {
			CallRestApi.getRest('productlines/' + $scope.productLineId, function (response) {
				productLineForm.formData = response.data;
			}, 'productLineForm');
		}

		productLineForm.submit = function () {
			if ($scope.productLineId) {
				CallRestApi.putRest('productlines', productLineForm.formData, function (response) {
					ngDialog.close();
				}, null, 'productLineForm');
			} else {
				CallRestApi.postRest('productlines', productLineForm.formData, function (response) {
					ngDialog.close();
				}, 'productLineForm');
			}
		}
	});
