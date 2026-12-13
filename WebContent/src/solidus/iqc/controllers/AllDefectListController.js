angular.module('Solidus.IQC').controller('IQCDefectListCtrl',
	function ($rootScope, $scope, CallRestApi, BASE_URL, ngDialog, Lightbox) {

		var iqcDefectList = this;
		iqcDefectList.defects = [];

		if ($scope.spotBuyId) {
			CallRestApi.getRest('spotbuyanswers?start=0&length=10&getDefectsBySpotBuy&spotBuyId=' + $scope.spotBuyId, function (response) {
				angular.forEach(response.data, function (value, index) {
					if (value.path)
						value.imageUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + value.path;
				});
				iqcDefectList.defects = response.data;
			});
		}

		iqcDefectList.viewObservationsList = function (index) {
			$scope.observations = iqcDefectList.defects[index].observations;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/observation-list.html',
				controller: 'ObservationListCtrl',
				controllerAs: 'observationList',
				scope: $scope
			});
		}

		iqcDefectList.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

});
