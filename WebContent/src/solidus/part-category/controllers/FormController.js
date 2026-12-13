angular.module('Solidus.PartCategory').controller('PartCategoryFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route) {
	
		var partCategoryForm = this;
		
		partCategoryForm.formData = {};

		if ($scope.partCategoryId) {
			CallRestApi.getRest('partcategories/' + $scope.partCategoryId, function (response) {
				partCategoryForm.formData = response.data;
			}, 'partCategoryForm');
		}

		partCategoryForm.submit = function () {
			if ($scope.partCategoryId) {
				CallRestApi.putRest('partcategories', partCategoryForm.formData, function (response) {
					ngDialog.close();
				}, null, 'partCategoryForm');
			} else {
				CallRestApi.postRest('partcategories', partCategoryForm.formData, function (response) {
					ngDialog.close();
				}, 'partCategoryForm');
			}
		}
	});
