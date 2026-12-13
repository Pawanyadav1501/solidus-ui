angular.module('Solidus.SAP').controller('SAPFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog) {

		var sapForm = this;
		sapForm.formData = {};
		sapForm.maxDate = new Date();
	
		if($scope.sapId) {
			CallRestApi.getRest('saps/' + $scope.sapId, function(response) {
				sapForm.formData = response.data;
			}, 'sapForm');
		}
		
		sapForm.submit = function() {
			if($scope.sapId) {
				CallRestApi.putRest('saps', sapForm.formData, function(response) {
					ngDialog.close();
				}, null, 'sapForm');
			} else {
				CallRestApi.postRest('saps', sapForm.formData, function(response) {
					ngDialog.close();
				}, 'sapForm');
			}
		}
	});
