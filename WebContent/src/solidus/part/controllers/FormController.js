angular.module('Solidus.Part').controller('PartFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog) {

		var partForm = this;
		
		partForm.formData = { type: $scope.spotBuyType };
		partForm.partCategories = [];
		partForm.commodities = [];
		partForm.isUpdate = false;
		partForm.isSpotBuy = partForm.formData.type === 'SPOT_BUY';

		if ($scope.partId) {
			CallRestApi.getRest('parts/' + $scope.partId, function (response) {
				partForm.formData = response.data;
				partForm.partCategories.push(partForm.formData.partCategory);
				partForm.commodities.push(partForm.formData.commodity);
				partForm.isUpdate = true;
			}, 'partForm');
		} else if(partForm.isSpotBuy) {
			CallRestApi.getRest('partcategories?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
				partForm.partCategories = response.data.data;
			}, 'partForm');
			CallRestApi.getRest('commodities?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
				partForm.commodities = response.data.data;
			}, 'partForm');
		}

		partForm.submit = function () {
			if ($scope.partId) {
				CallRestApi.putRest('parts', partForm.formData, function (response) {
					ngDialog.close();
				}, null, 'partForm');
			} else {
				CallRestApi.postRest('parts', partForm.formData, function (response) {
					ngDialog.close();
				}, 'partForm');
			}
		}

	});
