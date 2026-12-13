angular.module('Solidus.SpotBuy').controller('SpotBuyDefectDetailCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, $window, BASE_URL, $routeParams, $location, Lightbox, $filter) {
	
		var spotBuyDefectDetail = this;
		
		spotBuyDefectDetail.defect = {};
		spotBuyDefectDetail.observation = [];

		if ($scope.spotBuyAnswerId) {
			CallRestApi.getRest('spotbuyanswers/' + $scope.spotBuyAnswerId, function (response) {
				if(response.data.observations){
					angular.forEach(response.data.observations, function (value) {
						spotBuyDefectDetail.observation .push(value.observation);
				    });
				}
				if(response.data.path)	
					response.data.imageUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + response.data.path;
				spotBuyDefectDetail.defect = response.data;
			}, 'spotBuyDefectDetail');
		}

		spotBuyDefectDetail.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

	});
