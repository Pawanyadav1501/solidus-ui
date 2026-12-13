angular.module('Solidus.Inspection').controller('ReportUncompletedInspectionCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, $window, BASE_URL, Lightbox, UtilsService) {

		var reportUncompletedInspection = this;
		reportUncompletedInspection.stageInspection = {}
		reportUncompletedInspection.review = {}

		if ($scope.inspectionId) {
			$scope.tabs = [];
			CallRestApi.getRest('inspections/' + $scope.inspectionId + '?get=reportForUncompleted', function (response) {
				reportUncompletedInspection.review = response.data;
				reportUncompletedInspection.review.number = padDigits(response.data.id, 7);
				
				if(reportUncompletedInspection.review.inspectionAnswer) {
					angular.forEach(reportUncompletedInspection.review.inspectionAnswer.stageInspectionQuestions, function (stageInspectionQuestion, index) {
						if (stageInspectionQuestion.question.path)
							stageInspectionQuestion.question.imgUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + stageInspectionQuestion.question.path;
						angular.forEach(stageInspectionQuestion.stageInspectionAnswers, function (stageInspectionAnswer, index) {
							if (stageInspectionAnswer.answer.answerImage)
								stageInspectionAnswer.answer.imgUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + stageInspectionAnswer.answer.answerImage;
							if (stageInspectionAnswer.answer.resoved) {
								stageInspectionAnswer.answer.result = "Resolved";
							} else if (stageInspectionAnswer.answer.result.toLowerCase() === 'yes') {
								stageInspectionAnswer.answer.result = "OK";
							} else if (stageInspectionAnswer.answer.result.toLowerCase() === 'no') {
								stageInspectionAnswer.answer.result = "Defect";
							}
						})
					});
					$scope.tabs.push({ title: '', content: reportUncompletedInspection.review.inspectionAnswer, id: null, isLoaded: true });
				} else {
					angular.forEach(reportUncompletedInspection.review.stageInspections, function (stageInspection, index) {
						$scope.tabs.push({ title: stageInspection.stage.stageName, content: null, id: stageInspection.id, isLoaded: false });
					});
				}
				
				var date = new Date(reportUncompletedInspection.review.time);
				date.setMilliseconds(date.getMilliseconds() - 19800000);
				reportUncompletedInspection.review.formatedTime = timeFormat(date, "HH:MM:SS");
			}, 'reportUncompletedInspection');
		}

		$scope.model = { name: 'Tabs' };

		reportUncompletedInspection.onTabSelect = function(index) {
			if(!$scope.tabs[index].isLoaded) {
				CallRestApi.getRest('inspections/' + $scope.inspectionId + '?get=reportByStageInspection&start=0&length=100&stageInspectionId=' + $scope.tabs[index].id, function (response) {
					var inspectionAnswer = response.data;
					angular.forEach(inspectionAnswer.stageInspectionQuestions, function (stageInspectionQuestion, index) {
						if (stageInspectionQuestion.question.path)
							stageInspectionQuestion.question.imgUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + stageInspectionQuestion.question.path;
						angular.forEach(stageInspectionQuestion.stageInspectionAnswers, function (stageInspectionAnswer, index) {
							if (stageInspectionAnswer.answer.answerImage)
								stageInspectionAnswer.answer.imgUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + stageInspectionAnswer.answer.answerImage;
							if (stageInspectionAnswer.answer.resoved) {
								stageInspectionAnswer.answer.result = "Resolved";
							} else if (stageInspectionAnswer.answer.result.toLowerCase() === 'yes') {
								stageInspectionAnswer.answer.result = "OK";
							} else if (stageInspectionAnswer.answer.result.toLowerCase() === 'no') {
								stageInspectionAnswer.answer.result = "Defect";
							}
						})
					});
					$scope.tabs[index].content = inspectionAnswer;
					$scope.tabs[index].isLoaded = true;
				}, 'reportUncompletedInspection');
			}
		}

		reportUncompletedInspection.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

		reportUncompletedInspection.viewDefectDetail = function (id) {
			$scope.answerId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/inspection/tmpl/defect-detail.html',
				controller: 'DefectDetailCtrl',
				controllerAs: 'defectDetail',
				scope: $scope
			});
		}

		reportUncompletedInspection.resolveDefect = function (id) {
			$scope.answerId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/inspection/tmpl/resolve-defect.html',
				controller: 'ResolveDefectCtrl',
				controllerAs: 'resolveDefect',
				scope: $scope
			});
		}

		reportUncompletedInspection.viewObservationsList = function (observations) {
			$scope.observations = observations;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/observation-list.html',
				controller: 'ObservationListCtrl',
				controllerAs: 'observationList',
				scope: $scope
			});
		}
		
		reportUncompletedInspection.downloadFile = function (fileKey) {
			UtilsService.downloadFile(fileKey);
		}

		function padDigits(number, digits) {
			return Array(Math.max(digits - String(number).length + 1, 0)).join(0) + number;
		}

		function timeFormat(date, format) {
			// Calculate time parts and replace instances in format string accordingly
			format = format.replace("HH", (date.getHours() < 10 ? '0' : '') + date.getHours());
			format = format.replace("MM", (date.getMinutes() < 10 ? '0' : '') + date.getMinutes());
			format = format.replace("SS", (date.getSeconds() < 10 ? '0' : '') + date.getSeconds());
			return format;
		}
		
	});
