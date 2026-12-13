angular.module('Solidus.Inspection').controller('AcknowledgementFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, $window, BASE_URL, $routeParams, $location, Lightbox, $filter) {
		var acknowledgementForm = this;
		acknowledgementForm.detail = {};
		acknowledgementForm.form = {};
		acknowledgementForm.observation = [];
		
		if ($scope.answerId) {
			CallRestApi.getRest('answers/' + $scope.answerId, function (response) {
				if(response.data.observations){
					angular.forEach(response.data.observations, function (value) {
						acknowledgementForm.observation .push(value.observation);
				    });
				}
				response.data.imageUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + response.data.path;
				acknowledgementForm.detail = response.data;
				var actionCriteria = acknowledgementForm.detail.actionCriteria
				if(actionCriteria)
					acknowledgementForm.detail.actionCriteriaName = actionCriteria === 'ACCEPTED_DEVIATION' ? 'Accepted on Deviation' : actionCriteria === 'ACCEPTED_SCREENING' ? 'Accepted after Screening' : actionCriteria === 'ACCEPTED_REWORK' ? 'Accepted after Rework' : actionCriteria === 'REJECTED' ? 'Rejected' : '';
			
			}, 'acknowledgementForm');
		}

		acknowledgementForm.approve = function () {
			if ($scope.answerId) {
				acknowledgementForm.form.id = $scope.answerId;
				CallRestApi.putRest('answers?operation=approveAcknowledgement', acknowledgementForm.form, function (response) {
					ngDialog.close();
				}, null, 'acknowledgementForm');
			}
		}

		acknowledgementForm.reject = function () {
			if ($scope.answerId) {
				acknowledgementForm.form.id = $scope.answerId;
				CallRestApi.putRest('answers?operation=rejectAcknowledgement', acknowledgementForm.form, function (response) {
					ngDialog.close();
				}, null, 'acknowledgementForm');
			}
		}

		acknowledgementForm.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

	});
