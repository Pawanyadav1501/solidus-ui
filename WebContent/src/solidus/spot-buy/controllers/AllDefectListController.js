angular.module('Solidus.SpotBuy').controller('AllSpotBuyDefectListCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, $window, BASE_URL, $routeParams, $location, Lightbox, $filter) {

		var allSpotBuyDefectList = this;
		
		allSpotBuyDefectList.defects = {};

		if ($scope.checklistId) {
			CallRestApi.getRest('spotbuyanswers?start=0&length=10&getDefectsByChecklist&checklistId=' + $scope.checklistId, function (response) {
				angular.forEach(response.data.data, function (value, index) {
					value.imageUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + value.path;
				});
				allSpotBuyDefectList.defects = response.data.data;
			});
		}

		allSpotBuyDefectList.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

	});
