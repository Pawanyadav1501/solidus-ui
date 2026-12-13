angular
		.module('Solidus.IQC')
		.controller(
				'IQCDetailCtrl',
				function($rootScope, $scope, CallRestApi, ngDialog, BASE_URL,
						$routeParams, $location, Lightbox, UtilsService,
						ENVIRONMENT_TYPE, $filter) {

					var iqcDetail = this;
					iqcDetail.review = {}
					iqcDetail.spotBuyId = $routeParams.spotBuyId;
					iqcDetail.isAddSample = false;

					loadSpotBuy = function() {

						if (iqcDetail.spotBuyId) {

							CallRestApi
									.getRest(
											'iqcs/' + iqcDetail.spotBuyId,
											function(response) {

												iqcDetail.review = response.data;

												var inspector = iqcDetail.review.inspectedBy;
												var inspectorName = '';
												inspectorName = inspector.firstName;
												if (inspector.middleName)
													inspectorName += ' '
															+ inspector.middleName;
												inspectorName += ' '
														+ inspector.lastName;
												iqcDetail.review.inspectorName = inspectorName;

												iqcDetail.review.number = padDigits(
														response.data.id, 7);

												if (iqcDetail.review.spotBuyRequest) {
													if (iqcDetail.review.spotBuyRequest.manufacture) {
														if (iqcDetail.review.spotBuyRequest.manufacture.vendorCode)
															iqcDetail.review.spotBuyRequest.manufacture.name += ' - '
																	+ iqcDetail.review.spotBuyRequest.manufacture.vendorCode;
													}
												}

												angular
														.forEach(
																iqcDetail.review.fieldSubmissions,
																function(
																		fieldSubmission,
																		index) {
																	var type = fieldSubmission.field.type;
																	var value = fieldSubmission.value;
																	if (type === 'TEXTAREA')
																		value = fieldSubmission.valueDescription;
																	else if (type === 'NUMERIC')
																		value = fieldSubmission.valueNumeric;
																	else if (type === 'YES_NO') {
																		if (fieldSubmission.valueBoolean)
																			value = 'Yes';
																		else if (fieldSubmission.valueBoolean === false)
																			value = 'No';
																	} else if (type === 'DATE') {
																		if (fieldSubmission.valueDate)
																			value = $filter(
																					'date')
																					(
																							new Date(
																									fieldSubmission.valueDate),
																							'dd-MM-yyyy');
																	}
																	fieldSubmission.value = value;
																});

												$scope.tabs = [];
												if (UtilsService
														.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) {
													$scope.tabs
															.push({
																title : 'Checkpoints Details',
																id : 1,
																index : 0
															});
													loadSpotBuyAnswers(0);
												} else if (iqcDetail.review.categoryInspections.length > 0) {
													angular
															.forEach(
																	iqcDetail.review.categoryInspections,
																	function(
																			categoryInspection,
																			index) {
																		$scope.tabs
																				.push({
																					title : categoryInspection.category.name,
																					id : index + 1,
																					index : index
																				});
																		loadSpotBuyAnswers(index);
																	});
												} else if (iqcDetail.review.sampleInspections.length > 0) {
													angular
															.forEach(
																	iqcDetail.review.sampleInspections,
																	function(
																			sampleInspection,
																			index) {
																		$scope.tabs
																				.push({
																					title : sampleInspection.serialNumber,
																					id : index + 1,
																					index : index
																				});
																		loadSpotBuyAnswers(index);
																	});
													if (iqcDetail.review.sampleInspections.length < iqcDetail.review.sampleQuantity)
														iqcDetail.isAddSample = true;
												} else {
													$scope.tabs
															.push({
																title : 'Checkpoints Details',
																id : 1,
																index : 0
															});
													loadSpotBuyAnswers(0);
												}
											}, 'iqcDetail');
						}
					}
					loadSpotBuy();

					loadSpotBuyAnswers = function(index) {
						if (iqcDetail.spotBuyId) {
							var time = 0;

							var url = 'spotbuyanswers?getBySpotBuy&start=0&length=100&spotBuyId='
									+ iqcDetail.spotBuyId;
							if (iqcDetail.review.sampleInspections.length > 0)
								url += '&sampleInspectionId='
										+ iqcDetail.review.sampleInspections[index].id;
							if (iqcDetail.review.categoryInspections.length > 0)
								url += '&categoryInspectionId='
										+ iqcDetail.review.categoryInspections[index].id;
							CallRestApi
									.getRest(
											url,
											function(response) {
												var observationsLength = 0;
												angular
														.forEach(
																response.data,
																function(
																		answer,
																		index) {
																	if (answer.question.path)
																		answer.question.imgUrl = BASE_URL
																				+ 'files?start=0&length=100&fileKey='
																				+ answer.question.path;
																	else if (answer.goldenImage)
																		answer.question.imgUrl = BASE_URL
																				+ 'files?start=0&length=100&fileKey='
																				+ answer.goldenImage;

																	time = time
																			+ answer.time;
																	if (answer.result
																			.toLowerCase() === 'yes'
																			&& answer.resolved)
																		answer.result = "Resolved";
																	else if (answer.result
																			.toLowerCase() === 'yes')
																		answer.result = "OK";
																	else if (answer.result
																			.toLowerCase() === 'no')
																		answer.result = "Defect";

																	angular
																			.forEach(
																					answer.observations,
																					function(
																							observation,
																							index) {
																						if (observation.path)
																							observation.imgUrl = BASE_URL
																									+ 'files?start=0&length=100&fileKey='
																									+ observation.path;
																					});

																	if (answer.observations.length > observationsLength)
																		observationsLength = answer.observations.length;
																});
												$scope.tabs[index].content = response.data;
												$scope.tabs[index].observationsLength = observationsLength;

												var date = new Date(time);
												date
														.setMilliseconds(date
																.getMilliseconds() - 19800000);
												iqcDetail.review.formatedTime = timeFormat(
														date, "HH:MM:SS");
											}, 'iqcDetail');
						}
					}

					$scope.model = {
						name : 'Tabs'
					};

					iqcDetail.viewDefectDetail = function(id) {
						if (id) {
							$scope.spotBuyAnswerId = id;
							$rootScope.errors = [];
							ngDialog
									.open({
										templateUrl : 'src/solidus/spot-buy/tmpl/defect-detail.html',
										controller : 'SpotBuyDefectDetailCtrl',
										controllerAs : 'spotBuyDefectDetail',
										scope : $scope
									});
						}
					}

					iqcDetail.editDetail = function() {
						if (iqcDetail.spotBuyId) {
							$scope.spotBuyId = iqcDetail.spotBuyId;
							$scope.editMode = 'detail';
							$rootScope.errors = [];
							ngDialog
									.open({
										templateUrl : 'src/solidus/iqc/tmpl/detail-form.html',
										controller : 'IQCDetailFormCtrl',
										controllerAs : 'iqcDetailForm',
										scope : $scope
									});
						}
					}

					iqcDetail.editAnswer = function(id, index) {
						if (id) {
							$scope.spotBuyAnswerId = id;// TODO spotbuytype
							$scope.editMode = 'answer';
							$scope.index = index;
							$rootScope.errors = [];
							ngDialog
									.open({
										templateUrl : 'src/solidus/spot-buy/tmpl/answer-form.html',
										controller : 'AnswerFormCtrl',
										controllerAs : 'answerForm',
										scope : $scope,
										width : '70%'
									});
						}
					}

					iqcDetail.submit = function() {
						if (iqcDetail.spotBuyId) {
							var redirectUrl = iqcDetail.review.type === 'IQC' ? '/preiqcs'
									: '/prepdis';
							if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv
									|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries
									|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo
									|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) {
								if (iqcDetail.review.foundDefect) {
									$rootScope.errors = [];
									$scope.spotBuyId = iqcDetail.spotBuyId;
									$scope.data = iqcDetail.review.spotBuyRequest.distributor;
									$scope.redirectUrl = redirectUrl;
									ngDialog
											.open({
												templateUrl : 'src/solidus/iqc/tmpl/fault-intimation-form.html',
												controller : 'FaultIntimationFormCtrl',
												controllerAs : 'faultIntimationForm',
												scope : $scope
											});
								} else {
									var formData = {
										id : iqcDetail.spotBuyId
									};
									if (iqcDetail.review.type === 'PDI') {
										if (iqcDetail.review.invoiceNumber != null) {
											CallRestApi
													.putRest(
															'iqcs?operation=submit',
															formData,
															function(response) {
																iqcDetail
																		.close();
																$location
																		.path(redirectUrl);
															}, null,
															'iqcDetail');
										} else {
											iqcDetail.invoiceNumber();
										}
									} else {
										if (iqcDetail.review.garNumber != null) {
											CallRestApi
													.putRest(
															'iqcs?operation=submit',
															formData,
															function(response) {
																iqcDetail
																		.close();
																$location
																		.path(redirectUrl);
															}, null,
															'iqcDetail');
										} else {
											iqcDetail.garNumber();
										}
									}
								}
							} else if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous
									|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor
									|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) {
								var formData = {
									id : iqcDetail.spotBuyId
								};
								CallRestApi.putRest('iqcs?operation=submit',
										formData, function(response) {
											$location.path(redirectUrl);
										}, null, 'iqcDetail');
							} else {
								$rootScope.errors = [];
								$scope.spotBuyId = iqcDetail.spotBuyId;
								$scope.submitMode = 'submit';
								$scope.redirectUrl = UtilsService
										.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? '/saps'
										: redirectUrl;
								ngDialog
										.open({
											templateUrl : 'src/solidus/iqc/tmpl/summary-form.html',
											controller : 'SummaryFormCtrl',
											controllerAs : 'summaryForm',
											scope : $scope,
											width : UtilsService
													.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? '90%'
													: '40%',
											closeByDocument : false
										});
							}
							bootbox.alert('Data saved successfully.');
						}
					}

					iqcDetail.addSample = function() {
						var url = (iqcDetail.review.type === 'IQC' ? '/preiqcs/'
								: '/prepdis/')
								+ iqcDetail.spotBuyId;
						$location.path(url);

					}

					iqcDetail.invoiceNumber = function() {
						bootbox.alert({
							message : "Invoice number is required."
						});
					}

					iqcDetail.garNumber = function() {
						bootbox.alert({
							message : "Gar number is required."
						});
					}

					iqcDetail.clear = function(url) {
						var url = "/preiqcs/";
						$location.path(url);
					}

					iqcDetail.close = function(url) {
						bootbox
								.alert({
									message : "Inspection Report Successfully Submitted."
								});
						iqcDetail.autoClose();
						var url = "/preiqcs/";
						$location.path(url);
					}

					iqcDetail.autoClose = function() {
						window.setTimeout(function() {
							bootbox.hideAll();
						}, 3000);
					}

					iqcDetail.downloadFile = function(fileKey) {
						UtilsService.downloadFile(fileKey);
					}

					iqcDetail.openLightboxModal = function(url) {
						if (url != '') {
							$scope.images = [ {
								'url' : url,
							} ]
							Lightbox.openModal($scope.images, 0);
						}
					};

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

					$scope.$on('ngDialog.closed', function(e, $dialog) {
						if ($scope.editMode === 'detail')
							loadSpotBuy();
						else if ($scope.editMode === 'answer')
							loadSpotBuyAnswers($scope.index);
					});

				});
