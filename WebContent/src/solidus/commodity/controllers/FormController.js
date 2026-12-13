angular.module('Solidus.Commodity').controller('CommodityFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route) {
	
		var commodityForm = this;
		
		commodityForm.formData = {};

		if ($scope.commodityId) {
			CallRestApi.getRest('commodities/' + $scope.commodityId, function (response) {
				commodityForm.formData = response.data;
			}, 'commodityForm');
		}

		commodityForm.submit = function () {
			if ($scope.commodityId) {
				CallRestApi.putRest('commodities', commodityForm.formData, function (response) {
					ngDialog.close();
				}, null, 'commodityForm');
			} else {
				CallRestApi.postRest('commodities', commodityForm.formData, function (response) {
					ngDialog.close();
				}, 'commodityForm');
			}
		}
	});
