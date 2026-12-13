angular.module('Solidus.SpotBuy').controller('AnswerFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, BASE_URL, Lightbox) {
	
		var answerForm = this;
		
		answerForm.isDefect = false;
		answerForm.checkForHandSymbol = true;
		
		answerForm.isHotSpotQuestion = false;
		
		answerForm.isSubmittDisabled = false;
		answerForm.isDefectHand = false;
		
		if ($scope.spotBuyAnswerId) {
			
			$rootScope.errors = [];
			CallRestApi.getRest('spotbuyanswers/' + $scope.spotBuyAnswerId, function (response) {
				
				answer = response.data;
				answerForm.spotBuy = answer.spotBuy;
				answerForm.time = 0;
				
				answerForm.imageUrl = null;
				if(answer.question.path)
					answerForm.imageUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + answer.question.path;
				
				if(answer.result == 'No')
					answerForm.isDefect = true;
				
				checkPreviousDefect(answer.question.id);
				
				answerForm.answers = [];
				var question = answer.question;
				var questionData = { id: question.id, questionText: question.questionText, choice: question.choice, expectedValue: question.expectedValue, positiveLimit: question.positiveLimit, negativeLimit: question.negativeLimit, unit: question.unit, sampleAttribute: question.sampleAttribute, tolerance: question.tolerance };
				var answerData = { id: answer.id, result: answer.result, defect: answer.defect, defectNote: answer.defectNote, observedValue: answer.observedValue, path: answer.path, observations: answer.observations, checklistQuestion: answer.checklistQuestion, spotBuy: answer.spotBuy, question: questionData, questionSpecs: answer.questionSpecs, questionTolerance: answer.questionTolerance, notApplicableReason: answer.notApplicableReason, goldenImage: answer.goldenImage };
				answerForm.answers.push(answerData);
				
				answerForm.isHotSpotQuestion = true;
			}, 'answerForm');
		}
		
		answerForm.updateSelection = function (position, value) {
			answerForm.answers[position].result = value;
			if (value === 'Yes') {
				if (answerForm.isDefectHand && answerForm.isSubmittDisabled) {
					alert('Please click on hand symbol to go through previous defects.');
					return;
				}
				answerForm.checkForHandSymbol = false;
				answerForm.isDefect = false;
				answerForm.submitt();
			} else if (value === 'No') {
				answerForm.isDefect = true;
				answerForm.checkForHandSymbol = true;
			} else if (value === 'NA') {
				answerForm.checkForHandSymbol = false;
				answerForm.isDefect = false;
			}
		}

		function checkPreviousDefect(questionId) {
			if (questionId) {
				CallRestApi.getRest('spotbuyanswers?start=0&length=10&getDefectByChecklistAndQuestion&checklistId=' + answerForm.checklistId + "&questionId=" + questionId, function (response) {
					if (response.data.data.length > 0) {
						answerForm.isSubmittDisabled = true;
						answerForm.isDefectHand = true;
						answerForm.checkForHandSymbol = true;
					} else {
						answerForm.isSubmittDisabled = false;
						answerForm.isDefectHand = false;
						answerForm.checkForHandSymbol = false;
					}
				});
			}
		}

		answerForm.submitt = function () {

			if (answerForm.isDefectHand && answerForm.isSubmittDisabled && answerForm.checkForHandSymbol) {
				alert('Please click on hand symbol to go through previous defects.');
				return;
			}

			if (answerForm.answers.length > 0) {
				if (answerForm.answers[0].question.choice && answerForm.isSubmittDisabled && answerForm.checkForHandSymbol) {
					alert('Please click on hand symbol to go through previous defects.');
					return;
				}

				var answerSubmit = { time: answerForm.time, spotBuyAnswers: answerForm.answers, spotBuy: answerForm.spotBuy };
				CallRestApi.postRest('spotbuyanswers', answerSubmit, function (response) {
    				$scope.closeThisDialog();
				}, 'answerForm');
			}
		}
		
		
		answerForm.uploadDefectImage = function (id) {
			$scope.answerIndex = id;
			$scope.answers = answerForm.answers;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/upload-defect-image.html',
				controller: 'UploadSpotBuyDefectImage',
				controllerAs: 'uploadSpotBuyDefectImage',
				scope: $scope
			});
		}
		answerForm.removeImage = function (answerIndex) {
			answerForm.answers[answerIndex].path = null;
			answerForm.answers[answerIndex].defectNote = null;
			answerForm.answers[answerIndex].defect = null;
		}

		answerForm.clearNAReason = function (answerIndex) {
			answerForm.answers[answerIndex].notApplicableReason = null;
		}

		answerForm.addObservation = function (answerIndex) {
			answerForm.answers[answerIndex].observations.push({});
		}
		answerForm.uploadObservationImage = function (observationIndex, answerIndex) {
			$scope.observationIndex = observationIndex;
			$scope.answerIndex = answerIndex;
			$scope.answers = answerForm.answers;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/upload-observation-image.html',
				controller: 'UploadObservationImage',
				controllerAs: 'uploadObservationImage',
				scope: $scope
			});
		}

		answerForm.deleteObservation = function (observationIndex, answerIndex) {
			var observation = answerForm.answers[answerIndex].observations[observationIndex];
			bootbox.confirm({
				message:"Are you sure you want to delete ?",
				title:'Delete',
                callback: function(data) {
                	if(data) {
                    	if (observation.id) {
                    		CallRestApi.deleteRest('spotbuyanswers/deleteobservation/' + observation.id, function (response) {
                    			answerForm.answers[answerIndex].observations.splice(observationIndex, 1);
        					});
        				} else
        					answerForm.answers[answerIndex].observations.splice(observationIndex, 1);
                	}
            	}
			});
		}

		answerForm.NAReason = function (answerIndex) {
			$rootScope.errors = [];
			answerForm.answers[answerIndex].observations = [];
			bootbox.prompt({ 
				title: 'Not Applicable Reason', 
				inputType: 'textarea',
				value: answerForm.answers[answerIndex].notApplicableReason,
				callback: function(result){
					if(result) {
						answerForm.answers[answerIndex].notApplicableReason = result;
						answerForm.submitt();
					}
				}
			});
		}
		
		answerForm.viewAllDefectList = function (id) {
			$scope.checklistId = answerForm.checklistId;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/all-defectlist.html',
				controller: 'AllSpotBuyDefectListCtrl',
				controllerAs: 'allSpotBuyDefectList',
				scope: $scope,
				width: '100%'
			});
		}
		
		answerForm.viewQuestionDefectList = function (id) {
			answerForm.isSubmittDisabled = false;
			answerForm.checkForHandSymbol = false;
			$scope.checklistId = answerForm.checklistId;
			$scope.questionId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/question-defectlist.html',
				controller: 'SpotBuyQuestionDefectListCtrl',
				controllerAs: 'spotBuyQuestionDefectList',
				scope: $scope,
				width: '100%'
			});
		}
		
		answerForm.viewObservationsList = function (index) {
			$scope.observations = answerForm.answers[index].observations;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/observation-list.html',
				controller: 'ObservationListCtrl',
				controllerAs: 'observationList',
				scope: $scope
			});
		}

		answerForm.uploadGoldenImage = function (answerIndex) {
			$scope.answerIndex = answerIndex;
			$scope.answers = answerForm.answers;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/upload-golden-image.html',
				controller: 'UploadGoldenImageCtrl',
				controllerAs: 'uploadGoldenImage',
				scope: $scope
			});
		}

		answerForm.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

	});
