angular.module('Solidus.IQC').controller('PreIQCChoiceFormCtrl',
	function ($scope,ngDialog,$rootScope,CallRestApi,$location,$window,$routeParams,$route) {

		var preIQCChoiceForm=this;
		$rootScope.errors = [];
		preIQCChoiceForm.categories = $scope.categories;
		preIQCChoiceForm.formData = { referenceNumber: $scope.referenceNumber };

		preIQCChoiceForm.submit = function() {
			if ($scope.iqcId) {
				if (preIQCChoiceForm.formData.category.id) {
					CallRestApi.getRest('iqcs/' + $scope.iqcId + '?getFor=continueIQCWithChoice&categoryId=' + preIQCChoiceForm.formData.category.id, function (response) {
						ngDialog.close();
						var url = '/iqcs/' + response.data.checklistId + '/' + $scope.iqcId + '/' + null + '/' + response.data.categoryInspectionId;
						$location.path(url);
					}, 'preIQCChoiceForm');
				}
			} else {
				CallRestApi.putRest('iqcs?operation=SAPIQCWithChoice', preIQCChoiceForm.formData, function(response) {
					ngDialog.close();
					var url = '/iqcs/' + response.data.checklistId + '/' + response.data.id + '/' + null + '/' + response.data.categoryInspectionId;
					$location.path(url);
				}, null, 'preIQCChoiceForm');
			}
		}

	});
