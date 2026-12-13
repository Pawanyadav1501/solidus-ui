angular.module('Solidus.SpotBuySubCategory').controller('SpotBuySubCategoryFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, UtilsService, ENVIRONMENT_TYPE) {

		var spotBuySubCategoryForm = this;
		spotBuySubCategoryForm.formData = { type: $scope.spotBuyType };
		spotBuySubCategoryForm.materialGroups = [];
		spotBuySubCategoryForm.materials = [];

		if ($scope.spotBuySubCategoryId) {
			CallRestApi.getRest('spotbuysubcategories/' + $scope.spotBuySubCategoryId, function (response) {
				spotBuySubCategoryForm.formData = response.data;
				if (spotBuySubCategoryForm.formData.material) {
					spotBuySubCategoryForm.materials.push(spotBuySubCategoryForm.formData.material);
					spotBuySubCategoryForm.materialGroup = spotBuySubCategoryForm.formData.material.materialGroup;
					spotBuySubCategoryForm.materialGroups.push(spotBuySubCategoryForm.formData.material.materialGroup);
				}
				if (spotBuySubCategoryForm.formData.materialGroup) {
					spotBuySubCategoryForm.materialGroups.push(spotBuySubCategoryForm.formData.materialGroup);
					spotBuySubCategoryForm.materialGroup = spotBuySubCategoryForm.formData.materialGroup;
				}
				spotBuySubCategoryForm.isUpdate = true;
			}, 'spotBuySubCategoryForm');
		} else if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous) {
			CallRestApi.getRest('materialgroups?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
				spotBuySubCategoryForm.materialGroups = response.data.data;
				if(spotBuySubCategoryForm.materialGroups.length === 1) {
					spotBuySubCategoryForm.materialGroup = spotBuySubCategoryForm.materialGroups[0];
					spotBuySubCategoryForm.onMaterialGroupChange();
				}
			}, 'spotBuySubCategoryForm');
		}

		spotBuySubCategoryForm.onMaterialGroupChange = function() {
			if (UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorLuminous) {
				CallRestApi.getRest('materials?getByMaterialGroup&start=0&length=1000&materialGroupId=' + spotBuySubCategoryForm.materialGroup.id, function (response) {
					spotBuySubCategoryForm.materials = response.data;
					if(spotBuySubCategoryForm.materials.length === 1)
						spotBuySubCategoryForm.formData.material = spotBuySubCategoryForm.materials[0];
				}, 'spotBuySubCategoryForm');
			}
		}

		spotBuySubCategoryForm.submit = function () {
			if ($scope.spotBuySubCategoryId) {
				CallRestApi.putRest('spotbuysubcategories', spotBuySubCategoryForm.formData, function (response) {
					ngDialog.close();
				}, null, 'spotBuySubCategoryForm');
			} else {
				CallRestApi.postRest('spotbuysubcategories', spotBuySubCategoryForm.formData, function (response) {
					ngDialog.close();
				}, 'spotBuySubCategoryForm');
			}
		}

	});
