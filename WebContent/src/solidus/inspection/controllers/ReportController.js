angular.module('Solidus.Inspection').controller('ReportInspectionCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, BASE_URL, Lightbox, UtilsService, ENVIRONMENT_TYPE) {

		var reportInspectionForm = this;
		reportInspectionForm.stageInspection = {}
		reportInspectionForm.review = {}

		if ($scope.inspectionId) {

			$scope.tabs = [];
			CallRestApi.getRest('inspections/' + $scope.inspectionId + '?get=report', function (response) {
				reportInspectionForm.review = response.data;
				reportInspectionForm.review.number = padDigits(response.data.id, 7);
				if(reportInspectionForm.review.inspectionAnswer) {
					angular.forEach(reportInspectionForm.review.inspectionAnswer.stageInspectionQuestions, function (stageInspectionQuestion, index) {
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
					$scope.tabs.push({ title: '', content: reportInspectionForm.review.inspectionAnswer, id: null, isLoaded: true });
				} else {
					angular.forEach(reportInspectionForm.review.stageInspections, function (stageInspection, index) {
						$scope.tabs.push({ title: stageInspection.stage.stageName, content: null, id: stageInspection.id, isLoaded: false });
					});
				}
				var date = new Date(reportInspectionForm.review.time);
				date.setMilliseconds(date.getMilliseconds() - 19800000);
				reportInspectionForm.review.formatedTime = timeFormat(date, "HH:MM:SS");
				var actionCriteria = reportInspectionForm.review.actionCriteria;
				if(actionCriteria)
					reportInspectionForm.review.actionCriteriaName = actionCriteria === 'ACCEPTED_SAMPLING' ? 'Accepted on Sampling' : actionCriteria === 'ACCEPTED_DEVIATION' ? 'Accepted on Deviation' : actionCriteria === 'ACCEPTED_SCREENING' ? 'Accepted after Screening' : actionCriteria === 'ACCEPTED_REWORK' ? 'Accepted after Rework' : actionCriteria === 'REJECTED' ? 'Rejected' : '';
			}, 'reportInspectionForm');
		}

		$scope.model = { name: 'Tabs' };
		
		reportInspectionForm.onTabSelect = function(index) {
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
				}, 'reportInspectionForm');
			}
		}

		reportInspectionForm.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

		reportInspectionForm.viewDefectDetail = function (id) {
			$scope.answerId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/inspection/tmpl/defect-detail.html',
				controller: 'DefectDetailCtrl',
				controllerAs: 'defectDetail',
				scope: $scope
			});
		}
	
		reportInspectionForm.viewObservationsList = function (observations) {
			$scope.observations = observations;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/observation-list.html',
				controller: 'ObservationListCtrl',
				controllerAs: 'observationList',
				scope: $scope
			});
		}

		reportInspectionForm.answerReport = function (id) {
			$scope.answerId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/inspection/tmpl/answer-report.html',
				controller: 'AnswerReportCtrl',
				controllerAs: 'answerReport',
				scope: $scope,
				width: "90%"
			});
		}

		reportInspectionForm.downloadFile = function (fileKey) {
			UtilsService.downloadFile(fileKey);
		}

		reportInspectionForm.downloadReport=function(){
			$rootScope.errors =[];
    		if($scope.inspectionId)
    			UtilsService.downloadExcel('excel?download=inspectionReport&inspectionId=' + $scope.inspectionId);
		}
	
		reportInspectionForm.downloadPdfReport=function(){
			$rootScope.errors =[];
    		if($scope.inspectionId) {
    			if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan)
    				UtilsService.downloadPdf('pdf/inspectionreportttn/' + $scope.inspectionId + '?');
    			else
    				UtilsService.downloadPdf('pdf?download=inspectionReport&inspectionId=' + $scope.inspectionId);
    		}
		}
		
		reportInspectionForm.downloadInspectionReportPdf=function(){
			$rootScope.errors =[];
    		if($scope.inspectionId)
    			UtilsService.downloadPdf('pdf?download=inspectionVtvReport&inspectionId=' + $scope.inspectionId);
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
