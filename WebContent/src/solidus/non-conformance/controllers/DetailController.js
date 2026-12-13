angular.module('Solidus.NonConformance').controller('NonConformanceDetailCtrl',
	function ($rootScope, $scope, CallRestApi, BASE_URL, Lightbox) {

		var nonConformanceDetail = this;
		nonConformanceDetail.nonConformance = {}

		if ($scope.nonConformanceId) {
			CallRestApi.getRest('nonconformances/' + $scope.nonConformanceId, function (response) {
				nonConformanceDetail.nonConformance = response.data;
				if (nonConformanceDetail.nonConformance.answer.path)
					nonConformanceDetail.nonConformance.imgPath = BASE_URL + 'files?start=0&length=100&fileKey=' + nonConformanceDetail.nonConformance.answer.path;
			}, 'nonConformanceDetail');
		}

		nonConformanceDetail.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

	});
