angular.module('Solidus.IQC').controller('defectDetailPDICtrl',
	function ($rootScope, $scope, CallRestApi, BASE_URL, Lightbox) {
		var defectDetailPDI = this;
		defectDetailPDI.defect = {};
		defectDetailPDI.defect.defects = [];
		defectDetailPDI.isChoice = true;
		defectDetailPDI.observation = [];

		if ($scope.spotbuyAnswerId) {
			CallRestApi.getRest('spotbuyanswers/' + $scope.spotbuyAnswerId, function (response) {
				if(response.data.observations){
					angular.forEach(response.data.observations, function (value) {
						defectDetailPDI.observation.push(value.observation);
				    });	
				}
				if(response.data.path)
					response.data.imageUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + response.data.path;
				defectDetailPDI.defect.defects = [];
				defectDetailPDI.defect.defects.push(response.data);
				if (defectDetailPDI.defect.defects.length > 0)
					defectDetailPDI.isChoice = defectDetailPDI.defect.defects[0].question.choice;
			}, 'defectDetailPDI');
		}

		defectDetailPDI.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

	});
