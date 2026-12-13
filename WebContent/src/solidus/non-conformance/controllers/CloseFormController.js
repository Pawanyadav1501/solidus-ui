angular.module('Solidus.NonConformance').controller('CloseFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, $window, BASE_URL, Lightbox, $filter) {

		var closeForm = this;
		closeForm.nonConformance = {}
		closeForm.nonConformanceForm = {};

		if ($scope.nonConformanceId) {
			CallRestApi.getRest('nonconformances/' + $scope.nonConformanceId, function (response) {
				closeForm.nonConformance = response.data;
				if (closeForm.nonConformance.answer.path)
					closeForm.nonConformance.answer.imgPath = BASE_URL + 'files?start=0&length=100&fileKey=' + closeForm.nonConformance.answer.path;
				closeForm.nonConformanceForm.nonConformance = { 'id': closeForm.nonConformance.id };
			}, 'closeForm');
		}

		closeForm.closeNC = function () {
			CallRestApi.putRest('nonconformances?operation=close', closeForm.nonConformanceForm, function (response) {
				ngDialog.close();
				$route.reload();
			}, null, 'closeForm');
		}

		closeForm.reject = function () {
			CallRestApi.putRest('nonconformances?operation=reject', closeForm.nonConformanceForm, function (response) {
				ngDialog.close();
				$route.reload();
			}, null, 'closeForm');
		}

		closeForm.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

	});
