angular.module('Solidus.SpotBuy').controller('SpotBuyQuestionDefectListCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, $window, BASE_URL, $routeParams, $location, Lightbox, $filter) {

		var spotBuyQuestionDefectList = this;
		spotBuyQuestionDefectList.defects = {};
		spotBuyQuestionDefectList.isChoice = true;

		if ($scope.checklistId) {
			CallRestApi.getRest('spotbuyanswers?start=0&length=10&getDefectByChecklistAndQuestion&checklistId=' + $scope.checklistId + "&questionId=" + $scope.questionId, function (response) {
				angular.forEach(response.data.data, function (value, index) {
					value.imageUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + value.path;
				});
				spotBuyQuestionDefectList.defects = response.data.data;
				if (spotBuyQuestionDefectList.defects.length > 0)
					spotBuyQuestionDefectList.isChoice = spotBuyQuestionDefectList.defects[0].question.choice;
				var def = spotBuyQuestionDefectList.defects[0];
			});
		}

		spotBuyQuestionDefectList.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};
	});


