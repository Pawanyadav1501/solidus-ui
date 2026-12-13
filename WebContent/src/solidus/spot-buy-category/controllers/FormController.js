angular.module('Solidus.SpotBuyCategory').controller('SpotBuyCategoryFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route) {
	
		var spotBuyCategoryForm = this;
		spotBuyCategoryForm.formData = {};

		if ($scope.spotBuyCategoryId) {
			CallRestApi.getRest('spotbuycategories/' + $scope.spotBuyCategoryId, function (response) {
				spotBuyCategoryForm.formData.id = response.data.id;
				spotBuyCategoryForm.formData.name = response.data.name;
			}, 'spotBuyCategoryForm');
		}

		spotBuyCategoryForm.submit = function () {
			if ($scope.spotBuyCategoryId) {
				CallRestApi.putRest('spotbuycategories', spotBuyCategoryForm.formData, function (response) {
					ngDialog.close();
				}, null, 'spotBuyCategoryForm');
			} else {
				CallRestApi.postRest('spotbuycategories', spotBuyCategoryForm.formData, function (response) {
					ngDialog.close();
				}, 'spotBuyCategoryForm');
			}
		}

	});
