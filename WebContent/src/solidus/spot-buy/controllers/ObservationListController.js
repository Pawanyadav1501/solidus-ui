angular.module('Solidus.SpotBuy').controller('ObservationListCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, $window, BASE_URL, $routeParams, $location, Lightbox, $filter) {

		var observationList = this;
		
		observationList.observations = {};
		observationList.imgPrefix = BASE_URL + 'files?start=0&length=100&fileKey=';

		if ($scope.observations)
			observationList.observations = $scope.observations;

		observationList.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

	});
