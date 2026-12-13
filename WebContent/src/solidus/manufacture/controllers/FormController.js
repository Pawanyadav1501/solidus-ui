angular.module('Solidus.Manufacture').controller('ManufactureFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog) {
	
		var manufactureForm = this;
		
		manufactureForm.formData = {};

		if ($scope.manufactureId) {
			CallRestApi.getRest('manufactures/' + $scope.manufactureId, function (response) {
				manufactureForm.formData = response.data;
			}, 'manufactureForm');
		}

		manufactureForm.submit = function () {
			if ($scope.manufactureId) {
				CallRestApi.putRest('manufactures', manufactureForm.formData, function (response) {
					ngDialog.close();
				}, null, 'manufactureForm');
			} else {
				CallRestApi.postRest('manufactures', manufactureForm.formData, function (response) {
					ngDialog.close();
				}, 'manufactureForm');
			}
		}
	});
