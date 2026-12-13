angular
	.module('Solidus.Mytask')
	.controller(
		'MyTaskFormCtrl',
		function($rootScope, $scope, CallRestApi, $location, BASE_URL,
			ngDialog, $routeParams, Lightbox, $filter,
			UtilsService, ENVIRONMENT_TYPE, $window) {
			var mytaskForm = this;
			mytaskForm.inspection = {
				id: parseInt($routeParams.inspectionId)
			};
			mytaskForm.checklistId = parseInt($routeParams.checkListId);
			mytaskForm.totalQuestions = 0;
			mytaskForm.defectDetail = false;

			mytaskForm.questions = [];
			mytaskForm.answers = [];
			mytaskForm.questionImages = [];
			mytaskForm.handSymbols = [];

			mytaskForm.paginationSize = 25;
			mytaskForm.currentPage = 1;
			mytaskForm.totalPages = 1;

			mytaskForm.submittedAnswers = [];
			mytaskForm.isChecklistLoaded = false;
			mytaskForm.isSubmittedAnswersLoaded = false;

			mytaskForm.stageInspection = null;
			if (parseInt($routeParams.stageInspectionId))
				mytaskForm.stageInspection = {
					id: parseInt($routeParams.stageInspectionId)
				};
			mytaskForm.stageName = null;

			mytaskForm.inspectionRound = null;
			if ($routeParams.inspectionRound != 'null')
				mytaskForm.inspectionRound = $routeParams.inspectionRound;

			mytaskForm.assignInspectionRound = null;
			if (parseInt($routeParams.assignInspectionRound))
				mytaskForm.assignInspectionRound = {
					id: parseInt($routeParams.assignInspectionRound)
				};

			mytaskForm.buttonText = 'Stop';
			mytaskForm.buttonPlay = true;
			mytaskForm.buttonClass = 'btn-warning';

			mytaskForm.timerOperation = function() {
				if (mytaskForm.buttonPlay) {
					mytaskForm.buttonText = 'Resume';
					$rootScope.$broadcast('timer-stop');
					$rootScope.timerRunning = false;
					mytaskForm.buttonPlay = false;
					mytaskForm.buttonClass = 'btn-success';
				} else {
					mytaskForm.buttonText = 'Stop';
					$rootScope.$broadcast('timer-resume');
					$rootScope.timerRunning = true;
					mytaskForm.buttonPlay = true;
					mytaskForm.buttonClass = 'btn-warning';
				}
			};
			$scope.$on('timer-stopped', function(event, data) {
				mytaskForm.time = data.millis;
			});
			$scope.$on('timer-start', function(event, args) {
			});

			if (mytaskForm.inspection.id) {
				CallRestApi.getRest('inspections/details/'
					+ mytaskForm.inspection.id, function(response) {
						if (response.data.status === 'SUBMITTED')
							gotoDetailPage();
						mytaskForm.inspection = response.data;
					}, 'mytaskForm');
			}

			if (mytaskForm.stageInspection) {
				CallRestApi
					.getRest(
						'stageinspections/'
						+ mytaskForm.stageInspection.id,
						function(response) {
							if (response.data) {
								if (response.data.status === 'SUBMITTED')
									gotoDetailPage();
								mytaskForm.stageName = response.data.stage.stageName;
								if (mytaskForm.inspectionRound)
									mytaskForm.stageName += ' ('
										+ mytaskForm.inspectionRound
										+ ')';
							}
						}, 'mytaskForm');
			}

			getChecklists = function() {
				if (mytaskForm.checklistId) {
					mytaskForm.checklists = [];
					var url = 'checklists/inspectionchecklists/'
						+ mytaskForm.checklistId;
					if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan
						|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv
						|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous
						|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
						url += '?inspectionId='
							+ mytaskForm.inspection.id;
					CallRestApi
						.getRest(
							url,
							function(response) {
								if (response.data.product) {
									if (response.data.product.path)
										mytaskForm.productImageUrl = BASE_URL
											+ 'files?start=0&length=100&fileKey='
											+ response.data.product.path;
								}
								mytaskForm.checkListRevision = response.data.checkListRevision;
								if (response.data)
									mytaskForm.checkListNumber = response.data.number;
								if (response.data.checkListQuestions.length > 0)
									mytaskForm.totalQuestions = response.data.checkListQuestions.length;
								angular
									.forEach(
										response.data.checkListQuestions,
										function(value,
											index) {
											if (value.question.path) {
												value.imageUrl = BASE_URL
													+ 'files?start=0&length=100&fileKey='
													+ value.question.path;
												mytaskForm.questionImages
													.push(value.imageUrl);
											} else
												mytaskForm.questionImages
													.push(null);
											mytaskForm.handSymbols
												.push({
													status: value.handSymbol,
													clicked: false
												});
											/*
											 * angular.forEach(value.question.workInstructions,
											 * function
											 * (workInstruction,
											 * index) {
											 * workInstruction.imageUrl =
											 * BASE_URL +
											 * 'files?start=0&length=100&fileKey=' +
											 * workInstruction.path;
											 * });
											 */
										});
								mytaskForm.checklists = response.data.checkListQuestions;
								mytaskForm.isChecklistLoaded = true;
								setUpQuestion();
								resumeAction();
							});
				}
			}
			getChecklists();

			if (mytaskForm.assignInspectionRound) {
				CallRestApi
					.getRest(
						'answers?start=0&length=100&getAllSubmittedByAssignInspectionRound&assignInspectionRoundId='
						+ mytaskForm.assignInspectionRound.id,
						function(response) {
							if (response.data.length > 0) {
								mytaskForm.submittedAnswers = response.data;
								mytaskForm.isSubmittedAnswersLoaded = true;
								setUpQuestion();
								resumeAction();
							}
						});
			} else {
				CallRestApi
					.getRest(
						'answers?start=0&length=100&getAllSubmittedByStageInspection&stageInspectionId='
						+ mytaskForm.stageInspection.id,
						function(response) {
							if (response.data.length > 0) {
								mytaskForm.submittedAnswers = response.data;
								mytaskForm.isSubmittedAnswersLoaded = true;
								setUpQuestion();
								resumeAction();
							}
						});
			}

			padDigits = function(number, digits) {
				return Array(
					Math.max(digits - String(number).length + 1, 0))
					.join(0)
					+ number;
			}

			mytaskForm.updateSelection = function(position, value) {
				mytaskForm.answers[position].result = value;
			}

			mytaskForm.clearNAReason = function(answerIndex) {
				mytaskForm.answers[answerIndex].notApplicableReason = null;
			}

			mytaskForm.save = function(index) {

				var answers = [];
				var answer = mytaskForm.answers[index];
				answers.push(answer);

				if (mytaskForm.handSymbols[index].status
					&& !mytaskForm.handSymbols[index].clicked) {
					bootbox
						.alert('Please click on hand symbol to go through previous defects.');
					return;
				}
				var question = answer.question;
				var dimensionDefectFound = false;
				if (!question.choice && !mytaskForm.isDimensionReviewed) {
					angular
						.forEach(
							answer.observations,
							function(observation, index) {
								if (observation.observation) {
									var observedValue = parseFloat(observation.observation);
									if (observedValue > question.expectedValue
										+ question.positiveLimit
										|| observedValue < question.expectedValue
										- question.negativeLimit)
										dimensionDefectFound = true;
								}
							});
				}
				if (dimensionDefectFound) {
					bootbox
						.confirm({
							message: "Observed value is out of range, are you sure to continue ?",
							title: 'Defect',
							callback: function(data) {
								if (data)
									mytaskForm.isDimensionReviewed = true;
							}
						});
					return;
				}

				$rootScope.$broadcast('timer-stop');
				var answerSubmit = {
					time: mytaskForm.time,
					answers: answers,
					stage: mytaskForm.stageInspection,
					assignInspectionRound: mytaskForm.assignInspectionRound,
					inspection: mytaskForm.inspection
				};
				CallRestApi.postRest('answers', answerSubmit, function(
					response) {
					bootbox.alert('Data saved successfully.');
					mytaskForm.answers[index].id = response.data.id;
					mytaskForm.time = 0;
					$rootScope.$broadcast('timer-start');
					$rootScope.$broadcast('set-starttime', 0);
				});
			}

			mytaskForm.submitt = function() {

				var handSymbolFound = false;
				var dimensionDefectFound = false;
				var answers = [];
				var isNotOK = false;
				var defectFound = false;
				var naReasonFound = false;
				var isResult = false;
				var isDefectPath = false;
				var observationFound = false;
				var defectDetail = 0;
				var position = 0;
				var observationPosition = 0;
				var defectPosition = 0;
				var defectDetailsPosition = 0;

				var tillCount = mytaskForm.currentPage < mytaskForm.totalPages ? mytaskForm.currentPage
					* mytaskForm.paginationSize
					: mytaskForm.totalQuestions;
				for (var i = (mytaskForm.currentPage - 1)
					* mytaskForm.paginationSize; i < tillCount; i++) {
					if (mytaskForm.handSymbols[i].status
						&& !mytaskForm.handSymbols[i].clicked)
						handSymbolFound = true;
					var answer = mytaskForm.answers[i];
					var question = answer.question;
					if (!question.choice
						&& !mytaskForm.isDimensionReviewed) {
						angular
							.forEach(
								answer.observations,
								function(observation, index) {
									if (observation.observation) {
										var observedValue = parseFloat(observation.observation);
										if (observedValue > question.expectedValue
											+ question.positiveLimit
											|| observedValue < question.expectedValue
											- question.negativeLimit)
											dimensionDefectFound = true;
									}
								});
					}
					answers.push(answer);
				}
				angular
					.forEach(
						mytaskForm.answers,
						function(observation, index) {
							if (index < tillCount) {
								if (observation.result == "No") {
									if (!observation.defect) {
										defectDetailsPosition = index;
										isNotOK = true;
									} else if (!observation.path) {
										defectPosition = index;
										isDefectPath = true;
									} else if (observation.observations.length <= 0) {
										defectPosition = index;
										defectFound = true;
									}
								} else if (observation.result == "NA") {
									if (observation.notApplicableReason == null) {
										position = index;
										naReasonFound = true;
									}
								} else if (!observation.result) {
									if (observation.question.choice) {
										position = index;
										isResult = true;
									}
								}

							}

							angular
								.forEach(
									observation.observations,
									function(value,
										indexObservation) {
										if (!(value.path || value.observation)) {
											observationPosition = index;
											observationFound = true;
										}
									});

						});

				position += 1;
				observationPosition += 1;
				defectPosition += 1;
				defectDetailsPosition += 1;

				if (observationFound) {
					bootbox
						.confirm({
							message: "Observation or image should not blank at position "
								+ observationPosition + '.',
							title: 'Observation',
							callback: function(data) {
								if (data)
									mytaskForm.defectDetail = true;
							}
						});
					return;
				}

				if (isDefectPath
					&& !(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)) {
					bootbox
						.confirm({
							message: "Defect image is required at position "
								+ defectPosition + '.',
							title: 'Defect Image',
							callback: function(data) {
								if (data)
									mytaskForm.defectDetail = true;
							}
						});
					return;
				}

				if (isNotOK) {
					bootbox
						.confirm({
							message: "Defect details is required at position "
								+ defectDetailsPosition + '.',
							title: 'Defect detail',
							callback: function(data) {
								if (data)
									mytaskForm.defectDetail = true;
							}
						});
					return;
				}

				if (defectFound && UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorLegrand) {
					bootbox
						.confirm({
							message: "Observation is required for Defect at position "
								+ defectPosition + '.',
							title: 'Observation',
							callback: function(data) {
								if (data)
									mytaskForm.defectDetail = true;
							}
						});
					return;
				}

				if (isResult) {
					bootbox
						.confirm({
							message: "OK / Not OK / NA is required at position "
								+ position + '.',
							title: 'Result',
							callback: function(data) {
								if (data)
									mytaskForm.defectDetail = true;
							}
						});
					return;
				}

				if (naReasonFound) {
					bootbox
						.confirm({
							message: "Not applicable reason is required at position "
								+ position + '.',
							title: 'NA Reason',
							callback: function(data) {
								if (data)
									mytaskForm.defectDetail = true;
							}
						});
					return;
				}

				if (handSymbolFound) {
					bootbox
						.alert('Please click on hand symbol to go through previous defects.');
					return;
				}
				if (dimensionDefectFound) {
					bootbox
						.confirm({
							message: "Observed value is out of range, are you sure to continue ?",
							title: 'Defect',
							callback: function(data) {
								if (data)
									mytaskForm.isDimensionReviewed = true;
							}
						});
					return;
				}

				if (answers.length > 0) {

					$rootScope.$broadcast('timer-stop');
					var answerSubmit = {
						time: mytaskForm.time,
						answers: answers,
						stage: mytaskForm.stageInspection,
						assignInspectionRound: mytaskForm.assignInspectionRound,
						inspection: mytaskForm.inspection,
						lastPage: mytaskForm.currentPage === mytaskForm.totalPages
					};
					CallRestApi
						.postRest(
							'answers/submitall',
							answerSubmit,
							function(response) {
								$rootScope.errors = [];
								mytaskForm.time = 0;
								$rootScope
									.$broadcast('timer-start');
								$rootScope.$broadcast(
									'set-starttime', 0);
								if (mytaskForm.currentPage < mytaskForm.totalPages) {
									mytaskForm.currentPage++;
									setupAnswers();
								} else
									gotoDetailPage();
							});
				}
			}

			mytaskForm.resolvedDefect = function(answerId) {
				$scope.answerId = answerId;
				$scope.fromMytaskdeaitl = false;
				$scope.fromMytaskfrom = true;
				$rootScope.errors = [];
				ngDialog
					.open({
						templateUrl: 'src/solidus/inspection/tmpl/resolve-defect.html',
						controller: 'ResolveDefectCtrl',
						controllerAs: 'resolveDefect',
						scope: $scope,
						width: '60%'
					});
			}

			$rootScope.resolvedAfereAction = function() {
				$rootScope.errors = [];
				setupAnswers();
			}

			resumeAction = function() {
				if (mytaskForm.isChecklistLoaded
					&& mytaskForm.isSubmittedAnswersLoaded) {
					var found = true;
					var count = 0;
					angular
						.forEach(
							mytaskForm.checklists,
							function(checklist, index) {
								if (found) {
									var submittedFound = false;
									angular
										.forEach(
											mytaskForm.submittedAnswers,
											function(
												submittedAnswer,
												index) {
												if (submittedAnswer.checkListQuestion.id === checklist.id)
													submittedFound = true;
											});
									if (submittedFound)
										count++;
									else
										found = false;
								}
							});
					mytaskForm.currentPage += (count - (count % mytaskForm.paginationSize))
						/ mytaskForm.paginationSize;
					setupAnswers(true);
				}
			}

			setupAnswers = function(useSubmittedData) {

				$rootScope.$broadcast('timer-reset');

				var tillCount = mytaskForm.currentPage < mytaskForm.totalPages ? mytaskForm.currentPage
					* mytaskForm.paginationSize
					: mytaskForm.totalQuestions;
				var time = 0;
				for (var i = (mytaskForm.currentPage - 1)
					* mytaskForm.paginationSize; i < tillCount; i++) {
					var answer = mytaskForm.answers[i];
					var data = [];// TODO
					if (useSubmittedData) {
						var submittedFound = [];
						angular
							.forEach(
								mytaskForm.submittedAnswers,
								function(submittedAnswer, index) {
									if (submittedAnswer.checkListQuestion.id === answer.checkListQuestion.id)
										submittedFound
											.push(submittedAnswer);
								});
						if (submittedFound)
							data = submittedFound;
					} else {
						if (mytaskForm.assignInspectionRound) {
							CallRestApi
								.getRestSync(
									'answers?start=0&length=100&getBy=checkListQuestionAndAssignInspectionRound&checkListQuestionId='
									+ answer.checkListQuestion.id
									+ '&assignInspectionRoundId='
									+ mytaskForm.assignInspectionRound.id,
									function(response) {
										data = response.data;
									});
						} else {
							CallRestApi
								.getRestSync(
									'answers?start=0&length=100&getBy=checkListQuestionAndStageInspection&checkListQuestionId='
									+ answer.checkListQuestion.id
									+ '&stageInspectionId='
									+ mytaskForm.stageInspection.id,
									function(response) {
										data = response.data;
									});
						}
					}
					if (data.length > 0) {
						var existingAnswer = data[0];
						answer.id = existingAnswer.id;
						answer.result = existingAnswer.result;
						answer.path = existingAnswer.path;
						answer.answerText = existingAnswer.answerText;
						answer.observedValue = existingAnswer.observedValue;
						answer.defectCategory = existingAnswer.defectCategory;
						answer.severity = existingAnswer.severity;
						answer.faultType = existingAnswer.faultType;
						answer.defect = existingAnswer.defect;
						answer.defectOwner = existingAnswer.defectOwner;
						answer.stage = existingAnswer.stage;
						answer.correctionNote = existingAnswer.correctionNote;
						answer.defectNote = existingAnswer.defectNote;
						answer.answerImage = existingAnswer.answerImage;
						answer.attachment = existingAnswer.attachment;
						answer.notApplicableReason = existingAnswer.notApplicableReason;
						if (!existingAnswer.question.choice) {
							angular
								.forEach(
									existingAnswer.observations,
									function(observation, index) {
										if (observation.observation)
											observation.observation = parseFloat(observation.observation);
									});
						}
						answer.observations = existingAnswer.observations;
						if (existingAnswer.time)
							time += parseInt(existingAnswer.time);
					}
				}
				$rootScope.$broadcast('timer-start');
				$rootScope.$broadcast('set-starttime', time);
			}

			setUpQuestion = function() {

				$rootScope.errors = [];

				mytaskForm.totalPages = Math
					.floor(mytaskForm.checklists.length
						/ mytaskForm.paginationSize);
				if ((mytaskForm.checklists.length % mytaskForm.paginationSize) > 0)
					mytaskForm.totalPages++;

				var questions = [];
				var answers = [];
				angular.forEach(mytaskForm.checklists, function(
					checklist, index) {
					questions.push(checklist.question);
					answers.push(getBlankAnswerData(checklist,
						checklist.question));
				});
				if (answers.length > 0) {
					$rootScope.$broadcast('timer-start');
					$rootScope.$broadcast('set-starttime', 0);
				}
				mytaskForm.questions = questions;
				mytaskForm.answers = answers;

			}

			mytaskForm.previousPage = function() {
				if (mytaskForm.currentPage > 1) {
					mytaskForm.currentPage--;
					setupAnswers();
				}
			}

			mytaskForm.nextPage = function() {
				if (mytaskForm.currentPage < mytaskForm.totalPages) {
					mytaskForm.currentPage++;
					setupAnswers();
				}
			}

			function checkPriviousDefect(questionId, index) {// TODO
				// currently
				// not
				// in
				// use..
				if (questionId) {
					CallRestApi
						.getRest(
							'answers?start=0&length=10&getDefectBy=checkListAndQuestion&checkListId='
							+ mytaskForm.checklistId
							+ "&questionId="
							+ questionId,
							function(response) {
								if (response.data.data.length > 0)
									mytaskForm.handSymbols[index] = true;
							});
				}
			}

			mytaskForm.uploadAnswerImage = function(index) {
				if (mytaskForm.answers[index].result === 'No')
					mytaskForm.updateSelection(index, 'Yes');
				$scope.answerIndex = index;
				$scope.answers = mytaskForm.answers;
				$rootScope.errors = [];
				$scope.scrollYAmount = $window.scrollY;
				ngDialog
					.open({
						templateUrl: 'src/solidus/my-task/tmpl/upload-answer-image.html',
						controller: 'UploadAnswerImage',
						controllerAs: 'uploadAnswerImage',
						scope: $scope
					});
			}
			mytaskForm.uploadDefectImage = function(index) {
				mytaskForm.answers[index].answerImage = null;
				$scope.answerIndex = index;
				$scope.assemblyId = $routeParams.assemblyId;
				$scope.answers = mytaskForm.answers;
				$rootScope.errors = [];
				$scope.scrollYAmount = $window.scrollY;
				ngDialog
					.open({
						templateUrl: 'src/solidus/my-task/tmpl/upload-defect-image.html',
						controller: 'UploadDefectImage',
						controllerAs: 'uploadDefectImage',
						scope: $scope
					});
			}
			mytaskForm.removeImage = function(answerIndex) {
				mytaskForm.answers[answerIndex].path = null;
				mytaskForm.answers[answerIndex].defectNote = null;
				mytaskForm.answers[answerIndex].defect = null;
				mytaskForm.answers[answerIndex].defectCategory = null;
				mytaskForm.answers[answerIndex].correctionNote = null;
			}

			gotoDetailPage = function() {
				var url = '/mytaskdetails/' + mytaskForm.inspection.id;
				$location.path(url);
			}

			mytaskForm.openLightboxModal = function(url) {
				if (url != '') {
					$scope.images = [{
						url: url,
					}]
					Lightbox.openModal($scope.images, 0);
				}
			};

			mytaskForm.viewCurrentCheckList = function(id) {
				$scope.checkListId = mytaskForm.checklistId;
				$rootScope.errors = [];
				$scope.scrollYAmount = $window.scrollY;
				ngDialog
					.open({
						templateUrl: 'src/solidus/my-task/tmpl/current-checklist.html',
						controller: 'CurrentCheckListCtrl',
						controllerAs: 'currentCheckList',
						scope: $scope,
						width: '100%'
					});
			}

			mytaskForm.viewAllDefectList = function(id) {
				$scope.checkListId = mytaskForm.checklistId;
				$rootScope.errors = [];
				$scope.scrollYAmount = $window.scrollY;
				ngDialog
					.open({
						templateUrl: 'src/solidus/my-task/tmpl/all-defectlist.html',
						controller: 'AllDefectListCtrl',
						controllerAs: 'allDefectList',
						scope: $scope,
						width: '100%'
					});
			}

			mytaskForm.viewQuestionDefectList = function(id) {
				$scope.checkListId = mytaskForm.checklistId;
				$scope.questionId = id;
				$rootScope.errors = [];
				$scope.scrollYAmount = $window.scrollY;
				ngDialog
					.open({
						templateUrl: 'src/solidus/my-task/tmpl/question-defectlist.html',
						controller: 'QuestionDefectListCtrl',
						controllerAs: 'questionDefectList',
						scope: $scope,
						width: '100%'
					});
			}

			getAnswerData = function(checklistQuestion, question,
				answer) {
				if (!question.choice) {
					angular
						.forEach(
							answer.observations,
							function(observation, index) {
								if (observation.observation)
									observation.observation = parseFloat(observation.observation);
							});
				}
				var answerData = {
					id: answer.id,
					result: answer.result,
					defect: answer.defect,
					defectNote: answer.defectNote,
					observedValue: answer.observedValue,
					path: answer.path,
					observations: answer.observations,
					checkListQuestion: {
						id: checklistQuestion.id
					},
					stageInspection: mytaskForm.stageInspection,
					question: question,
					defectCategory: answer.defectCategory,
					severity: answer.severity,
					faultType: answer.faultType,
					correctionNote: answer.correctionNote,
					answerImage: answer.answerImage,
					attachment: answer.attachment,
					notApplicableReason: answer.notApplicableReason,
					answerText: answer.answerText,
					defectOwner: answer.defectOwner
				};
				mytaskForm.isDimensionReviewed = false;
				return answerData;
			}
			getBlankAnswerData = function(checklistQuestion, question) {
				var observations = [];
				if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan
					|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv
					|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous
					|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) {
					if (question.sampleSize && !question.choice) {
						for (var int = 0; int < question.sampleSize; int++)
							observations.push({});
					} else if (!question.choice)
						observations.push({});
					else if (UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorTitan
						&& UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorVertiv
						&& UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorLegrand)
						observations.push({});
				}
				var answerData = {
					observations: observations,
					checkListQuestion: {
						id: checklistQuestion.id
					},
					stageInspection: mytaskForm.stageInspection,
					question: question,
					defect: null
				};
				mytaskForm.isDimensionReviewed = false;
				return answerData;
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
							mytaskForm.answers[answerIndex].attachment = response.data.filePath;
						}, 'preSpotBuyForm');
			}

			mytaskForm.addObservation = function(answerIndex) {
				mytaskForm.answers[answerIndex].observations.push({});
			}
			mytaskForm.uploadObservation = function(observationIndex,
				answerIndex) {
				$scope.observationIndex = observationIndex;
				$scope.answerIndex = answerIndex;
				$scope.answers = mytaskForm.answers;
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
			mytaskForm.uploadObservationImage = function(
				observationIndex, answerIndex) {
				$scope.observationIndex = observationIndex;
				$scope.answerIndex = answerIndex;
				$scope.answers = mytaskForm.answers;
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
			mytaskForm.deleteObservation = function(observationIndex,
				answerIndex) {
				bootbox
					.confirm({
						message: "Are you sure you want to delete ?",
						title: 'Delete',
						callback: function(data) {
							if (data)
								mytaskForm.answers[answerIndex].observations
									.splice(observationIndex, 1);
						}
					});
			}
			mytaskForm.viewObservationsList = function(index) {
				$scope.observations = mytaskForm.answers[index].observations;
				$rootScope.errors = [];
				ngDialog
					.open({
						templateUrl: 'src/solidus/spot-buy/tmpl/observation-list.html',
						controller: 'ObservationListCtrl',
						controllerAs: 'observationList',
						scope: $scope
					});
			}

			mytaskForm.NAReason = function(answerIndex) {
				$rootScope.errors = [];
				bootbox
					.prompt({
						title: 'Not Applicable Reason',
						inputType: 'textarea',
						value: mytaskForm.answers[answerIndex].notApplicableReason,
						callback: function(result) {
							if (result)
								mytaskForm.answers[answerIndex].notApplicableReason = result;
						}
					});
			}

			mytaskForm.getSelectorOptions = function(question) {
				var precision = getPrecision(question);
				var tickInterval = parseFloat($filter('customNumber')
					(
						((question.expectedValue + question.positiveLimit) - (question.expectedValue - question.negativeLimit)) / 5,
						precision));
				var options = {
					floor: parseFloat($filter('customNumber')
						(
							question.expectedValue
							- question.negativeLimit,
							precision)),
					ceil: question.expectedValue
						+ question.positiveLimit,
					step: 1 / Math.pow(10, precision),
					precision: precision,
					hidePointerLabels: true,
					showTicksValues: true,
					showTicks: tickInterval
					// ticksArray: getTicksArray(question, precision)
				};
				return options;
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
			getTicksArray = function(question, precision) {
				var ticksArray = [parseFloat($filter('customNumber')
					(
						question.expectedValue
						- question.negativeLimit,
						precision))];
				var tickInterval = ((question.expectedValue + question.positiveLimit) - (question.expectedValue - question.negativeLimit)) / 5;
				for (var i = 1; i < 5; i++)
					ticksArray
						.push(parseFloat($filter('customNumber')
							(
								(question.expectedValue - question.negativeLimit)
								+ (tickInterval * i),
								precision)));
				ticksArray.push(parseFloat($filter('customNumber')
					(
						question.expectedValue
						+ question.positiveLimit,
						precision)));
				return ticksArray;
			}

			$scope.$on('ngDialog.closed', function(e, $dialog) {
				if ($scope.scrollYAmount)
					$window.scrollTo(0, $scope.scrollYAmount);
			});
		});
