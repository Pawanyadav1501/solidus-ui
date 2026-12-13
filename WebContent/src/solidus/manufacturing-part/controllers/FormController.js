angular.module('Solidus.ManufacturingPart').controller('ManufacturingPartFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog) {
	
		var manufacturingPartForm = this;
		
		manufacturingPartForm.formData = {};

		if ($scope.manufacturingPartId) {
			CallRestApi.getRest('manufacturingparts/' + $scope.manufacturingPartId, function (response) {
				manufacturingPartForm.formData = response.data;
			}, 'manufacturingPartForm');
		}

		manufacturingPartForm.submit = function () {
			if ($scope.manufacturingPartId) {
				CallRestApi.putRest('manufacturingparts', manufacturingPartForm.formData, function (response) {
					ngDialog.close();
				}, null, 'manufacturingPartForm');
			} else {
				CallRestApi.postRest('manufacturingparts', manufacturingPartForm.formData, function (response) {
					ngDialog.close();
				}, 'manufacturingPartForm');
			}
		}
	});
