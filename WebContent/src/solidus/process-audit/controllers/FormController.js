angular.module('Solidus.ProcessAudit').controller('ProcessAuditFormCtrl',
	function ($rootScope, $scope, CallRestApi, $location, BASE_URL, ngDialog, $routeParams, Lightbox, $filter) {
		var processAuditForm = this;
		processAuditForm.processAudit = { 'id': parseInt($routeParams.processAuditId) };
		processAuditForm.stage = { 'id': parseInt($routeParams.stageInspectionId) };
		processAuditForm.stageInspection = null;
		processAuditForm.currentQuestion = 0;
		processAuditForm.totalQuestion = 0;

		if (parseInt($routeParams.stageInspectionId)) {
			processAuditForm.stageInspection = { "id": processAuditForm.stage.id };
		}
		processAuditForm.isQuestionImage = false;
		processAuditForm.isHotSpotQuestion = false;
		processAuditForm.stageName = '';

		processAuditForm.isSubmittDisabled = false;
		processAuditForm.isDefectHand = false;

		$scope.$on('timer-stopped', function (event, data) {
			processAuditForm.time = data.millis;
		});
		$scope.$on('timer-start', function (event, args) {});
		
		if ($routeParams.processAuditId) {
			processAuditForm.processAudit = { 'id': parseInt($routeParams.processAuditId) };
			var inspectionId = processAuditForm.processAudit.id;
			CallRestApi.getRest('processaudits/' + parseInt($routeParams.processAuditId), function (response) {
				processAuditForm.processAudit = response.data;
				processAuditForm.processAudit.number = padDigits(response.data.id, 7);
				
				var frequency = response.data.frequency;
				if(frequency)
					processAuditForm.processAudit.frequency = frequency.charAt(0).toUpperCase() + frequency.substr(1).toLowerCase();
				else
					processAuditForm.processAudit.frequency = '';
			}, 'processAuditForm');
		}
		if (parseInt($routeParams.checkListId)) {
			getChecklists();
		}

		function getChecklists() {
			if ($routeParams.checkListId) {
				processAuditForm.checklists = [];
				processAuditForm.imageUrl = null;
				CallRestApi.getRest('checklists?getBy=idAndFrequency&start=0&length=100&id=' + parseInt($routeParams.checkListId) + '&frequency=' + $routeParams.frequency, function (response) {
					if (response.data) {
						processAuditForm.checkListId = response.data.id;
						processAuditForm.checkListNumber = response.data.number;
						response.data.checkListQuestions = response.data.checkListQuestions.sort(function (a, b) { return a.questionNumber - b.questionNumber });//$filter('orderBy')(response.data.checkListQuestions, 'questionNumber', false) 
					}
					if (response.data.checkListQuestions.length > 0) {
						processAuditForm.totalQuestion = response.data.checkListQuestions.length;
					}
					angular.forEach(response.data.checkListQuestions, function (value, index) {
						value.questionNumber = index + 1;
						value.imageUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + value.question.path;
						if(!value.rating)
							value.rating = 0;
					});
					processAuditForm.checklists = response.data.checkListQuestions;
					processAuditForm.isQuestionImage = true;
					resumeAction();
					setUpQuestion();
				});
			}
		}


		processAuditForm.updateSelection = function (position, value) {
			processAuditForm.answers[position].result = value;

			if (value === 'Yes') {
				processAuditForm.isDefect = false;
				if (!processAuditForm.isSubmittDisabled)
					processAuditForm.submitt();
			}else if(value === 'No'){
				processAuditForm.isDefect = true;
			}else if(value === 'NA'){
				processAuditForm.isDefect = false;
			}
		}

		processAuditForm.save = function () {
			$rootScope.$broadcast('timer-stop');
			if (processAuditForm.answers.length > 0) {
				var answerSubmit = { 'time': processAuditForm.time, 'answers': processAuditForm.answers, "processAudit": { 'id': processAuditForm.processAudit.id }, "auditArea": { 'id': processAuditForm.processAudit.auditArea.id } };
				CallRestApi.postRest('processauditanswers?operation=saved', answerSubmit, function (response) {
					$rootScope.errors = [];
					processAuditForm.isDefect = false;
					processAuditForm.answers = [];
					processAuditForm.questions = [];
					processAuditForm.time = 0;
					$rootScope.$broadcast('timer-reset');
					var found = false;
					var data;
					angular.forEach(processAuditForm.checklists, function (checklist, index) {
						if (!found && !checklist.current) {
							data = checklist;
							checklist.current = true;
							found = true;
							var questions = [];
							questions.push(checklist.question);
							processAuditForm.questions = questions;
							processAuditForm.imageUrl = checklist.imageUrl;
						}
					});

					if (found) {
						checkPriviousDefect(data.question.id);
						if (parseInt($routeParams.processAuditId)) {
							CallRestApi.getRest('processauditanswers?start=0&length=100&getBy=checkListQuestionAndProcessAudit&checkListQuestionId=' + data.id + "&processAuditId=" + $routeParams.processAuditId, function (response) {
								var answers = [];
								if (response.data.data.length > 0) {
									var time = 0;
									angular.forEach(processAuditForm.questions, function (questionData, index) {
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
									angular.forEach(processAuditForm.questions, function (value, index) {
										var answerData = getBlankAnswerData(data, value);
										answers.push(answerData);
									});
								}
								if (answers.length > 0) {
									processAuditForm.startFromTime = parseInt(time);
									$rootScope.$broadcast('timer-start');
									if (processAuditForm.startFromTime) {
										$rootScope.$broadcast('set-starttime', time);
									}
								}
								processAuditForm.answers = answers;
								processAuditForm.isHotSpotQuestion = true;
							});
						}
					} else {
						checkStageInspectionAvailable();
					}

				});
			}
		}
		processAuditForm.submitt = function () {
			$rootScope.$broadcast('timer-stop');
			if (processAuditForm.answers.length > 0) {
				var answerSubmit = { 'time': processAuditForm.time, 'answers': processAuditForm.answers, "processAudit": { 'id': processAuditForm.processAudit.id }, "auditArea": { 'id': processAuditForm.processAudit.auditArea.id } };
				CallRestApi.postRest('processauditanswers', answerSubmit, function (response) {
					$rootScope.errors = [];
					processAuditForm.isDefect = false;
					processAuditForm.answers = [];
					processAuditForm.questions = [];
					processAuditForm.time = 0;
					$rootScope.$broadcast('timer-reset');
					var found = false;
					var data;
					angular.forEach(processAuditForm.checklists, function (checklist, index) {
						if (!found && !checklist.current) {
							checklist.current = true;
							data = checklist;
							found = true;
							var questions = [];
							questions.push(data.question);
							processAuditForm.questions = questions;
							processAuditForm.imageUrl = checklist.imageUrl;
						}
					});

					if (found) {
						processAuditForm.currentQuestion = processAuditForm.currentQuestion + 1;
						checkPriviousDefect(data.question.id);
						if (parseInt($routeParams.processAuditId)) {
							CallRestApi.getRest('processauditanswers?start=0&length=100&getBy=checkListQuestionAndProcessAudit&checkListQuestionId=' + data.id + "&processAuditId=" + $routeParams.processAuditId, function (response) {
								var answers = [];
								if (response.data.data.length > 0) {
									var time = 0;
									angular.forEach(processAuditForm.questions, function (questionData, index) {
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
									angular.forEach(processAuditForm.questions, function (value, index) {
										var answerData = getBlankAnswerData(data, value);
										answers.push(answerData);
									});
								}
								if (answers.length > 0) {
									processAuditForm.startFromTime = parseInt(time);
									$rootScope.$broadcast('timer-start');
									if (processAuditForm.startFromTime) {
										$rootScope.$broadcast('set-starttime', time);
									}
								}
								processAuditForm.answers = answers;
								processAuditForm.isHotSpotQuestion = true;
							});
						}
					} else {
						checkStageInspectionAvailable();
					}
				});
			}
		}

		$rootScope.resolvedAfereAction = function () {
			$rootScope.errors = [];
			processAuditForm.answers = [];
			processAuditForm.questions = [];
			processAuditForm.time = 0;
			$rootScope.$broadcast('timer-reset');
			var found = true;
			var data = processAuditForm.checklists[processAuditForm.currentQuestion];
			var questions = [];
			questions.push(data.question);
			processAuditForm.questions = questions;
			processAuditForm.imageUrl = processAuditForm.checklists[processAuditForm.currentQuestion].imageUrl;
			if (found) {
				processAuditForm.currentQuestion = processAuditForm.currentQuestion;
				checkPriviousDefect(data.question.id);
				if (parseInt($routeParams.processAuditId)) {
					CallRestApi.getRest('processauditanswers?start=0&length=100&getBy=checkListQuestionAndProcessAudit&checkListQuestionId=' + data.id + "&processAuditId=" + $routeParams.processAuditId, function (response) {
						var answers = [];
						if (response.data.data.length > 0) {
							var time = 0;
							angular.forEach(processAuditForm.questions, function (questionData, index) {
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
							angular.forEach(processAuditForm.questions, function (value, index) {
								var answerData = getBlankAnswerData(data, value);
								answers.push(answerData);
							});
						}
						if (answers.length > 0) {
							processAuditForm.startFromTime = parseInt(time);
							$rootScope.$broadcast('timer-start');
							if (processAuditForm.startFromTime) {
								$rootScope.$broadcast('set-starttime', time);
							}
						}
						processAuditForm.answers = answers;
						processAuditForm.isHotSpotQuestion = true;
					});
				}
			} else {
				checkStageInspectionAvailable();
			}
		}

		function resumeAction() {
			var found = false;
			angular.forEach(processAuditForm.checklists, function (checklist, index) {
				if (!found) {
					if (parseInt($routeParams.processAuditId)) {
						CallRestApi.getRestSync('processauditanswers?start=0&length=100&getBy=checkListQuestionAndProcessAudit&checkListQuestionId=' + checklist.id + "&processAuditId=" + $routeParams.processAuditId, function (response) {
							if (response.data.length > 0) {
								processAuditForm.currentQuestion = processAuditForm.currentQuestion + 1;
								checklist.current = true;
							} else {
								found = true;
							}
						});
					}
				}
			});
		}

		processAuditForm.priviousQuestion = function () {
			if (processAuditForm.currentQuestion > 0) {

				$rootScope.errors = [];
				processAuditForm.answers = [];
				processAuditForm.questions = [];
				processAuditForm.time = 0;
				$rootScope.$broadcast('timer-reset');
				var found = true;
				processAuditForm.checklists[processAuditForm.currentQuestion].current = false;
				var data = processAuditForm.checklists[processAuditForm.currentQuestion - 1];
				var questions = [];
				questions.push(data.question);
				processAuditForm.questions = questions;
				processAuditForm.imageUrl = processAuditForm.checklists[processAuditForm.currentQuestion - 1].imageUrl;
				if (found) {
					processAuditForm.currentQuestion = processAuditForm.currentQuestion - 1;
					checkPriviousDefect(data.question.id);
					if (parseInt($routeParams.processAuditId)) {
						CallRestApi.getRest('processauditanswers?start=0&length=100&getBy=checkListQuestionAndProcessAudit&checkListQuestionId=' + data.id + "&processAuditId=" + $routeParams.processAuditId, function (response) {
							var answers = [];
							if (response.data.data.length > 0) {
								var time = 0;
								angular.forEach(processAuditForm.questions, function (questionData, index) {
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
								angular.forEach(processAuditForm.questions, function (value, index) {
									var answerData = getBlankAnswerData(data, value);
									answers.push(answerData);
								});
							}
							if (answers.length > 0) {
								processAuditForm.startFromTime = parseInt(time);
								$rootScope.$broadcast('timer-start');
								if (processAuditForm.startFromTime) {
									$rootScope.$broadcast('set-starttime', time);
								}
							}
							processAuditForm.answers = answers;
							processAuditForm.isHotSpotQuestion = true;
						});
					}

				} else {
					checkStageInspectionAvailable();
				}
			}
		}

		function setUpQuestion(data) {
			$rootScope.errors = [];
			processAuditForm.answers = [];
			processAuditForm.questions = [];
			processAuditForm.time = 0;
			$rootScope.$broadcast('timer-reset');
			var found = false;
			var data;
			angular.forEach(processAuditForm.checklists, function (checklist, index) {
				if (!found && !checklist.current) {
					checklist.current = true;
					data = checklist;
					found = true;
					var questions = [];
					questions.push(data.question);
					processAuditForm.questions = questions;
					processAuditForm.imageUrl = checklist.imageUrl;
				}
			});

			if (found) {
				checkPriviousDefect(data.question.id);
				if (parseInt($routeParams.processAuditId)) {
					CallRestApi.getRest('processauditanswers?start=0&length=100&getBy=checkListQuestionAndProcessAudit&checkListQuestionId=' + data.id + "&processAuditId=" + $routeParams.processAuditId, function (response) {
						var answers = [];
						if (response.data.data.length > 0) {
							var time = 0;
							angular.forEach(processAuditForm.questions, function (questionData, index) {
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
							angular.forEach(processAuditForm.questions, function (value, index) {
								var answerData = getBlankAnswerData(data, value);
								answers.push(answerData);
							});
						}
						if (answers.length > 0) {
							processAuditForm.startFromTime = parseInt(time);
							$rootScope.$broadcast('timer-start');
							if (processAuditForm.startFromTime) {
								$rootScope.$broadcast('set-starttime', time);
							}
						}
						processAuditForm.answers = answers;
						processAuditForm.isHotSpotQuestion = true;
					});
				}

			} else {
				checkStageInspectionAvailable();
			}
		}

		getAnswerData = function(checklistQuestion, question, answer) {
			var questionData = { id: question.id, questionText: question.questionText, category : {id : question.category.id, name : question.category.name}, choice: question.choice, expectedValue: question.expectedValue, positiveLimit: question.positiveLimit, negativeLimit: question.negativeLimit, unit: question.unit };
			var answerData = { id: answer.id, result: answer.result, answerText: answer.answerText, rating: answer.rating, defectCategory: answer.defectCategory, correctionNote: answer.correctionNote, defectNote: answer.defectNote, observedValue: answer.observedValue, path: answer.path, checkListQuestion: { id: checklistQuestion.id, questionNumber: checklistQuestion.questionNumber }, notApplicableReason: answer.notApplicableReason, question: questionData, answerImage: answer.answerImage };
			return answerData;
		}
		getBlankAnswerData = function(checklistQuestion, question) {
			var questionData = { id: question.id, questionText: question.questionText, category : {id : question.category.id, name : question.category.name}, choice: question.choice, expectedValue: question.expectedValue, positiveLimit: question.positiveLimit, negativeLimit: question.negativeLimit, unit: question.unit };
			var answerData = { rating: checklistQuestion.rating, checkListQuestion: { id: checklistQuestion.id, questionNumber: checklistQuestion.questionNumber }, processAudit: { id: processAuditForm.processAudit.id }, auditArea: { id: processAuditForm.processAudit.auditArea.id }, question: questionData };
			return answerData;
		}
		
		function checkPriviousDefect(questionId) {
			if (questionId) {
				CallRestApi.getRest('processauditanswers?start=0&length=10&getDefectBy=checkListAndQuestion&checkListId=' + processAuditForm.checkListId + "&questionId=" + questionId, function (response) {
					if (response.data.data.length > 0) {
						processAuditForm.isSubmittDisabled = true;
						processAuditForm.isDefectHand = true;
					} else {
						processAuditForm.isSubmittDisabled = false;
						processAuditForm.isDefectHand = false;
					}
				});
			}
		}

		processAuditForm.uploadAnswerImage = function (index) {
			processAuditForm.answers[index].result = null;
			processAuditForm.isDefect = false;
			$scope.answerIndex = index;
			$scope.answers = processAuditForm.answers;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/my-task/tmpl/upload-answer-image.html',
				controller: 'UploadAnswerImage',
				controllerAs: 'uploadAnswerImage',
				scope: $scope
			});
		}

		processAuditForm.clearNAReason = function (answerIndex) {
			processAuditForm.answers[answerIndex].notApplicableReason = null;
		}

		processAuditForm.uploadDefectImage = function (index) {
			processAuditForm.answers[index].answerImage = null;
			$scope.answerIndex = index;
			$scope.answers = processAuditForm.answers;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/process-audit/tmpl/upload-defect-image.html',
				controller: 'UploadProcessAuditDefectImageCtrl',
				controllerAs: 'uploadProcessAuditDefectImage',
				scope: $scope
			});
		}
		processAuditForm.removeImage = function (answerIndex) {
			processAuditForm.answers[answerIndex].path = null;
			processAuditForm.answers[answerIndex].defectNote = null;
			processAuditForm.answers[answerIndex].defectCategory = null;
			processAuditForm.answers[answerIndex].correctionNote = null;
		}

		function checkStageInspectionAvailable() {
			processAuditForm.processAudit.id;
			var url = "/processauditdetails/" + parseInt($routeParams.processAuditId);
			$location.path(url);
		}

		function padDigits(number, digits) {
			return Array(Math.max(digits - String(number).length + 1, 0)).join(0) + number;
		}

		processAuditForm.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

		processAuditForm.viewCurrentCheckList = function (id) {
			$scope.checkListId = processAuditForm.checkListId;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/process-audit/tmpl/current-checklist.html',
				controller: 'CurrentCheckListCtrl',
				controllerAs: 'currentCheckList',
				scope: $scope,
				width: '200%'
			});
		}

		processAuditForm.viewAllDefectList = function (id) {
			$scope.checkListId = processAuditForm.checkListId;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/process-audit/tmpl/all-defectlist.html',
				controller: 'AllProcessAuditDefectListCtrl',
				controllerAs: 'allDefectList',
				scope: $scope,
				width: '200%'
			});
		}

		processAuditForm.viewQuestionDefectList = function (id) {
			processAuditForm.isSubmittDisabled = false;
			$scope.checkListId = processAuditForm.checkListId;
			$scope.questionId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/process-audit/tmpl/question-defectlist.html',
				controller: 'QuestionProcessAuditDefectListCtrl',
				controllerAs: 'questionDefectList',
				scope: $scope,
				width: '200%'
			});
		}

		processAuditForm.NAReason = function (answerIndex) {
			$rootScope.errors = [];
			bootbox.prompt({
				title: 'Not Applicable Reason', 
				inputType: 'textarea',
				value: processAuditForm.answers[answerIndex].notApplicableReason,
				callback: function(result){
					if(result)
						processAuditForm.answers[answerIndex].notApplicableReason = result;
				}
			});
		}

	});
