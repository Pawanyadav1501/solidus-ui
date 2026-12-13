angular.module('Solidus.Mytask').controller('DoubleInspectionFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, BASE_URL, Lightbox, $filter) {

		var doubleInspectionForm = this;
		doubleInspectionForm.isDefect = false;

		if ($scope.answerId) {

			$rootScope.errors = [];
			CallRestApi.getRest('answers/' + $scope.answerId, function (response) {

				existingAnswer = response.data;
				doubleInspectionForm.imageUrl = null;
				if(existingAnswer.question.path)
					doubleInspectionForm.imageUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + existingAnswer.question.path;

				if (existingAnswer.doubleInspectionAnswer) {
					CallRestApi.getRest('answers/' + existingAnswer.doubleInspectionAnswer.id, function (response) {
						var answer = response.data;
						if(answer.result == 'No')
							doubleInspectionForm.isDefect = true;
						doubleInspectionForm.answers = [];
						var question = answer.question;
						if(!question.choice) {
							angular.forEach(answer.observations, function(observation, index){
								if(observation.observation)
									observation.observation = parseFloat(observation.observation);
							});
						}
						var answerData = { answer: { id: existingAnswer.id }, id: answer.id, result: answer.result, defect: answer.defect, defectNote: answer.defectNote, observedValue: answer.observedValue, path: answer.path, observations: answer.observations, checkListQuestion: answer.checkListQuestion, question: question, defectCategory: answer.defectCategory, correctionNote: answer.correctionNote, answerImage: answer.answerImage, attachment: answer.attachment, notApplicableReason: answer.notApplicableReason, answerText: answer.answerText, defectOwner: answer.defectOwner };
						doubleInspectionForm.answers.push(answerData);
					}, 'doubleInspectionForm');
				} else {
					doubleInspectionForm.answers = [];
					var question = existingAnswer.question;
					var observations = [];
					if(existingAnswer.observations) {
						for (var int = 0; int < existingAnswer.observations.length; int++)
							observations.push({});
					} else
						observations.push({});
					var answerData = { answer: { id: existingAnswer.id }, observations: observations, checkListQuestion: existingAnswer.checkListQuestion, question: question, defect: null };
					doubleInspectionForm.answers.push(answerData);
				}
			}, 'doubleInspectionForm');
		}

		doubleInspectionForm.updateSelection = function (position, value) {
			doubleInspectionForm.answers[position].result = value;
			if (value === 'Yes') {
				doubleInspectionForm.isDefect = false;
				doubleInspectionForm.submitt();
			} else if (value === 'No')
				doubleInspectionForm.isDefect = true;
			else if (value === 'NA')
				doubleInspectionForm.isDefect = false;
		}

		doubleInspectionForm.submitt = function () {

			if (doubleInspectionForm.answers.length > 0) {
				var answerSubmit = { answers: doubleInspectionForm.answers };
				CallRestApi.postRest('answers/doubleinspection', answerSubmit, function (response) {
    				$scope.closeThisDialog();
				}, 'doubleInspectionForm');
			}
		}

		doubleInspectionForm.uploadAnswerImage = function (index) {
			if(doubleInspectionForm.answers[index].result === 'No')
				doubleInspectionForm.updateSelection(index, 'Yes');
			$scope.answerIndex = index;
			$scope.answers = doubleInspectionForm.answers;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/my-task/tmpl/upload-answer-image.html',
				controller: 'UploadAnswerImage',
				controllerAs: 'uploadAnswerImage',
				scope: $scope
			});
		}
		doubleInspectionForm.uploadDefectImage = function (index) {
			doubleInspectionForm.answers[index].answerImage = null;
			$scope.answerIndex = index;
			$scope.answers = doubleInspectionForm.answers;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/my-task/tmpl/upload-defect-image.html',
				controller: 'UploadDefectImage',
				controllerAs: 'uploadDefectImage',
				scope: $scope
			});
		}
		doubleInspectionForm.removeImage = function (answerIndex) {
			doubleInspectionForm.answers[answerIndex].path = null;
			doubleInspectionForm.answers[answerIndex].defectNote = null;
			doubleInspectionForm.answers[answerIndex].defect = null;
			doubleInspectionForm.answers[answerIndex].defectCategory = null;
			doubleInspectionForm.answers[answerIndex].correctionNote = null;
		}
		doubleInspectionForm.clearNAReason = function (answerIndex) {
			doubleInspectionForm.answers[answerIndex].notApplicableReason = null;
		}

		doubleInspectionForm.addObservation = function (answerIndex) {
			doubleInspectionForm.answers[answerIndex].observations.push({});
		}
		doubleInspectionForm.uploadObservation = function (observationIndex, answerIndex) {
			$scope.observationIndex = observationIndex;
			$scope.answerIndex = answerIndex;
			$scope.answers = doubleInspectionForm.answers;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/my-task/tmpl/upload-observation.html',
				controller: 'UploadObservation',
				controllerAs: 'uploadObservation',
				scope: $scope
			});
		}
		doubleInspectionForm.uploadObservationImage = function (observationIndex, answerIndex) {
			$scope.observationIndex = observationIndex;
			$scope.answerIndex = answerIndex;
			$scope.answers = doubleInspectionForm.answers;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/upload-observation-image.html',
				controller: 'UploadObservationImage',
				controllerAs: 'uploadObservationImage',
				scope: $scope
			});
		}
		doubleInspectionForm.deleteObservation = function (observationIndex, answerIndex) {
			bootbox.confirm({
				message:"Are you sure you want to delete ?",
				title:'Delete',
                callback: function(data) {
                	if(data)
    					doubleInspectionForm.answers[answerIndex].observations.splice(observationIndex, 1);
            	}
			});
		}

		doubleInspectionForm.NAReason = function (answerIndex) {
			$rootScope.errors = [];
			doubleInspectionForm.answers[answerIndex].observations = [];
			bootbox.prompt({ 
				title: 'Not Applicable Reason', 
				inputType: 'textarea',
				value: doubleInspectionForm.answers[answerIndex].notApplicableReason,
				callback: function(result){
					if(result) {
						doubleInspectionForm.answers[answerIndex].notApplicableReason = result;
						doubleInspectionForm.submitt();
					}
				}
			});
		}

		doubleInspectionForm.viewObservationsList = function (index) {
			$scope.observations = doubleInspectionForm.answers[index].observations;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/observation-list.html',
				controller: 'ObservationListCtrl',
				controllerAs: 'observationList',
				scope: $scope
			});
		}

		doubleInspectionForm.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

		doubleInspectionForm.getSelectorOptions = function (question) {
			var precision = getPrecision(question);
			var tickInterval = parseFloat($filter('customNumber')(((question.expectedValue + question.positiveLimit) - (question.expectedValue - question.negativeLimit)) / 5, precision));
			var options = {
				floor : parseFloat($filter('customNumber')(question.expectedValue - question.negativeLimit, precision)),
				ceil : question.expectedValue + question.positiveLimit,
				step : 1 / Math.pow(10, precision),
				precision : precision,
				hidePointerLabels : true,
				showTicksValues : true,
				showTicks : tickInterval
			};
			return options;
		}
		getPrecision = function (question) {
			var precision = 2;
			if (question.expectedValue.countDecimals() > precision)
				precision = question.expectedValue.countDecimals();
			if (question.negativeLimit.countDecimals() > precision)
				precision = question.negativeLimit.countDecimals();
			if (question.positiveLimit.countDecimals() > precision)
				precision = question.positiveLimit.countDecimals();
			return precision;
		}

	});
