angular.module('Solidus.Inspection').controller('ResolveDefectCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, $window, BASE_URL, $routeParams, $location, Lightbox, $filter) {
		var resolveDefect = this;
		resolveDefect.defect = {};
		resolveDefect.resolve = {};
		resolveDefect.observation = [];
		
		resolveDefect.actionTypes = [{ value: 'ACCEPTED_DEVIATION', label: 'Accepted on Deviation' }, { value: 'ACCEPTED_SCREENING', label: 'Accepted after Screening' },
					{ value: 'ACCEPTED_REWORK', label: 'Accepted after Rework' }, { value: 'REJECTED', label: 'Rejected' }];

		if ($scope.answerId) {
			CallRestApi.getRest('answers/' + $scope.answerId, function (response) {
				if(response.data.observations){
					angular.forEach(response.data.observations, function (value) {
						resolveDefect.observation .push(value.observation);
				    });
				}
				if(response.data.path)
					response.data.imageUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + response.data.path;
				resolveDefect.defect = response.data;
				resolveDefect.resolve.inspectedBy = response.data.inspectedBy;
				resolveDefect.resolve.reviewedBy = response.data.reviewedBy;
				resolveDefect.resolve.resolvedNote = response.data.resolvedNote;
				resolveDefect.resolve.rootCause = response.data.rootCause;
				resolveDefect.resolve.correctiveAction = response.data.correctiveAction;
				resolveDefect.resolve.preventiveAction = response.data.preventiveAction;
				resolveDefect.resolve.correctedValue = response.data.correctedValue;
			}, 'resolveDefect');
		}

		resolveDefect.save = function () {
			if ($scope.answerId) {
				resolveDefect.resolve['id'] = $scope.answerId;
				CallRestApi.putRest('answers?operation=resolveDefect', resolveDefect.resolve, function (response) {
					if ($scope.fromMytaskdeaitl) {
						ngDialog.close();
					} else if ($scope.fromMytaskfrom) {
						ngDialog.close();
						$rootScope.resolvedAfereAction();
					} else {
						ngDialog.close();
					}
				}, null, 'resolveDefect');
			}
		}

		resolveDefect.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

	});
