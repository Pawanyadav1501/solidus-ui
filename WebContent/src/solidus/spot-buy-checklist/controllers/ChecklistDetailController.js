angular.module('Solidus.SpotBuyChecklist').controller('SpotBuyChecklistDetailCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, $window, BASE_URL, $routeParams, $location, Lightbox, $filter) {

		var spotBuyChecklistDetail = this;
		spotBuyChecklistDetail.checklist = {};

		if ($scope.checklistId) {
			CallRestApi.getRest('checklists/' + $scope.checklistId, function (response) {
				if (response.data) {
					response.data.checkListQuestions = $filter('orderBy')(response.data.checkListQuestions, 'questionNumber', false)
				}
				angular.forEach(response.data.checkListQuestions, function (value, index) {
					if(value.question.path)
						value.imageUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + value.question.path;
				});
				response.data.checkListQuestions = response.data.checkListQuestions.sort(function (a, b) { return a.questionNumber - b.questionNumber });
				spotBuyChecklistDetail.checklist = response.data;
			});
		}

		spotBuyChecklistDetail.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

	});


