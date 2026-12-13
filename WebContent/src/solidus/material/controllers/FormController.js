angular.module('Solidus.Material').controller('MaterialFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog) {

		var materialForm = this;
		materialForm.formData = {};
		materialForm.materialGroups = [];
		materialForm.isUpdate = false;
	
		if($scope.materialId) {
			CallRestApi.getRest('materials/' + $scope.materialId, function(response) {
				materialForm.formData = response.data;
				materialForm.materialGroups.push(materialForm.formData.materialGroup);
				materialForm.isUpdate = true;
			}, 'materialForm');
		} else {
			CallRestApi.getRest('materialgroups?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
				materialForm.materialGroups = response.data.data;
				if(materialForm.materialGroups.length === 1)
					materialForm.formData.materialGroup = materialForm.materialGroups[0];
			}, 'materialForm');
		}
		
		materialForm.submit = function() {
			if($scope.materialId) {
				CallRestApi.putRest('materials', materialForm.formData, function(response) {
					ngDialog.close();
				}, null, 'materialForm');
			} else {
				CallRestApi.postRest('materials', materialForm.formData, function(response) {
					ngDialog.close();
				}, 'materialForm');
			}
		}
	});
