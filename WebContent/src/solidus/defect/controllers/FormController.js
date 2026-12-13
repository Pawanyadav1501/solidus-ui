angular.module('Solidus.Defect').controller('DefectFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route) {
		var defectForm = this;
		defectForm.defect = {};
	
		if($scope.defectId) {
			CallRestApi.getRest('defects/' + $scope.defectId, function(response) {
				defectForm.defect.id = response.data.id;
				defectForm.defect.name = response.data.name;
			}, 'defectForm');
		}
		
		defectForm.submit = function() {
			if($scope.defectId) {
				CallRestApi.putRest('defects', defectForm.defect, function(response) {
					ngDialog.close();
				}, null, 'defectForm');
			} else {
				CallRestApi.postRest('defects', defectForm.defect, function(response) {
					ngDialog.close();
				}, 'defectForm');
			}
		}
	});
