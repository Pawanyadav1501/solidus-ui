angular
		.module('Solidus.Mytask')
		.controller(
				'MyTaskDetailCtrl',
				function($rootScope, $scope, CallRestApi, ngDialog, BASE_URL,
						$routeParams, $location, Lightbox, UtilsService,
						ENVIRONMENT_TYPE) {

					var myTaskDetail = this;
					myTaskDetail.stageInspection = {};
					myTaskDetail.review = {};
					myTaskDetail.defectFound = false;
					myTaskDetail.checkForDefect = false;

					myTaskDetail.defectClicked = false;
					myTaskDetail.defectClickedTabId = null;

					if (UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.philippines
							&& UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorLegrand)
						myTaskDetail.checkForDefect = true;

					var stageInspectionURL = '';
					if ($routeParams.inspectionId) {
						var stageInspectionURL = 'inspections/'
								+ $routeParams.inspectionId
								+ '?get=reportByStageInspection&start=0&length=100&stageInspectionId=';

						$scope.tabs = [];
						CallRestApi
								.getRest(
										'inspections/'
												+ $routeParams.inspectionId
												+ '?get=report',
										function(response) {
											myTaskDetail.review = response.data;
											myTaskDetail.review.number = padDigits(
													response.data.id, 7);
											if (myTaskDetail.review.foundDefect)
												myTaskDetail.defectFound = true;
											if (myTaskDetail.review.inspectionAnswer) {
												$scope.tabs.push({
													title : '',
													id : null,
													index : 0,
													isLoaded : true
												});
												patchTabData(
														myTaskDetail.review.inspectionAnswer,
														0);
											} else {
												angular
														.forEach(
																myTaskDetail.review.stageInspections,
																function(
																		stageInspection,
																		index) {
																	$scope.tabs
																			.push({
																				title : stageInspection.stage.stageName,
																				content : null,
																				id : stageInspection.id,
																				index : index,
																				isLoaded : false
																			});
																});
											}
											var date = new Date(
													myTaskDetail.review.time);
											date
													.setMilliseconds(date
															.getMilliseconds() - 19800000);
											myTaskDetail.review.formatedTime = timeFormat(
													date, "HH:MM:SS");
											if (myTaskDetail.defectFound
													&& myTaskDetail.checkForDefect)
												bootbox
														.alert('You can not submit the checklist as there is defect, please resolve it to continue.');
										}, 'myTaskDetail');
					}

					$scope.model = {
						name : 'Tabs'
					};

					myTaskDetail.submit = function(url) {
						if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan
								|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous) {
							if (myTaskDetail.review.id) {
								$rootScope.errors = [];
								$scope.inspectionId = myTaskDetail.review.id;
								ngDialog
										.open({
											templateUrl : 'src/solidus/my-task/tmpl/summary-form.html',
											controller : 'InspectionSummaryFormCtrl',
											controllerAs : 'inspectionSummaryForm',
											scope : $scope
										});
							}
						} else {
							var url = '/premytasks';
							$location.path(url);
						}
					}

					myTaskDetail.inspectAgain = function(id) {
						if (id) {
							$scope.answerId = id;
							$rootScope.errors = [];
							ngDialog
									.open({
										templateUrl : 'src/solidus/my-task/tmpl/double-inspection-form.html',
										controller : 'DoubleInspectionFormCtrl',
										controllerAs : 'doubleInspectionForm',
										scope : $scope,
										width : '70%'
									});
						}
					}

					myTaskDetail.openLightboxModal = function(url) {
						if (url != '') {
							$scope.images = [ {
								'url' : url,
							} ]
							Lightbox.openModal($scope.images, 0);
						}
					};

					myTaskDetail.viewDefectDetail = function(id) {
						$scope.answerId = id;
						$rootScope.errors = [];
						ngDialog
								.open({
									templateUrl : 'src/solidus/inspection/tmpl/defect-detail.html',
									controller : 'DefectDetailCtrl',
									controllerAs : 'defectDetail',
									scope : $scope
								});
					}

					myTaskDetail.onTabSelect = function(index) {
						if (!$scope.tabs[index].isLoaded) {
							CallRestApi.getRest(stageInspectionURL
									+ $scope.tabs[index].id,
									function(response) {
										var inspectionAnswer = response.data;
										patchTabData(inspectionAnswer, index);
										$scope.tabs[index].isLoaded = true;
									}, 'myTaskDetail');
						}
					}

					function patchTabData(inspectionAnswer, index) {
						angular
								.forEach(
										inspectionAnswer.stageInspectionQuestions,
										function(stageInspectionQuestion, index) {
											if (stageInspectionQuestion.question.path)
												stageInspectionQuestion.question.imgUrl = BASE_URL
														+ 'files?start=0&length=100&fileKey='
														+ stageInspectionQuestion.question.path;
											angular
													.forEach(
															stageInspectionQuestion.stageInspectionAnswers,
															function(
																	stageInspectionAnswer,
																	index) {
																if (stageInspectionAnswer.answer.answerImage)
																	stageInspectionAnswer.answer.imgUrl = BASE_URL
																			+ 'files?start=0&length=100&fileKey='
																			+ stageInspectionAnswer.answer.answerImage;
																if (stageInspectionAnswer.answer.resoved) {
																	stageInspectionAnswer.answer.result = "Resolved";
																} else if (stageInspectionAnswer.answer.result
																		.toLowerCase() === 'yes') {
																	stageInspectionAnswer.answer.result = "OK";
																} else if (stageInspectionAnswer.answer.result
																		.toLowerCase() === 'no') {
																	stageInspectionAnswer.answer.result = "Defect";
																} else if (stageInspectionAnswer.answer.result
																		.toLowerCase() === 'na') {
																	stageInspectionAnswer.answer.result = "NA";
																}
															})
										});
						$scope.tabs[index].content = inspectionAnswer;
					}

					myTaskDetail.resolveDefect = function(id, tabId, tabIndex) {
						$scope.answerId = id;

						myTaskDetail.defectClicked = true;
						myTaskDetail.defectClickedTabId = tabId;
						myTaskDetail.defectClickedTabIndex = tabIndex;

						$scope.fromMytaskdeaitl = true;
						$rootScope.errors = [];
						ngDialog
								.open({
									templateUrl : 'src/solidus/inspection/tmpl/resolve-defect.html',
									controller : 'ResolveDefectCtrl',
									controllerAs : 'resolveDefect',
									scope : $scope
								});
					}

					myTaskDetail.viewObservationsList = function(observations) {
						$scope.observations = observations;
						$rootScope.errors = [];
						ngDialog
								.open({
									templateUrl : 'src/solidus/spot-buy/tmpl/observation-list.html',
									controller : 'ObservationListCtrl',
									controllerAs : 'observationList',
									scope : $scope
								});
					}

					myTaskDetail.downloadFile = function(fileKey) {
						UtilsService.downloadFile(fileKey);
					}

					$scope
							.$on(
									'ngDialog.closed',
									function(e, $dialog) {
										if (myTaskDetail.defectClicked) {
											myTaskDetail.defectClicked = false;
											if (myTaskDetail.defectClickedTabId) {
												CallRestApi
														.getRest(
																stageInspectionURL
																		+ $scope.tabs[myTaskDetail.defectClickedTabIndex].id,
																function(
																		response) {
																	var inspectionAnswer = response.data;
																	patchTabData(
																			inspectionAnswer,
																			myTaskDetail.defectClickedTabIndex);
																	myTaskDetail.defectFound = inspectionAnswer.foundDefect;
																},
																'myTaskDetail');
											} else {
												CallRestApi
														.getRest(
																'inspections/'
																		+ $routeParams.inspectionId
																		+ '?get=report',
																function(
																		response) {
																	var inspectionAnswer = response.data.inspectionAnswer;
																	patchTabData(
																			inspectionAnswer,
																			myTaskDetail.defectClickedTabIndex);
																	myTaskDetail.defectFound = response.data.foundDefect;
																},
																'myTaskDetail');
											}
										}
									});

					function padDigits(number, digits) {
						return Array(
								Math.max(digits - String(number).length + 1, 0))
								.join(0)
								+ number;
					}

					function timeFormat(date, format) {
						// Calculate time parts and replace instances in format
						// string accordingly
						format = format.replace("HH",
								(date.getHours() < 10 ? '0' : '')
										+ date.getHours());
						format = format.replace("MM",
								(date.getMinutes() < 10 ? '0' : '')
										+ date.getMinutes());
						format = format.replace("SS",
								(date.getSeconds() < 10 ? '0' : '')
										+ date.getSeconds());
						return format;
					}

				});
