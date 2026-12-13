angular.module('Solidus.MaterialGroup').controller('MaterialGroupFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog) {

		var materialGroupForm = this;
		materialGroupForm.formData = {};
	
		if($scope.materialGroupId) {
			CallRestApi.getRest('materialgroups/' + $scope.materialGroupId, function(response) {
				materialGroupForm.formData = response.data;
			}, 'materialGroupForm');
		}
		
		materialGroupForm.submit = function() {
			if($scope.materialGroupId) {
				CallRestApi.putRest('materialgroups', materialGroupForm.formData, function(response) {
					ngDialog.close();
				}, null, 'materialGroupForm');
			} else {
				CallRestApi.postRest('materialgroups', materialGroupForm.formData, function(response) {
					ngDialog.close();
				}, 'materialGroupForm');
			}
		}
	});
