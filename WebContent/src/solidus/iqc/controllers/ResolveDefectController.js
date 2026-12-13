angular.module('Solidus.IQC').controller('ResolveDefectPDICtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, $window, BASE_URL, $routeParams, $location, Lightbox, $filter) {
		var resolveDefectPDI = this;
		resolveDefectPDI.defect = {};
		resolveDefectPDI.resolve = {};
		resolveDefectPDI.observation = [];
		
		if ($scope.spotbuyAnswerId) {
			CallRestApi.getRest('spotbuyanswers/' + $scope.spotbuyAnswerId, function (response) {
				if(response.data.observations){
					angular.forEach(response.data.observations, function (value) {
						 resolveDefectPDI.observation .push(value.observation);
				    });
				}
				if(response.data.path)
					response.data.imageUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + response.data.path;
				resolveDefectPDI.defect = response.data;
				resolveDefectPDI.resolve.inspectedBy = response.data.inspectedBy;
				resolveDefectPDI.resolve.reviewedBy = response.data.reviewedBy;
				resolveDefectPDI.resolve.containmentAction = response.data.containmentAction;
				resolveDefectPDI.resolve.rootCause = response.data.rootCause;
				resolveDefectPDI.resolve.correctiveAction = response.data.correctiveAction;
				resolveDefectPDI.resolve.preventiveAction = response.data.preventiveAction;
			}, 'resolveDefectPDI');
		}

		resolveDefectPDI.save = function () {
			if ($scope.spotbuyAnswerId) {
				resolveDefectPDI.resolve['id'] = $scope.spotbuyAnswerId;
				CallRestApi.putRest('spotbuyanswers?operation=resolveDefect', resolveDefectPDI.resolve, function (response) {
						ngDialog.close();
				}, null, 'resolveDefectPDI');
			}
		}

		resolveDefectPDI.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

	});
