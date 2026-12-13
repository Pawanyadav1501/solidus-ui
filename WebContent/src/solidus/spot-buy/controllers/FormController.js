angular.module('Solidus.SpotBuy').controller('SpotBuyFormCtrl',
	function ($rootScope, $scope, CallRestApi, $location, BASE_URL, ngDialog, $routeParams, Lightbox, UtilsService, $window) {
	
		var spotBuyForm = this;
		
		spotBuyForm.currentQuestion = 0;
		spotBuyForm.totalQuestion = 0;
		spotBuyForm.isDefect = false;
		spotBuyForm.isResult = false;
		spotBuyForm.checkForHandSymbol = true;

		spotBuyForm.spotBuy = { id: parseInt($routeParams.spotBuyId) };
		spotBuyForm.spotBuyDetails = {};
		spotBuyForm.checklistId = parseInt($routeParams.checklistId);
		
		spotBuyForm.isQuestionImage = false;
		spotBuyForm.isHotSpotQuestion = false;
		
		spotBuyForm.isSubmittDisabled = false;
		spotBuyForm.isDefectHand = false;
		spotBuyForm.questionImages = [];
		spotBuyForm.handSymbols = [];
		spotBuyForm.defectAlerts = [];
		

		spotBuyForm.buttonText = 'Stop';
		spotBuyForm.buttonPlay = true;
		spotBuyForm.buttonClass = 'btn-warning';
		spotBuyForm.timerOperation = function () {
			if (spotBuyForm.buttonPlay) {
				spotBuyForm.buttonText = 'Resume';
				$rootScope.$broadcast('timer-stop');
				$rootScope.timerRunning = false;
				spotBuyForm.buttonPlay = false;
				spotBuyForm.buttonClass = 'btn-success';
			} else {
				spotBuyForm.buttonText = 'Stop';
				$rootScope.$broadcast('timer-resume');
				$rootScope.timerRunning = true;
				spotBuyForm.buttonPlay = true;
				spotBuyForm.buttonClass = 'btn-warning';
			}
		};
		$scope.$on('timer-stopped', function (event, data) {
			spotBuyForm.time = data.millis;
		});
		$scope.$on('timer-start', function (event, args) {
		});

		if (spotBuyForm.spotBuy.id) {
			CallRestApi.getRest('spotbuys/' + spotBuyForm.spotBuy.id, function (response) {
				
				spotBuyForm.spotBuyDetails = response.data;
				
				if(spotBuyForm.spotBuyDetails.status != 'ASSIGNED')
					goToDetailPage();

				if(spotBuyForm.spotBuyDetails.spotBuyRequest) {
					
					var currency = response.data.spotBuyRequest.currency;
					spotBuyForm.spotBuyDetails.spotBuyRequest.currency = currency === 'INR' ? '&#x20B9;' : currency === 'USD' ? '$' : currency === 'EUR' ? '&euro;' : '';
					
					var requester = spotBuyForm.spotBuyDetails.spotBuyRequest.requestedBy;
					var requesterName = '';
					requesterName = requester.firstName;
					if(requester.middleName)
						requesterName += ' ' + requester.middleName;
					requesterName += ' ' + requester.lastName;
					spotBuyForm.spotBuyDetails.spotBuyRequest.requesterName = requesterName;
				}
				
				if(spotBuyForm.spotBuyDetails.spotBuyRequest.manufacture.vendorCode)
					spotBuyForm.spotBuyDetails.spotBuyRequest.manufacture.name += ' - ' + spotBuyForm.spotBuyDetails.spotBuyRequest.manufacture.vendorCode;

				if(spotBuyForm.spotBuyDetails.coc)
					spotBuyForm.spotBuyDetails.coc = 'Yes';
				else if(spotBuyForm.spotBuyDetails.coc === false)
					spotBuyForm.spotBuyDetails.coc = 'No';
				if(spotBuyForm.spotBuyDetails.distributorReport)
					spotBuyForm.spotBuyDetails.distributorReport = 'Yes';
				else if(spotBuyForm.spotBuyDetails.distributorReport === false)
					spotBuyForm.spotBuyDetails.distributorReport = 'No';
				spotBuyForm.spotBuyDetails.number = padDigits(response.data.id, 7);
			}, 'spotBuyForm');
		}
		
		getChecklists();
		function getChecklists() {
			if (spotBuyForm.checklistId) {
				spotBuyForm.checklists = [];
				spotBuyForm.imageUrl = null;
				CallRestApi.getRest('checklists/' + spotBuyForm.checklistId, function (response) {
					spotBuyForm.checklistRevision = response.data.checkListRevision;
					if (response.data) {
						spotBuyForm.checklistId = response.data.id;
						spotBuyForm.checklistNumber = response.data.number;
						response.data.checkListQuestions = response.data.checkListQuestions.sort(function (a, b) { return a.questionNumber - b.questionNumber });
					}
					if (response.data.checkListQuestions.length > 0) {
						spotBuyForm.totalQuestion = response.data.checkListQuestions.length;
					}
					angular.forEach(response.data.checkListQuestions, function (value, index) {
						value.question.questionNumber = data.questionNumber;
						if(value.question.path) {
							value.imageUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + value.question.path;
							spotBuyForm.questionImages.push(value.imageUrl);
						} else {
							spotBuyForm.questionImages.push(null);
						}
						spotBuyForm.handSymbols.push({status: value.handSymbol, clicked: false});
						spotBuyForm.defectAlerts.push({check: !value.question.choice});//TODO
					});
					spotBuyForm.checklists = response.data.checkListQuestions;
					spotBuyForm.isQuestionImage = true;
//					resumeAction();
					setUpQuestion();
				});
			}
		}

		function padDigits(number, digits) {
			return Array(Math.max(digits - String(number).length + 1, 0)).join(0) + number;
		}

		spotBuyForm.updateSelection = function (position, value) {
			spotBuyForm.answers[position].result = value;
			if (value === 'Yes') {
				if (spotBuyForm.isDefectHand && spotBuyForm.isSubmittDisabled) {
					alert('Please click on hand symbol to go through previous defects.');
					return;
				}
				spotBuyForm.checkForHandSymbol = false;
				spotBuyForm.isDefect = false;
			} else if (value === 'No') {
				spotBuyForm.isDefect = true;
				spotBuyForm.checkForHandSymbol = true;
			} else if (value === 'NA') {
				spotBuyForm.checkForHandSymbol = false;
				spotBuyForm.isDefect = false;
			}
		}

		spotBuyForm.clearNAReason = function (answerIndex) {
			spotBuyForm.answers[answerIndex].notApplicableReason = null;
		}

		spotBuyForm.save = function (index) {
			
			var isSpecData = false;
			var isCriteriaData = false;
			var isObservation = false;
			var isDefectImage = false;
			var isDefect = false;
			var isNa = false;

			if(spotBuyForm.handSymbols[index].status && !spotBuyForm.handSymbols[index].clicked) {
				bootbox.alert('Please click on hand symbol to go through previous defects.');
				return;
			}
			
			var answers = [];
			answers.push(spotBuyForm.answers[index]);
			if (answers.length > 0) {
				
				angular.forEach(answers, function(value, index){
					
					angular.forEach(value.observations, function(ob){
						if(!(ob.observation || ob.path))
							 isObservation = true;
					});
					
				if(value.result == "No"){
					if(!value.defect){
						isDefect = true;
					}else if(!value.path){
						isDefectImage = true;
					}
				}
				
				if(value.question.tolerance == null){
					if(!value.questionTolerance)
						isCriteriaData = true;
				}
					
				if(value.question.questionText == null){
					if(!value.questionSpecs)
						isSpecData = true;
				}
				
				if(value.result == "NA"){
					if(!value.notApplicableReason || value.notApplicableReason == null){
						isNa = true;
					}
				}
					
				});

				var answerSubmit = { time: spotBuyForm.time, spotBuyAnswers: answers, spotBuy: spotBuyForm.spotBuy };
				CallRestApi.postRest('spotbuyanswers', answerSubmit, function (response) {
					bootbox.alert('Data saved successfully.');
				});
			}
			
			if(isCriteriaData){
				bootbox.confirm({
					message: "Criteria / Tolerance is required",
					title: 'Criteria / Tolerance',
					callback: function (data) {
						if (data)
							spotBuyForm.isResult = true;
					}
				});
				return;
			}
			
			if(isDefectImage){
				bootbox.confirm({
					message: "Defect image is required",
					title: 'Defect image',
					callback: function (data) {
						if (data)
							spotBuyForm.isResult = true;
					}
				});
				return;
			}
			
			if(isDefect){
				bootbox.confirm({
					message: "Defect details is required",
					title: 'Defect Details',
					callback: function (data) {
						if (data)
							spotBuyForm.isResult = true;
					}
				});
				return;
			}
			
			if(isNa){
				bootbox.confirm({
					message: "Not applicable reason is required.",
					title: 'Not applicable reason',
					callback: function (data) {
						if (data)
							spotBuyForm.isResult = true;
					}
				});
				return;
			}
			
			if(isSpecData){
				bootbox.confirm({
					message: "Specs / Data is required",
					title: 'Specs / Data',
					callback: function (data) {
						if (data)
							spotBuyForm.isResult = true;
					}
				});
				return;
			}
			
			if(isObservation){
				bootbox.confirm({
					message: "Observation or image should not blank.",
					title: 'Observation',
					callback: function (data) {
						if (data)
							spotBuyForm.isResult = true;
					}
				});
				return;
			}
		}
		
		spotBuyForm.submitt = function () {

			var found = false;
			var isSpecData = false;
			var isCriteriaData = false;
			var positionSpecData = 0;
			var position = 0;
			var positionObservation = 0;
			var positionDefect = 0;
			var positionNa = 0;
			var isObservation = false;
			var isDefect = false;
			var isDefectImage = false;
			var isNa = false;
			
			for(var i = 0; i < spotBuyForm.totalQuestions; i++) {
				if(spotBuyForm.handSymbols[i].status && !spotBuyForm.handSymbols[i].clicked)
					found = true;
			}
			if (found) {
				bootbox.alert('Please click on hand symbol to go through previous defects.');
				return;
			}

			$rootScope.$broadcast('timer-stop');
			if (spotBuyForm.answers.length > 0) {
				
				angular.forEach(spotBuyForm.answers, function(value, index){
					
					if(value.result == "No"){
						if(!value.defect){
							isDefect = true;
							positionDefect = index;
						}else if(!value.path){
							isDefectImage = true;
							positionDefect = index;
						}
					}
					
					angular.forEach(value.observations, function(ob){
						if(!(ob.observation || ob.path)){
						   isObservation = true;
							positionObservation = index;
						 }
					});
					
					
					if(value.question.tolerance == null){
						if(!value.questionTolerance){
							isCriteriaData = true;
							position = index;
						}
					}
					
					if(value.question.questionText == null){
						if(!value.questionSpecs){
							isSpecData = true;
							positionSpecData = index;
						}
					}
					
					if(value.result == "NA"){
						if(!value.notApplicableReason || value.notApplicableReason == null){
							isNa = true;
							positionNa = index;
						}
					}
				});
				
				
				var answerSubmit = { time: spotBuyForm.time, spotBuyAnswers: spotBuyForm.answers, spotBuy: spotBuyForm.spotBuy };
				CallRestApi.postRest('spotbuyanswers/submitall', answerSubmit, function (response) {
					/*spotBuyForm.isDefect = false;
					$rootScope.errors = [];
					spotBuyForm.answers = [];
					spotBuyForm.questions = [];
					spotBuyForm.time = 0;
					$rootScope.$broadcast('timer-reset');
					var found = false;
					var data;
					angular.forEach(spotBuyForm.checklists, function (checklist, index) {
						if (!found && !checklist.current) {
							checklist.current = true;
							data = checklist;
							found = true;
							var questions = [];
							questions.push(data.question);
							spotBuyForm.questions = questions;
							spotBuyForm.imageUrl = checklist.imageUrl;
						}
					});

					if (found) {
						spotBuyForm.currentQuestion = spotBuyForm.currentQuestion + 1;
						checkPreviousDefect(data.question.id);
						CallRestApi.getRest('spotbuyanswers?start=0&length=100&getByChecklistQuestionAndSpotBuy&checklistQuestionId=' + data.id + "&spotBuyId=" + spotBuyForm.spotBuy.id, function (response) {
							var answers = [];
							if (response.data.data.length > 0) {
								var time = 0;
								angular.forEach(spotBuyForm.questions, function (questionData, index) {
									var answerData = null;
									var findFlag = false;
									angular.forEach(response.data.data, function (value, index) {
										if (value.question.id === questionData.id) {
											if (!value.isAdded && !findFlag) {
												if (value.time) {
													time = value.time;
												}
												value.isAdded = true;
												findFlag = true;
												answerData = getAnswerData(data, questionData, value);
											}
										}

									});
									if (answerData) {
										answers.push(answerData);
									} else {
										var answerData = getBlankAnswerData(data, questionData);
										answers.push(answerData);
									}
								});
							} else {
								angular.forEach(spotBuyForm.questions, function (value, index) {
									var answerData = getBlankAnswerData(data, value);
									answers.push(answerData);
								});
							}
							if (answers.length > 0) {
								spotBuyForm.startFromTime = parseInt(time);
								$rootScope.$broadcast('timer-start');
								if (spotBuyForm.startFromTime) {
									$rootScope.$broadcast('set-starttime', time);
								}
							}
							spotBuyForm.answers = answers;
							spotBuyForm.isHotSpotQuestion = true;
						});
					} else*/
						goToDetailPage();
				});
				
				position += 1;
				positionSpecData += 1;
				positionObservation += 1;
				positionDefect += 1;
				positionNa += 1;
				
				
				if(isCriteriaData){
					bootbox.confirm({
						message: "Criteria / Tolerance is required at position " + position + '.',
						title: 'Criteria / Tolerance',
						callback: function (data) {
							if (data)
								spotBuyForm.isResult = true;
						}
					});
					return;
				}
				
				if(isSpecData){
					bootbox.confirm({
						message: "Specs / Data is required at position " + positionSpecData + '.',
						title: 'Specs / Data',
						callback: function (data) {
							if (data)
								spotBuyForm.isResult = true;
						}
					});
					return;
				}
				
				if(isObservation){
					bootbox.confirm({
						message: "Observation or image should not blank at position " + positionObservation + '.' ,
						title: 'Observation',
						callback: function (data) {
							if (data)
								spotBuyForm.isResult = true;
						}
					});
					return;
				}
				
				if(isDefect){
					bootbox.confirm({
						message: "Defect details is required at position " + positionDefect + '.', 
						title: 'Defect Details',
						callback: function (data) {
							if (data)
								spotBuyForm.isResult = true;
						}
					});
					return;
				}
				
				if(isDefectImage){
					bootbox.confirm({
						message: "Defect image is required at position " + positionDefect + '.',
						title: 'Defect image',
						callback: function (data) {
							if (data)
								spotBuyForm.isResult = true;
						}
					});
					return;
				}
				
				if(isNa){
					bootbox.confirm({
						message: "Not applicable reason is required at position " + positionNa + '.',
						title: 'Not applicable reason',
						callback: function (data) {
							if (data)
								spotBuyForm.isResult = true;
						}
					});
					return;
				}
			}
		}
		
		getAnswerData = function(checklistQuestion, question, answer) {
			var questionData = { id: question.id, questionText: question.questionText, choice: question.choice, expectedValue: question.expectedValue, positiveLimit: question.positiveLimit, negativeLimit: question.negativeLimit, unit: question.unit, sampleAttribute: question.sampleAttribute, tolerance: question.tolerance };
			var answerData = { id: answer.id, result: answer.result, defect: answer.defect, defectNote: answer.defectNote, observedValue: answer.observedValue, path: answer.path, observations: answer.observations, checklistQuestion: { id: checklistQuestion.id, questionNumber: checklistQuestion.questionNumber }, spotBuy: spotBuyForm.spotBuy, question: questionData, questionSpecs: answer.questionSpecs, questionTolerance: answer.questionTolerance, notApplicableReason: answer.notApplicableReason, goldenImage: answer.goldenImage };
			return answerData;
		}
		getBlankAnswerData = function(checklistQuestion, question) {
			var observations = [];
			if(!question.choice)
				observations.push({});
			var questionData = { id: question.id, questionText: question.questionText, choice: question.choice, expectedValue: question.expectedValue, positiveLimit: question.positiveLimit, negativeLimit: question.negativeLimit, unit: question.unit, sampleAttribute: question.sampleAttribute, tolerance: question.tolerance };
			var answerData = { result: 'Yes', observations: observations, checklistQuestion: { id: checklistQuestion.id, questionNumber: checklistQuestion.questionNumber }, spotBuy: spotBuyForm.spotBuy, question: questionData };
			return answerData;
		}

		function resumeAction() {
			var found = false;
			angular.forEach(spotBuyForm.checklists, function (checklist, index) {
				if (!found) {
					CallRestApi.getRestSync('spotbuyanswers?start=0&length=100&getByChecklistQuestionAndSpotBuy&checklistQuestionId=' + checklist.id + "&spotBuyId=" + spotBuyForm.spotBuy.id, function (response) {
						if (response.data.length > 0) {
							spotBuyForm.currentQuestion = spotBuyForm.currentQuestion + 1;
							checklist.current = true;
						} else {
							found = true;
						}
					});
				}
			});
		}

		spotBuyForm.previousQuestion = function () {
			if (spotBuyForm.currentQuestion > 0) {

				$rootScope.errors = [];
				spotBuyForm.answers = [];
				spotBuyForm.questions = [];
				spotBuyForm.time = 0;
				$rootScope.$broadcast('timer-reset');
				var found = true;
				spotBuyForm.checklists[spotBuyForm.currentQuestion].current = false;
				var data = spotBuyForm.checklists[spotBuyForm.currentQuestion - 1];
				var questions = [];
				questions.push(data.question);
				spotBuyForm.questions = questions;
				spotBuyForm.imageUrl = spotBuyForm.checklists[spotBuyForm.currentQuestion - 1].imageUrl;
				if (found) {
					spotBuyForm.currentQuestion = spotBuyForm.currentQuestion - 1;
					checkPreviousDefect(data.question.id);
					CallRestApi.getRest('spotbuyanswers?start=0&length=100&getByChecklistQuestionAndSpotBuy&checklistQuestionId=' + data.id + "&spotBuyId=" + spotBuyForm.spotBuy.id, function (response) {
						var answers = [];
						if (response.data.data.length > 0) {
							var time = 0;
							angular.forEach(spotBuyForm.questions, function (questionData, index) {
								var answerData = null;
								var findFlag = false;
								angular.forEach(response.data.data, function (value, index) {
									if (value.question.id === questionData.id) {
										if (!value.isAdded && !findFlag) {
											if (value.time)
												time = value.time;
											value.isAdded = true;
											findFlag = true;
											answerData = getAnswerData(data, questionData, value);
										}
									}
								});
								
								if (answerData) {
									answers.push(answerData);
								} else {
									var answerData = getBlankAnswerData(data, questionData);
									answers.push(answerData);
								}
							});
						} else {
							angular.forEach(spotBuyForm.questions, function (value, index) {
								var answerData = getBlankAnswerData(data, value);
								answers.push(answerData);
							});
						}
						if (answers.length > 0) {
							spotBuyForm.startFromTime = parseInt(time);
							$rootScope.$broadcast('timer-start');
							if (spotBuyForm.startFromTime)
								$rootScope.$broadcast('set-starttime', time);
						}
						spotBuyForm.answers = answers;
						spotBuyForm.isHotSpotQuestion = true;
					});
				} else
					goToDetailPage();
			}
		}

		function setUpQuestion(data) {
			$rootScope.errors = [];
			spotBuyForm.answers = [];
			spotBuyForm.questions = [];
			spotBuyForm.time = 0;
			$rootScope.$broadcast('timer-reset');
			
			var data = [];
			var questions = [];
			var found = false;

			angular.forEach(spotBuyForm.checklists, function (checklist, index) {
					found = true;
					questions.push(checklist.question);
					data.push(checklist);
			});

			if (found) {
					var answers = [];
					angular.forEach(data, function (value, index) {
						var answerData = getBlankAnswerData(value, value.question);
						CallRestApi.getRestSync('spotbuyanswers?start=0&length=100&getByChecklistQuestionAndSpotBuy&checklistQuestionId=' + value.id + "&spotBuyId=" + spotBuyForm.spotBuy.id, function (response) {
							if (response.data.length > 0)
								answerData = getAnswerData(value, value.question, response.data[0]);
						});
						answers.push(answerData);
					});
					if (answers.length > 0) {
						$rootScope.$broadcast('timer-start');
						$rootScope.$broadcast('set-starttime', 0);
					}
					spotBuyForm.answers = answers;
			} else
				goToDetailPage();
		}

		function checkPreviousDefect(questionId) {
			if (questionId) {
				CallRestApi.getRest('spotbuyanswers?start=0&length=10&getDefectByChecklistAndQuestion&checklistId=' + spotBuyForm.checklistId + "&questionId=" + questionId, function (response) {
					if (response.data.data.length > 0) {
						spotBuyForm.isSubmittDisabled = true;
						spotBuyForm.isDefectHand = true;
						spotBuyForm.checkForHandSymbol = true;
					} else {
						spotBuyForm.isSubmittDisabled = false;
						spotBuyForm.isDefectHand = false;
						spotBuyForm.checkForHandSymbol = false;
					}
				});
			}
		}

		spotBuyForm.uploadDefectImage = function (id) {
			$scope.answerIndex = id;
			$scope.answers = spotBuyForm.answers;
			$rootScope.errors = [];
			$scope.scrollYAmount = $window.scrollY;
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/upload-defect-image.html',
				controller: 'UploadSpotBuyDefectImage',
				controllerAs: 'uploadSpotBuyDefectImage',
				scope: $scope
			});
		}
		spotBuyForm.removeImage = function (answerIndex) {
			spotBuyForm.answers[answerIndex].path = null;
			spotBuyForm.answers[answerIndex].defectNote = null;
			spotBuyForm.answers[answerIndex].defect = null;
		}

		spotBuyForm.addObservation = function (answerIndex) {
			spotBuyForm.answers[answerIndex].observations.push({});
		}
		spotBuyForm.uploadObservationImage = function (observationIndex, answerIndex) {
			$scope.observationIndex = observationIndex;
			$scope.answerIndex = answerIndex;
			$scope.answers = spotBuyForm.answers;
			$rootScope.errors = [];
			$scope.scrollYAmount = $window.scrollY;
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/upload-observation-image.html',
				controller: 'UploadObservationImage',
				controllerAs: 'uploadObservationImage',
				scope: $scope
			});
		}

		spotBuyForm.deleteObservation = function (observationIndex, answerIndex) {
			var observation = spotBuyForm.answers[answerIndex].observations[observationIndex];
			bootbox.confirm({
				message:"Are you sure you want to delete ?",
				title:'Delete',
                callback: function(data) {
                	if(data) {
                    	if (observation.id) {
                    		CallRestApi.deleteRest('spotbuyanswers/deleteobservation/' + observation.id, function (response) {
                    			spotBuyForm.answers[answerIndex].observations.splice(observationIndex, 1);
        					});
        				} else
        					spotBuyForm.answers[answerIndex].observations.splice(observationIndex, 1);
                	}
            	}
			});
		}
		
		$scope.uploadImage = function (answerIndex) {
			var file = $scope.attachment;
			var fd = new FormData();
			fd.append('file', file);
			$rootScope.errors = [];
			$scope.scrollYAmount = $window.scrollY;
			CallRestApi.postRestFile('files/file', fd, function (response) {
				spotBuyForm.answers[answerIndex].attachment = response.data.filePath;
			}, 'spotBuyForm');
		}

		spotBuyForm.NAReason = function (answerIndex) {
			$rootScope.errors = [];
			$scope.scrollYAmount = $window.scrollY;
			spotBuyForm.answers[answerIndex].observations = [];
			bootbox.prompt({ 
				title: 'Not Applicable Reason', 
				inputType: 'textarea',
				value: spotBuyForm.answers[answerIndex].notApplicableReason,
				callback: function(result){
					if(result) {
						spotBuyForm.answers[answerIndex].notApplicableReason = result;
					}
				}
			});
		}
		
		spotBuyForm.uploadGoldenImage = function (answerIndex) {
			$scope.answerIndex = answerIndex;
			$scope.answers = spotBuyForm.answers;
			$rootScope.errors = [];
			$scope.scrollYAmount = $window.scrollY;
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/upload-golden-image.html',
				controller: 'UploadGoldenImageCtrl',
				controllerAs: 'uploadGoldenImage',
				scope: $scope
			});
		}

		function goToDetailPage() {
			var url = "/spotbuydetails/" + spotBuyForm.spotBuy.id;
			$location.path(url);
		}

		spotBuyForm.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};		

		spotBuyForm.viewCurrentChecklist = function (id) {
			$scope.checklistId = spotBuyForm.checklistId;
			$rootScope.errors = [];
			$scope.scrollYAmount = $window.scrollY;
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy-checklist/tmpl/checklist-detail.html',
				controller: 'SpotBuyChecklistDetailCtrl',
				controllerAs: 'spotBuyChecklistDetail',
				scope: $scope,
				width: '100%'
			});
		}

		spotBuyForm.viewAllDefectList = function (id) {
			$scope.checklistId = spotBuyForm.checklistId;
			$rootScope.errors = [];
			$scope.scrollYAmount = $window.scrollY;
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/all-defectlist.html',
				controller: 'AllSpotBuyDefectListCtrl',
				controllerAs: 'allSpotBuyDefectList',
				scope: $scope,
				width: '100%'
			});
		}
		

		spotBuyForm.viewQuestionDefectList = function (id) {
			spotBuyForm.isSubmittDisabled = false;
			spotBuyForm.checkForHandSymbol = false;
			$scope.checklistId = spotBuyForm.checklistId;
			$scope.questionId = id;
			$rootScope.errors = [];
			$scope.scrollYAmount = $window.scrollY;
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/question-defectlist.html',
				controller: 'SpotBuyQuestionDefectListCtrl',
				controllerAs: 'spotBuyQuestionDefectList',
				scope: $scope,
				width: '100%'
			});
		}
		
		spotBuyForm.viewObservationsList = function (index) {
			$scope.observations = spotBuyForm.answers[index].observations;
			$rootScope.errors = [];
			$scope.scrollYAmount = $window.scrollY;
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/observation-list.html',
				controller: 'ObservationListCtrl',
				controllerAs: 'observationList',
				scope: $scope
			});
		}

		spotBuyForm.downloadFile = function (fileKey) {
			UtilsService.downloadFile(fileKey);
		}
		
		$scope.$on('ngDialog.closed', function (e, $dialog) {
 			if ($scope.scrollYAmount)
 				$window.scrollTo(0, $scope.scrollYAmount);
		});

	});
