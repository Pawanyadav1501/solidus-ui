angular.module('Solidus.StageCategory').controller('StageCategoryFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route) {
		var stageCategoryForm = this;
		stageCategoryForm.stageCategory = {};
	
		if($scope.stageCategoryId) {
			CallRestApi.getRest('stagecategories/' + $scope.stageCategoryId, function(response) {
				stageCategoryForm.stageCategory.id = response.data.id;
				stageCategoryForm.stageCategory.name = response.data.name;
			}, 'stageCategoryForm');
		}
		
		stageCategoryForm.submit = function() {
			if($scope.stageCategoryId) {
				CallRestApi.putRest('stagecategories', stageCategoryForm.stageCategory, function(response) {
					ngDialog.close();
				}, null, 'stageCategoryForm');
			} else {
				CallRestApi.postRest('stagecategories', stageCategoryForm.stageCategory, function(response) {
					ngDialog.close();
				}, 'stageCategoryForm');
			}
		}
	});
