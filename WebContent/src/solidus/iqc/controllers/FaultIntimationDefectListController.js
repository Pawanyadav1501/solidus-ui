angular.module('Solidus.IQC').controller('IQCFaultIntimationDefectListCtrl',
	function ($rootScope, $scope, CallRestApi, BASE_URL, ngDialog, Lightbox) {

		var iqcFaultIntimationDefectList = this;
		if ($scope.faultIntimationId) {
			CallRestApi.getRest('faultintimations?start=0&length=10&getFaultIntimationDefectsByFins&id=' + $scope.faultIntimationId, function (response) {
				
				angular.forEach(response.data, function (value) {
						value.imageUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + value.path;
				});
				
				iqcFaultIntimationDefectList.defects = response.data;
			});
		}
		
		iqcFaultIntimationDefectList.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

});
