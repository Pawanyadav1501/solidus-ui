angular.module('Solidus.Item').controller('ItemFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog) {

		var itemForm = this;
		
		itemForm.formData = { };
		itemForm.partCategories = [];
		itemForm.productRatings = [];
		itemForm.commodities = [];
		itemForm.productLines = [];
		itemForm.manufacturingParts = [];
		itemForm.manufactures = [];
		itemForm.isUpdate = false;

		CallRestApi.getRest('partcategories?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
			itemForm.partCategories = response.data.data;
			if(itemForm.partCategories.length === 1)
				itemForm.formData.partCategory = itemForm.partCategories[0];
		}, 'itemForm');
		CallRestApi.getRest('productratings?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
			itemForm.productRatings = response.data.data;
			if(itemForm.productRatings.length === 1)
				itemForm.formData.productRating = itemForm.productRatings[0];
		}, 'itemForm');
		CallRestApi.getRest('commodities?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
			itemForm.commodities = response.data.data;
			if(itemForm.commodities.length === 1)
				itemForm.formData.commodity = itemForm.commodities[0];
		}, 'itemForm');
		CallRestApi.getRest('productlines?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
			itemForm.productLines = response.data.data;
			if(itemForm.productLines.length === 1)
				itemForm.formData.productLine = itemForm.productLines[0];
		}, 'itemForm');
		CallRestApi.getRest('manufacturingparts?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
			itemForm.manufacturingParts = response.data.data;
			if(itemForm.manufacturingParts.length === 1)
				itemForm.formData.manufacturingPart = itemForm.manufacturingParts[0];
		}, 'itemForm');
		CallRestApi.getRest('manufactures?start=0&length=3000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
			itemForm.manufactures = response.data.data;
			angular.forEach(itemForm.manufactures, function(value, index){
				if(value.vendorCode)
					value.name += ' - ' + value.vendorCode;
			});
			if(itemForm.manufactures.length === 1)
				itemForm.formData.manufacture = itemForm.manufactures[0];
		}, 'itemForm');

		if ($scope.itemId) {
			CallRestApi.getRest('items/' + $scope.itemId, function (response) {
				itemForm.formData = response.data;
				itemForm.isUpdate = true;
			}, 'itemForm');
		}

		itemForm.submit = function () {
			if ($scope.itemId) {
				CallRestApi.putRest('items', itemForm.formData, function (response) {
					ngDialog.close();
				}, null, 'itemForm');
			} else {
				CallRestApi.postRest('items', itemForm.formData, function (response) {
					ngDialog.close();
				}, 'itemForm');
			}
		}

	});
