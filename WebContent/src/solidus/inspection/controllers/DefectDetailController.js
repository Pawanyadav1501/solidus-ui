angular.module('Solidus.Inspection').controller('DefectDetailCtrl',
	function ($rootScope, $scope, CallRestApi, BASE_URL, Lightbox) {
		var defectDetail = this;
		defectDetail.defect = {};
		defectDetail.defect.defects = [];
		defectDetail.isChoice = true;
		defectDetail.isActionCriteria = false;
		defectDetail.observation = [];

		if ($scope.answerId) {
			CallRestApi.getRest('answers/' + $scope.answerId, function (response) {
				if(response.data.observations){
					angular.forEach(response.data.observations, function (value) {
						defectDetail.observation .push(value.observation);
				    });
				}
				if(response.data.path)
					response.data.imageUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + response.data.path;
				defectDetail.defect.defects = [];
				defectDetail.defect.defects.push(response.data);
				if (defectDetail.defect.defects.length > 0)
					defectDetail.isChoice = defectDetail.defect.defects[0].question.choice;

				var actionCriteria = response.data.actionCriteria;
				if(actionCriteria) {
					defectDetail.isActionCriteria = true;
					defectDetail.defect.actionCriteriaName = actionCriteria === 'ACCEPTED_DEVIATION' ? 'Accepted on Deviation' : actionCriteria === 'ACCEPTED_SCREENING' ? 'Accepted after Screening' : actionCriteria === 'ACCEPTED_REWORK' ? 'Accepted after Rework' : actionCriteria === 'REJECTED' ? 'Rejected' : '';
				}
			}, 'defectDetail');
		}

		defectDetail.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

	});
