angular.module('Solidus.NonConformance').controller('ResolveFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, $window, BASE_URL, Lightbox, $filter) {

		var resolveForm = this;
		resolveForm.nonConformance = {}
		resolveForm.nonConformanceForm = {};

		if ($scope.nonConformanceId) {
			CallRestApi.getRest('nonconformances/' + $scope.nonConformanceId, function (response) {
				resolveForm.nonConformance = response.data;
				resolveForm.nonConformanceForm.containingAction = resolveForm.nonConformance.containingAction;
				resolveForm.nonConformanceForm.rootCause = resolveForm.nonConformance.rootCause;
				resolveForm.nonConformanceForm.correctiveAction = resolveForm.nonConformance.correctiveAction;
				resolveForm.nonConformanceForm.preventiveAction = resolveForm.nonConformance.preventiveAction;
				if (resolveForm.nonConformance.answer.path)
					resolveForm.nonConformance.answer.path = BASE_URL + 'files?start=0&length=100&fileKey=' + resolveForm.nonConformance.answer.path;
				resolveForm.nonConformanceForm.nonConformance = { 'id': resolveForm.nonConformance.id };
			}, 'resolveForm');
		}

		resolveForm.save = function () {
			CallRestApi.putRest('nonconformances?operation=resolve', resolveForm.nonConformanceForm, function (response) {
				ngDialog.close();
				$route.reload();
			}, null, 'resolveForm');
		}

		resolveForm.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};
		
	});
