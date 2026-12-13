angular
	.module('Solidus.IQC')
	.controller(
		'IQCFormCtrl',
		function($rootScope, $scope, CallRestApi, $location, BASE_URL,
			ngDialog, $routeParams, Lightbox, UtilsService,
			ENVIRONMENT_TYPE, $window, $filter) {

			var iqcForm = this;

			iqcForm.currentQuestion = 0;
			iqcForm.totalQuestion = 0;
			iqcForm.isDefect = false;
			iqcForm.checkForHandSymbol = true;
			iqcForm.isVertiv = false;

			iqcForm.spotBuy = {
				id: parseInt($routeParams.spotBuyId)
			};
			iqcForm.spotBuyDetails = {};
			iqcForm.checklistId = parseInt($routeParams.checklistId);

			iqcForm.sampleInspection = null;
			if ($routeParams.sampleInspectionId
				&& $routeParams.sampleInspectionId !== 'null')
				iqcForm.sampleInspection = {
					id: parseInt($routeParams.sampleInspectionId)
				};

			iqcForm.categoryInspection = null;
			if ($routeParams.categoryInspectionId
				&& $routeParams.categoryInspectionId !== 'null')
				iqcForm.categoryInspection = {
					id: parseInt($routeParams.categoryInspectionId)
				};

			iqcForm.isQuestionImage = false;
			iqcForm.isHotSpotQuestion = false;

			iqcForm.isSubmittDisabled = false;
			iqcForm.isDefectHand = false;
			iqcForm.questionImages = [];
			iqcForm.handSymbols = [];
			iqcForm.defectAlerts = [];
			iqcForm.submittedAnswers = [];
			iqcForm.spotBuyAnswers = [];

			isDetailsLoaded = false;
			isChecklistLoaded = false;
			isSubmittedAnswersLoaded = false;

			iqcForm.buttonText = 'Stop';
			iqcForm.buttonPlay = true;
			iqcForm.buttonClass = 'btn-warning';
			iqcForm.timerOperation = function() {
				if (iqcForm.buttonPlay) {
					iqcForm.buttonText = 'Resume';
					$rootScope.$broadcast('timer-stop');
					$rootScope.timerRunning = false;
					iqcForm.buttonPlay = false;
					iqcForm.buttonClass = 'btn-success';
				} else {
					iqcForm.buttonText = 'Stop';
					$rootScope.$broadcast('timer-resume');
					$rootScope.timerRunning = true;
					iqcForm.buttonPlay = true;
					iqcForm.buttonClass = 'btn-warning';
				}
			};
			$scope.$on('timer-stopped', function(event, data) {
				iqcForm.time = data.millis;
			});
			$scope.$on('timer-start', function(event, args) {
			});

			if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv
				|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
				iqcForm.isVertiv = true;
			if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) {
				iqcForm.isLegrand = true;
			}

			if (iqcForm.spotBuy.id) {
				CallRestApi
					.getRest(
						'iqcs/' + iqcForm.spotBuy.id,
						function(response) {

							iqcForm.spotBuyDetails = response.data;

							if (iqcForm.spotBuyDetails.status != 'ASSIGNED'
								&& iqcForm.spotBuyDetails.status != 'FORM_FILLED')
								goToDetailPage();

							iqcForm.spotBuyDetails.number = padDigits(
								response.data.id, 7);
							if (iqcForm.spotBuyDetails.spotBuyRequest) {
								if (iqcForm.spotBuyDetails.spotBuyRequest.manufacture) {
									if (iqcForm.spotBuyDetails.spotBuyRequest.manufacture.vendorCode)
										iqcForm.spotBuyDetails.spotBuyRequest.manufacture.name += ' - '
											+ iqcForm.spotBuyDetails.spotBuyRequest.manufacture.vendorCode;
								}
							}

							isDetailsLoaded = true;
							preFillAnswers();
						}, 'iqcForm');
			}

			if (iqcForm.sampleInspection) {
				CallRestApi.getRest('iqcs/sampleinspections/'
					+ iqcForm.sampleInspection.id, function(
						response) {
					iqcForm.sampleInspection = response.data;
					if (iqcForm.sampleInspection.status == 'SUBMITTED')
						goToDetailPage();
				}, 'iqcForm');
			}

			if (iqcForm.categoryInspection) {
				CallRestApi
					.getRest(
						'iqcs/categoryinspections/'
						+ iqcForm.categoryInspection.id,
						function(response) {
							iqcForm.categoryInspection = response.data;
							if (iqcForm.categoryInspection.status === 'SUBMITTED')
								goToDetailPage();
						}, 'iqcForm');
			}

			//get already submitted answers.
			if (iqcForm.sampleInspection) {
				CallRestApi
					.getRest(
						'spotbuyanswers?start=0&length=100&getAllSubmittedBySampleInspection&sampleInspectionId='
						+ iqcForm.sampleInspection.id,
						function(response) {
							if (response.data.length > 0) {
								iqcForm.spotBuyAnswers = response.data;
							}
							isSubmittedAnswersLoaded = true;
							setUpQuestion();
						});
			} else if (iqcForm.isLegrand) {
				CallRestApi
					.getRest(
						'spotbuyanswers?start=0&length=100&getBySpotBuy&spotBuyId='
						+ iqcForm.spotBuy.id,
						function(response) {
							if (response.data.length > 0) {
								iqcForm.spotBuyAnswers = response.data;
							}
							isSubmittedAnswersLoaded = true;
							setUpQuestion();
						});
			} else {
				isSubmittedAnswersLoaded = true;
				setUpQuestion();
			}

			getChecklists();
			function getChecklists() {
				if (iqcForm.checklistId) {
					iqcForm.checklists = [];
					iqcForm.imageUrl = null;
					var found = true;
					var count = 0;
					var url = 'checklists/' + iqcForm.checklistId;
					if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan
						|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv
						|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous
						|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
						url += '?iqcId=' + iqcForm.spotBuy.id;
					CallRestApi
						.getRest(
							url,
							function(response) {
								iqcForm.checklistRevision = response.data.checkListRevision;
								if (response.data) {
									iqcForm.checklistId = response.data.id;
									iqcForm.checklistNumber = response.data.number;
									response.data.checkListQuestions = response.data.checkListQuestions
										.sort(function(a, b) {
											return a.questionNumber
												- b.questionNumber
										});
									iqcForm.drawingPath = response.data.drawingPath;
								}
								if (response.data.checkListQuestions.length > 0)
									iqcForm.totalQuestion = response.data.checkListQuestions.length;

								if (found) {
									var submittedFound = false;
									angular
										.forEach(
											response.data.checkListQuestions,
											function(
												value,
												index) {
												value.question.questionNumber = data.questionNumber;
												if (value.question.path) {
													value.imageUrl = BASE_URL
														+ 'files?start=0&length=100&fileKey='
														+ value.question.path;
													iqcForm.questionImages
														.push(value.imageUrl);
												} else
													iqcForm.questionImages
														.push(null);
												iqcForm.handSymbols
													.push({
														status: value.handSymbol,
														clicked: false
													});
												iqcForm.defectAlerts
													.push({
														check: !value.question.choice
													});// TODO
											});
									if (submittedFound)
										count++;
									else
										found = false;
								}
								iqcForm.checklists = response.data.checkListQuestions;
								iqcForm.isQuestionImage = true;
								// resumeAction();
								isChecklistLoaded = true;
								setUpQuestion();
								preFillAnswers();
							});
				}
			}

			function padDigits(number, digits) {
				return Array(
					Math.max(digits - String(number).length + 1, 0))
					.join(0)
					+ number;
			}

			iqcForm.updateSelection = function(position, value) {
				iqcForm.answers[position].result = value;
				if (value === 'Yes') {
					if (iqcForm.isDefectHand
						&& iqcForm.isSubmittDisabled) {
						alert('Please click on hand symbol to go through previous defects.');
						return;
					}
					iqcForm.checkForHandSymbol = false;
					iqcForm.isDefect = false;
				} else if (value === 'No') {
					iqcForm.isDefect = true;
					iqcForm.checkForHandSymbol = true;
				} else if (value === 'NA') {
					iqcForm.checkForHandSymbol = false;
					iqcForm.isDefect = false;
				}
			}

			iqcForm.updateNaSelection = function(position, value) {
				if (!iqcForm.answers[position].question.choice)
					iqcForm.answers[position].result = null;
			}

			iqcForm.save = function(index) {

				var answers = [];
				var answer = iqcForm.answers[index];
				answers.push(answer);

				if (!answer.question.choice) {
					var observationNotFound = false;
					var defectFound = false;
					var precision = getPrecision(answer.question);
					var min = parseFloat($filter('customNumber')(
						answer.question.expectedValue
						- answer.question.negativeLimit,
						precision));// TODO
					var max = answer.question.expectedValue
						+ answer.question.positiveLimit;
					angular.forEach(answer.observations, function(
						value, index) {
						if (value.observation) {
							if (value.observation < min
								|| value.observation > max)
								defectFound = true;
						} else
							observationNotFound = true;
					});
					if (observationNotFound && !iqcForm.isLegrand) {
						bootbox
							.alert('Observation is required for dimentional questions.');
						return;
					}
				}

				$rootScope.$broadcast('timer-stop');
				if (iqcForm.answers.length > 0) {

					var answerSubmit = {
						time: iqcForm.time,
						spotBuyAnswers: answers,
						spotBuy: iqcForm.spotBuy,
						sampleInspection: iqcForm.sampleInspection,
						categoryInspection: iqcForm.categoryInspection
					};
					CallRestApi
						.postRest(
							'spotbuyanswers',
							answerSubmit,
							function(response) {
								bootbox
									.alert('Data saved successfully.');
							});
				}
			}

			iqcForm.submitt = function() {

				var found = false;
				for (var i = 0; i < iqcForm.totalQuestion; i++) {
					if (iqcForm.handSymbols[i].status
						&& !iqcForm.handSymbols[i].clicked)// TODO
						found = true;

					var answer = iqcForm.answers[i];
					if (!answer.question.choice) {
						var observationNotFound = false;
						var defectFound = false;
						var precision = getPrecision(answer.question);
						var min = parseFloat($filter('customNumber')
							(
								answer.question.expectedValue
								- answer.question.negativeLimit,
								precision));// TODO
						var max = answer.question.expectedValue
							+ answer.question.positiveLimit;
						angular.forEach(answer.observations, function(
							value, index) {
							if (answer.observationMinMax) {
								if (value.min || value.max) {
									if (value.min < min
										|| value.max > max)
										defectFound = true;
								} else
									observationNotFound = true;
							} else {
								if (value.observation) {
									if (value.observation < min
										|| value.observation > max)
										defectFound = true;
								} else
									observationNotFound = true;
							}
						});
						if (!iqcForm.isVertiv && observationNotFound
							&& !iqcForm.isLegrand) {
							bootbox
								.alert('Observation is required for dimentional questions.');
							return;
						}
						if (iqcForm.defectAlerts[i].check
							&& defectFound) {
							bootbox
								.alert('Observations are out of tolerance at position '
									+ (i + 1) + '.');
							iqcForm.defectAlerts[i].check = false;
							return;
						}
					}
				}
				if (found) {
					bootbox
						.alert('Please click on hand symbol to go through previous defects.');
					return;
				}

				$rootScope.$broadcast('timer-stop');
				if (iqcForm.answers.length > 0) {

					var answerSubmit = {
						time: iqcForm.time,
						spotBuyAnswers: iqcForm.answers,
						spotBuy: iqcForm.spotBuy,
						sampleInspection: iqcForm.sampleInspection,
						categoryInspection: iqcForm.categoryInspection
					};
					CallRestApi.postRest('spotbuyanswers/submitall',
						answerSubmit, function(response) {
							goToDetailPage();
						});
				}
			}
			getPrecision = function(question) {
				var precision = 2;
				if (question.expectedValue.countDecimals() > precision)
					precision = question.expectedValue.countDecimals();
				if (question.negativeLimit.countDecimals() > precision)
					precision = question.negativeLimit.countDecimals();
				if (question.positiveLimit.countDecimals() > precision)
					precision = question.positiveLimit.countDecimals();
				return precision;
			}

			getAnswerData = function(checklistQuestion, question,
				answer) {
				var answerData = {
					id: answer.id,
					result: answer.result,
					defect: answer.defect,
					defectNote: answer.defectNote,
					observedValue: answer.observedValue,
					path: answer.path,
					observations: answer.observations,
					checklistQuestion: {
						id: checklistQuestion.id,
						questionNumber: checklistQuestion.questionNumber
					},
					spotBuy: iqcForm.spotBuy,
					question: question,
					questionSpecs: answer.questionSpecs,
					questionTolerance: answer.questionTolerance,
					notApplicableReason: answer.notApplicableReason,
					goldenImage: answer.goldenImage,
					sampleInspection: iqcForm.sampleInspection,
					categoryInspection: iqcForm.categoryInspection,
					observationMinMax: answer.observationMinMax
				};
				return answerData;
			}
			getAnswerDataWithoutId = function(checklistQuestion,
				question, answer) {
				angular.forEach(answer.observations, function(value,
					index) {
					delete value.id;
				});
				var answerData = {
					result: answer.result,
					defect: answer.defect,
					defectNote: answer.defectNote,
					observedValue: answer.observedValue,
					path: answer.path,
					observations: answer.observations,
					checklistQuestion: {
						id: checklistQuestion.id,
						questionNumber: checklistQuestion.questionNumber
					},
					spotBuy: iqcForm.spotBuy,
					question: question,
					questionSpecs: answer.questionSpecs,
					questionTolerance: answer.questionTolerance,
					notApplicableReason: answer.notApplicableReason,
					goldenImage: answer.goldenImage,
					sampleInspection: iqcForm.sampleInspection,
					observationMinMax: answer.observationMinMax
				};
				return answerData;
			}
			getBlankAnswerData = function(checklistQuestion, question) {
				var observations = [];
				if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) {
					if (!question.choice) {
						observations.push({});
					}
				} else if (iqcForm.spotBuyDetails.type === 'IQC'
					&& UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous) {// TODO
					var sampleSize = !question.choice ? 5
						: iqcForm.spotBuyDetails.sampleQuantity > 12 ? 12
							: iqcForm.spotBuyDetails.sampleQuantity;
					for (var int = 0; int < sampleSize; int++)
						observations.push({});
				} else if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan
					|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv
					|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous) {
					if (question.sampleSize && !question.choice) {
						for (var int = 0; int < question.sampleSize; int++)
							observations.push({});
					} else if (!question.choice)
						observations.push({});
					else if (UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorTitan
						&& UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorVertiv
						&& UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorLegrand)
						observations.push({});
				} else if (!question.choice)
					observations.push({});
				var answerData = {
					observations: observations,
					checklistQuestion: {
						id: checklistQuestion.id,
						questionNumber: checklistQuestion.questionNumber
					},
					spotBuy: iqcForm.spotBuy,
					question: question,
					sampleInspection: iqcForm.sampleInspection,
					categoryInspection: iqcForm.categoryInspection,
					observationMinMax: false
				};
				return answerData;
			}

			function resumeAction() {
				var found = false;
				angular
					.forEach(
						iqcForm.checklists,
						function(checklist, index) {
							if (!found) {
								CallRestApi
									.getRestSync(
										'spotbuyanswers?start=0&length=100&getByChecklistQuestionAndSpotBuy&checklistQuestionId='
										+ checklist.id
										+ "&spotBuyId="
										+ iqcForm.spotBuy.id,
										function(
											response) {
											if (response.data.length > 0) {
												iqcForm.currentQuestion = iqcForm.currentQuestion + 1;
												checklist.current = true;
											} else {
												found = true;
											}
										});
							}
						});
			}

			iqcForm.previousQuestion = function() {
				if (iqcForm.currentQuestion > 0) {

					$rootScope.errors = [];
					iqcForm.answers = [];
					iqcForm.questions = [];
					iqcForm.time = 0;
					$rootScope.$broadcast('timer-reset');
					var found = true;
					iqcForm.checklists[iqcForm.currentQuestion].current = false;
					var data = iqcForm.checklists[iqcForm.currentQuestion - 1];
					var questions = [];
					questions.push(data.question);
					iqcForm.questions = questions;
					iqcForm.imageUrl = iqcForm.checklists[iqcForm.currentQuestion - 1].imageUrl;
					if (found) {
						iqcForm.currentQuestion = iqcForm.currentQuestion - 1;
						checkPreviousDefect(data.question.id);
						CallRestApi
							.getRest(
								'spotbuyanswers?start=0&length=100&getByChecklistQuestionAndSpotBuy&checklistQuestionId='
								+ data.id
								+ "&spotBuyId="
								+ iqcForm.spotBuy.id,
								function(response) {
									var answers = [];
									if (response.data.data.length > 0) {
										var time = 0;
										angular
											.forEach(
												iqcForm.questions,
												function(
													questionData,
													index) {
													var answerData = null;
													var findFlag = false;
													angular
														.forEach(
															response.data.data,
															function(
																value,
																index) {
																if (value.question.id === questionData.id) {
																	if (!value.isAdded
																		&& !findFlag) {
																		if (value.time)
																			time = value.time;
																		value.isAdded = true;
																		findFlag = true;
																		answerData = getAnswerData(
																			data,
																			questionData,
																			value);
																	}
																}
															});

													if (answerData) {
														answers
															.push(answerData);
													} else {
														var answerData = getBlankAnswerData(
															data,
															questionData);
														answers
															.push(answerData);
													}
												});
									} else {
										angular
											.forEach(
												iqcForm.questions,
												function(
													value,
													index) {
													var answerData = getBlankAnswerData(
														data,
														value);
													answers
														.push(answerData);
												});
									}
									if (answers.length > 0) {
										iqcForm.startFromTime = parseInt(time);
										$rootScope
											.$broadcast('timer-start');
										if (iqcForm.startFromTime)
											$rootScope
												.$broadcast(
													'set-starttime',
													time);
									}
									iqcForm.answers = answers;
									iqcForm.isHotSpotQuestion = true;
								});
					} else
						goToDetailPage();
				}
			}

			function setUpQuestion(data) {
				if (!(isChecklistLoaded && isSubmittedAnswersLoaded)) {
					return;
				}
				$rootScope.errors = [];
				iqcForm.answers = [];
				iqcForm.questions = [];
				iqcForm.time = 0;
				$rootScope.$broadcast('timer-reset');

				var data = [];
				var questions = [];
				var found = false;
				var count = 0;

				angular.forEach(iqcForm.checklists, function(checklist,
					index) {
					found = true;
					questions.push(checklist.question);
					data.push(checklist);
				});

				if (found) {
					var answers = [];
					var submittedFound = [];
					angular.forEach(data, function(value, index) {
						var answerData = getBlankAnswerData(value,
							value.question);
						answers.push(answerData);
					});
					if (answers.length > 0) {
						$rootScope.$broadcast('timer-start');
						$rootScope.$broadcast('set-starttime', 0);
					}
					angular
						.forEach(
							answers,
							function(ans, index) {

								angular
									.forEach(
										iqcForm.spotBuyAnswers,
										function(
											submitAns,
											index) {
											if (submitAns.checklistQuestion.id === ans.checklistQuestion.id) {
												ans.id = submitAns.id;
												ans.result = submitAns.result;
												ans.questionSpecs = submitAns.questionSpecs;
												ans.observationMinMax = submitAns.observationMinMax;
												ans.observations = submitAns.observations;

												if (submitAns.defect) {
													ans.defect = submitAns.defect;
													ans.defect.name = submitAns.defect.name;
													ans.defectNote = submitAns.defectNote;
													ans.path = submitAns.path;
												}
												if (!submitAns.question.choice) {
													angular
														.forEach(
															submitAns.observations,
															function(
																observation) {
																if (observation.observation) {
																	observation.observation = parseFloat(observation.observation);
																}
																if (observation.min) {
																	observation.min = parseFloat(observation.min);
																}
																if (observation.max) {
																	observation.max = parseFloat(observation.max);
																}
															});
												}
											}
										});
								submittedFound.push(ans);
							});

					if (submittedFound.length > 0) {
						iqcForm.answers = submittedFound;
					} else {
						iqcForm.answers = answers;
					}
				} else
					goToDetailPage();
			}

			function preFillAnswers() {
				if (isDetailsLoaded && isChecklistLoaded
					&& iqcForm.spotBuyDetails
					&& iqcForm.spotBuyDetails.pdi) {
					var sampleInspectionId = null;
					angular
						.forEach(
							iqcForm.spotBuyDetails.pdi.sampleInspections,
							function(value, index) {
								if (iqcForm.sampleInspection.serialNumber === value.serialNumber)
									sampleInspectionId = value.id;
							});
					angular
						.forEach(
							iqcForm.answers,
							function(value, index) {
								var url = 'spotbuyanswers?start=0&length=100&getByChecklistQuestionAndSpotBuy&checklistQuestionId='
									+ value.checklistQuestion.id
									+ '&spotBuyId='
									+ iqcForm.spotBuyDetails.pdi.id;
								if (sampleInspectionId)
									url += '&sampleInspectionId='
										+ sampleInspectionId;
								CallRestApi
									.getRestSync(
										url,
										function(
											response) {
											if (response.data.length > 0) {
												angular
													.forEach(
														response.data,
														function(
															answer,
															innerIndex) {
															if (answer.question.id === value.question.id)
																iqcForm.answers[index] = getAnswerDataWithoutId(
																	value.checklistQuestion,
																	value.question,
																	answer);
														});
											}
										});
							});
				}
			}

			function checkPreviousDefect(questionId) {
				if (questionId) {
					CallRestApi.getRest(
						'spotbuyanswers?start=0&length=10&getDefectByChecklistAndQuestion&checklistId='
						+ iqcForm.checklistId
						+ "&questionId=" + questionId,
						function(response) {
							if (response.data.data.length > 0) {
								iqcForm.isSubmittDisabled = true;
								iqcForm.isDefectHand = true;
								iqcForm.checkForHandSymbol = true;
							} else {
								iqcForm.isSubmittDisabled = false;
								iqcForm.isDefectHand = false;
								iqcForm.checkForHandSymbol = false;
							}
						});
				}
			}

			iqcForm.uploadDefectImage = function(id) {
				$scope.answerIndex = id;
				$scope.answers = iqcForm.answers;
				if (iqcForm.spotBuyDetails.spotBuySubCategory)
					$scope.spotBuySubCategoryId = iqcForm.spotBuyDetails.spotBuySubCategory.id;
				$rootScope.errors = [];
				$scope.scrollYAmount = $window.scrollY;
				ngDialog
					.open({
						templateUrl: 'src/solidus/spot-buy/tmpl/upload-defect-image.html',
						controller: 'UploadSpotBuyDefectImage',
						controllerAs: 'uploadSpotBuyDefectImage',
						scope: $scope
					});
			}
			iqcForm.removeImage = function(answerIndex) {
				iqcForm.answers[answerIndex].path = null;
				iqcForm.answers[answerIndex].defectNote = null;
				iqcForm.answers[answerIndex].defect = null;
			}

			iqcForm.clearNAReason = function(answerIndex) {
				iqcForm.answers[answerIndex].notApplicableReason = null;
			}

			$scope.uploadImage = function(answerIndex) {
				var file = $scope.attachment;
				var fd = new FormData();
				fd.append('file', file);
				$rootScope.errors = [];
				CallRestApi
					.postRestFile(
						'files/file',
						fd,
						function(response) {
							iqcForm.answers[answerIndex].attachment = response.data.filePath;
						}, 'preSpotBuyForm');
			}

			iqcForm.addObservation = function(answerIndex) {
				iqcForm.answers[answerIndex].observations.push({});
			}
			iqcForm.uploadObservation = function(observationIndex,
				answerIndex) {
				$scope.observationIndex = observationIndex;
				$scope.answerIndex = answerIndex;
				$scope.answers = iqcForm.answers;
				$rootScope.errors = [];
				$scope.scrollYAmount = $window.scrollY;
				ngDialog
					.open({
						templateUrl: 'src/solidus/my-task/tmpl/upload-observation.html',
						controller: 'UploadObservation',
						controllerAs: 'uploadObservation',
						scope: $scope
					});
			}
			iqcForm.uploadObservationImage = function(observationIndex,
				answerIndex) {
				$scope.observationIndex = observationIndex;
				$scope.answerIndex = answerIndex;
				$scope.answers = iqcForm.answers;
				$rootScope.errors = [];
				$scope.scrollYAmount = $window.scrollY;
				ngDialog
					.open({
						templateUrl: 'src/solidus/spot-buy/tmpl/upload-observation-image.html',
						controller: 'UploadObservationImage',
						controllerAs: 'uploadObservationImage',
						scope: $scope
					});
			}
			iqcForm.deleteObservation = function(observationIndex,
				answerIndex) {
				var observation = iqcForm.answers[answerIndex].observations[observationIndex];
				bootbox
					.confirm({
						message: "Are you sure you want to delete ?",
						title: 'Delete',
						callback: function(data) {
							if (data) {
								if (observation.id) {
									CallRestApi
										.deleteRest(
											'spotbuyanswers/deleteobservation/'
											+ observation.id,
											function(
												response) {
												iqcForm.answers[answerIndex].observations
													.splice(
														observationIndex,
														1);
											});
								} else
									iqcForm.answers[answerIndex].observations
										.splice(
											observationIndex,
											1);
							}
						}
					});
			}

			iqcForm.NAReason = function(answerIndex) {
				$rootScope.errors = [];
				iqcForm.answers[answerIndex].observations = [];
				bootbox
					.prompt({
						title: 'Not Applicable Reason',
						inputType: 'textarea',
						value: iqcForm.answers[answerIndex].notApplicableReason,
						callback: function(result) {
							if (result)
								iqcForm.answers[answerIndex].notApplicableReason = result;
						}
					});
			}

			iqcForm.uploadGoldenImage = function(answerIndex) {
				$scope.answerIndex = answerIndex;
				$scope.answers = iqcForm.answers;
				$rootScope.errors = [];
				$scope.scrollYAmount = $window.scrollY;
				ngDialog
					.open({
						templateUrl: 'src/solidus/spot-buy/tmpl/upload-golden-image.html',
						controller: 'UploadGoldenImageCtrl',
						controllerAs: 'uploadGoldenImage',
						scope: $scope
					});
			}

			function goToDetailPage() {
				var url = '/iqcdetails/' + iqcForm.spotBuy.id;
				$location.path(url);
			}

			iqcForm.openLightboxModal = function(url) {
				if (url != '') {
					$scope.images = [{
						'url': url,
					}]
					Lightbox.openModal($scope.images, 0);
				}
			};

			iqcForm.viewCurrentChecklist = function(id) {
				$scope.checklistId = iqcForm.checklistId;
				$rootScope.errors = [];
				$scope.scrollYAmount = $window.scrollY;
				ngDialog
					.open({
						templateUrl: 'src/solidus/spot-buy-checklist/tmpl/checklist-detail.html',
						controller: 'SpotBuyChecklistDetailCtrl',
						controllerAs: 'spotBuyChecklistDetail',
						scope: $scope,
						width: '100%'
					});
			}

			iqcForm.viewAllDefectList = function(id) {
				$scope.checklistId = iqcForm.checklistId;
				$rootScope.errors = [];
				$scope.scrollYAmount = $window.scrollY;
				ngDialog
					.open({
						templateUrl: 'src/solidus/spot-buy/tmpl/all-defectlist.html',
						controller: 'AllSpotBuyDefectListCtrl',
						controllerAs: 'allSpotBuyDefectList',
						scope: $scope,
						width: '100%'
					});
			}

			iqcForm.viewQuestionDefectList = function(id) {
				iqcForm.isSubmittDisabled = false;
				iqcForm.checkForHandSymbol = false;
				$scope.checklistId = iqcForm.checklistId;
				$scope.questionId = id;
				$rootScope.errors = [];
				$scope.scrollYAmount = $window.scrollY;
				ngDialog
					.open({
						templateUrl: 'src/solidus/spot-buy/tmpl/question-defectlist.html',
						controller: 'SpotBuyQuestionDefectListCtrl',
						controllerAs: 'spotBuyQuestionDefectList',
						scope: $scope,
						width: '100%'
					});
			}

			iqcForm.viewObservationsList = function(index) {
				$scope.observations = iqcForm.answers[index].observations;
				$rootScope.errors = [];
				$scope.scrollYAmount = $window.scrollY;
				ngDialog
					.open({
						templateUrl: 'src/solidus/spot-buy/tmpl/observation-list.html',
						controller: 'ObservationListCtrl',
						controllerAs: 'observationList',
						scope: $scope
					});
			}

			iqcForm.downloadFile = function(fileKey) {
				UtilsService.downloadFile(fileKey);
			}

			$scope.$on('ngDialog.closed', function(e, $dialog) {
				if ($scope.scrollYAmount)
					$window.scrollTo(0, $scope.scrollYAmount);
			});

		});
