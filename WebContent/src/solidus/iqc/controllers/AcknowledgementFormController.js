angular.module('Solidus.IQC').controller('AcknowledgementFormPDICtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, $window, BASE_URL, $routeParams, $location, Lightbox, $filter) {
		var acknowledgementFormPDI = this;
		acknowledgementFormPDI.detail = {};
		acknowledgementFormPDI.form = {};
		acknowledgementFormPDI.observation = [];
		
		if ($scope.spotbuyAnswerId) {
			CallRestApi.getRest('spotbuyanswers/' + $scope.spotbuyAnswerId, function (response) {
				if(response.data.observations){
					angular.forEach(response.data.observations, function (value) {
						acknowledgementFormPDI.observation .push(value.observation);
				    });
				}
				response.data.imageUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + response.data.path;
				acknowledgementFormPDI.detail = response.data;
			
			}, 'acknowledgementFormPDI');
		}

		acknowledgementFormPDI.approve = function () {
			if ($scope.spotbuyAnswerId) {
				acknowledgementFormPDI.form.id = $scope.spotbuyAnswerId;
				CallRestApi.putRest('spotbuyanswers?operation=approveAcknowledgement', acknowledgementFormPDI.form, function (response) {
					ngDialog.close();
				}, null, 'acknowledgementFormPDI');
			}
		}

		acknowledgementFormPDI.reject = function () {
			if ($scope.spotbuyAnswerId) {
				acknowledgementFormPDI.form.id = $scope.spotbuyAnswerId;
				CallRestApi.putRest('spotbuyanswers?operation=rejectAcknowledgement', acknowledgementFormPDI.form, function (response) {
					ngDialog.close();
				}, null, 'acknowledgementFormPDI');
			}
		}

		acknowledgementFormPDI.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

	});
