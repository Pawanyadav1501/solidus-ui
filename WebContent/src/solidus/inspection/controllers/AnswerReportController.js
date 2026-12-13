angular.module('Solidus.Inspection').controller('AnswerReportCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, BASE_URL, Lightbox, UtilsService) {

		var answerReport = this;
		answerReport.data = {}

		if ($scope.answerId) {

			CallRestApi.getRest('answers/' + $scope.answerId + '?get=report', function (response) {
				answerReport.data = response.data;
				if (answerReport.data.question.path)
					answerReport.data.question.imgUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + answerReport.data.question.path;
				if (answerReport.data.answerImage)
					answerReport.data.imgUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + answerReport.data.answerImage;
				if (answerReport.data.resoved)
					answerReport.data.result = "Resolved";
				else if (answerReport.data.result.toLowerCase() === 'yes')
					answerReport.data.result = "OK";
				else if (answerReport.data.result.toLowerCase() === 'no')
					answerReport.data.result = "Defect";
			}, 'answerReport');
		}

		answerReport.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

		answerReport.viewDefectDetail = function (id) {
			$scope.answerId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/inspection/tmpl/defect-detail.html',
				controller: 'DefectDetailCtrl',
				controllerAs: 'defectDetail',
				scope: $scope
			});
		}
	
		answerReport.viewObservationsList = function (observations) {
			$scope.observations = observations;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/observation-list.html',
				controller: 'ObservationListCtrl',
				controllerAs: 'observationList',
				scope: $scope
			});
		}

	});
