angular
		.module('Solidus.IQC')
		.controller(
				'IQCReportCtrl',
				function($rootScope, $scope, CallRestApi, ngDialog, BASE_URL,
						Lightbox, UtilsService, USER_ROLE, $filter,
						ENVIRONMENT_TYPE) {

					var iqcReport = this;

					iqcReport.report = {}
					iqcReport.spotBuyId = $scope.spotBuyId;
					iqcReport.isVisibleEdit = false;
					iqcReport.isVisibleNotes = false;
					iqcReport.isVisibleApprove = true;
					iqcReport.isVisibleApproveDeviation = false;
					iqcReport.isVisibleReject = true;
					iqcReport.isVisibleExport = false;
					iqcReport.dimensionalAnswers = [];

					loadSpotBuy = function() {
						if (iqcReport.spotBuyId) {

							CallRestApi
									.getRest(
											'iqcs/' + iqcReport.spotBuyId,
											function(response) {

												iqcReport.report = response.data;

												var inspector = iqcReport.report.inspectedBy;
												var inspectorName = '';
												inspectorName = inspector.firstName;
												if (inspector.middleName)
													inspectorName += ' '
															+ inspector.middleName;
												inspectorName += ' '
														+ inspector.lastName;
												iqcReport.report.inspectorName = inspectorName;

												iqcReport.report.number = padDigits(
														response.data.id, 7);

												if (iqcReport.report.spotBuyNotes.length > 0)
													iqcReport.isVisibleNotes = true;

												if (iqcReport.report.status === 'REJECTED') {
													if (UtilsService
															.getCurrentUserRole() === USER_ROLE.inspector) {
														iqcReport.isVisibleEdit = true;
													}
													if (UtilsService
															.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) {
														iqcReport.isVisibleExport = true;
													}
												} else if (iqcReport.report.status === 'APPROVED'
														|| iqcReport.report.status === 'APPROVED_DEVIATION'
														|| (UtilsService
																.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan && iqcReport.report.status === 'SUBMITTED')
														|| (UtilsService
																.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous && iqcReport.report.status === 'SUBMITTED')
														|| (UtilsService
																.getEnvironmentType() === ENVIRONMENT_TYPE.vendor && iqcReport.report.status === 'SUBMITTED')) {
													iqcReport.isVisibleExport = true;
												}
												setUpSummary(iqcReport.report.visualSummary);
												setUpSummary(iqcReport.report.dimensionalSummary);
												setUpSummary(iqcReport.report.functionalSummary);
												if (iqcReport.report.prbRequired)
													iqcReport.report.prbRequiredText = iqcReport.report.prbRequired ? 'Yes'
															: 'No';

												if ($rootScope.spotBuyAction
														&& !(iqcReport.report.status === 'APPROVED' || iqcReport.report.status === 'REJECTED')) {
													if ($rootScope.spotBuyAction === 'apr')
														iqcReport
																.approveSpotBuy();
													else if ($rootScope.spotBuyAction === 'rej')
														iqcReport
																.rejectSpotBuy();
												}

												if (iqcReport.report.spotBuyRequest) {
													if (iqcReport.report.spotBuyRequest.manufacture) {
														if (iqcReport.report.spotBuyRequest.manufacture.vendorCode)
															iqcReport.report.spotBuyRequest.manufacture.name += ' - '
																	+ iqcReport.report.spotBuyRequest.manufacture.vendorCode;
													}
												}

												if (UtilsService
														.containsUserRole(USER_ROLE.supervisor)
														|| UtilsService
																.containsUserRole(USER_ROLE.supplierSupervisor)) {
													if ((iqcReport.report.status === 'APPROVED' || iqcReport.report.status === 'REJECTED')) {
														iqcReport.isVisibleApprove = false;
														iqcReport.isVisibleReject = false;
													}
												} else {
													iqcReport.isVisibleApprove = false;
													iqcReport.isVisibleReject = false;
												}

												angular
														.forEach(
																iqcReport.report.fieldSubmissions,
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

												iqcReport.tabs = [];
												if (iqcReport.report.categoryInspections.length > 0) {
													angular
															.forEach(
																	iqcReport.report.categoryInspections,
																	function(
																			categoryInspection,
																			index) {
																		iqcReport.tabs
																				.push({
																					title : categoryInspection.category.name,
																					id : index + 1
																				});
																		loadSpotBuyAnswers(index);
																	});
												} else if (iqcReport.report.sampleInspections.length > 0) {
													angular
															.forEach(
																	iqcReport.report.sampleInspections,
																	function(
																			sampleInspection,
																			index) {
																		iqcReport.tabs
																				.push({
																					title : sampleInspection.serialNumber,
																					id : index + 1,
																					sampleInspectionId : sampleInspection.id
																				});
																		loadSpotBuyAnswers(index);
																	});
												} else {
													iqcReport.tabs
															.push({
																title : 'Checkpoints Details',
																id : 1
															});
													loadSpotBuyAnswers(0);
												}
											}, 'iqcReport');
							if (UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorTitan
									&& UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorLuminous
									&& UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendor
									&& (UtilsService
											.containsUserRole(USER_ROLE.supervisor) || UtilsService
											.containsUserRole(USER_ROLE.supplierSupervisor))
									&& !$scope.spotBuyFormMode) {
								if ($scope.spotBuyReportMode === 'Level1') {
									iqcReport.isVisibleApproveDeviation = true;
									iqcReport.approvalUrl = 'iqcs?operation=approveLevel1';
									iqcReport.approveDeviationUrl = 'iqcs?operation=approveDeviationLevel1';
									iqcReport.rejectionUrl = 'iqcs?operation=rejectLevel1';
								}
							}

						}
					}
					loadSpotBuy();
					setUpSummary = function(summary) {
						if (summary) {
							summary.total = summary.accepted + summary.rejected;
							if (summary.total > 0)
								summary.rate = summary.rejected * 100
										/ summary.total;
							summary.aqlSamplingSizeName = summary.aqlSamplingSize === 'NORMAL' ? 'Normal Inspection 0.40 AQL, C=0'
									: summary.aqlSamplingSize === 'TIGHTEN15' ? 'Tighten Inspection 0.15 AQL, C=0'
											: summary.aqlSamplingSize === 'TIGHTEN25' ? 'Tighten Inspection 0.25 AQL, C=0'
													: summary.aqlSamplingSize === 'ENTIRE' ? '100 % Inspection'
															: summary.aqlSamplingSize === 'S1' ? 'S1, 2.5 AQL, C=0'
																	: summary.aqlSamplingSize === 'NA' ? 'NA'
																			: '';
						}
					}

					loadSpotBuyAnswers = function(index) {
						if (iqcReport.spotBuyId) {

							var time = 0;

							var url = 'spotbuyanswers?getBySpotBuy&start=0&length=100&spotBuyId='
									+ iqcReport.spotBuyId;
							if (iqcReport.report.sampleInspections.length > 0)
								url += '&sampleInspectionId='
										+ iqcReport.report.sampleInspections[index].id;
							if (iqcReport.report.categoryInspections.length > 0)
								url += '&categoryInspectionId='
										+ iqcReport.report.categoryInspections[index].id;
							CallRestApi
									.getRest(
											url,
											function(response) {

												var observationsLength = 0;
												iqcReport.dimensionalAnswers = [];

												angular
														.forEach(
																response.data,
																function(
																		answer,
																		index) {

																	if (!answer.question.choice)
																		iqcReport.dimensionalAnswers
																				.push(answer);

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
												iqcReport.tabs[index].content = response.data;
												iqcReport.tabs[index].observationsLength = observationsLength;

												var date = new Date(time);
												date
														.setMilliseconds(date
																.getMilliseconds() - 19800000);
												iqcReport.report.formatedTime = timeFormat(
														date, "HH:MM:SS");
											}, 'iqcReport');

						}
					}

					// $scope.model = { name: 'Tabs' };

					iqcReport.openLightboxModal = function(url) {
						if (url != '') {
							$scope.images = [ {
								'url' : url,
							} ]
							Lightbox.openModal($scope.images, 0);
						}
					};

					iqcReport.downloadFile = function(fileKey) {
						UtilsService.downloadFile(fileKey);
					}

					iqcReport.viewDefectDetail = function(id) {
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
					iqcReport.viewResolveDetail = function(id) {
						$scope.spotbuyAnswerId = id;
						$rootScope.errors = [];
						ngDialog
								.open({
									templateUrl : 'src/solidus/iqc/tmpl/defect-detail.html',
									controller : 'defectDetailPDICtrl',
									controllerAs : 'defectDetailPDI',
									scope : $scope
								});
					}
					iqcReport.approveSpotBuy = function() {
						$scope.spotBuyApprovalUrl = iqcReport.approvalUrl;
						$rootScope.errors = [];
						ngDialog
								.open({
									templateUrl : 'src/solidus/iqc/tmpl/approve-form.html',
									controller : 'IQCApproveFormCtrl',
									controllerAs : 'iqcApproveForm',
									scope : $scope
								});
					}
					iqcReport.approveDeviationSpotBuy = function() {
						$scope.spotBuyApproveDeviationUrl = iqcReport.approveDeviationUrl;
						$rootScope.errors = [];
						ngDialog
								.open({
									templateUrl : 'src/solidus/iqc/tmpl/approve-deviation-form.html',
									controller : 'IQCApproveDeviationFormCtrl',
									controllerAs : 'iqcApproveDeviationForm',
									scope : $scope
								});
					}
					iqcReport.rejectSpotBuy = function() {
						$scope.spotBuyRejectionUrl = iqcReport.rejectionUrl;
						$rootScope.errors = [];
						ngDialog
								.open({
									templateUrl : 'src/solidus/iqc/tmpl/reject-form.html',
									controller : 'IQCRejectFormCtrl',
									controllerAs : 'iqcRejectForm',
									scope : $scope
								});
					}
					iqcReport.viewNotessList = function() {
						if (iqcReport.report.spotBuyNotes.length > 0) {
							$scope.spotBuyNotes = iqcReport.report.spotBuyNotes;
							$rootScope.errors = [];
							ngDialog
									.open({
										templateUrl : 'src/solidus/spot-buy/tmpl/notes-list.html',
										controller : 'SpotBuyNoteListCtrl',
										controllerAs : 'spotBuyNoteList',
										scope : $scope
									});
						}
					}

					iqcReport.editDetail = function() {
						if (iqcReport.spotBuyId) {
							$scope.spotBuyId = iqcReport.spotBuyId;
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

					iqcReport.editAnswer = function(id, index) {
						if (id) {
							$scope.spotBuyAnswerId = id;
							$scope.editMode = 'answer';
							$rootScope.errors = [];
							$scope.index = index;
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

					iqcReport.reSubmit = function() {
						$rootScope.errors = [];
						$scope.submitMode = 'resubmit';
						$scope.redirectUrl = null;
						ngDialog
								.open({
									templateUrl : 'src/solidus/iqc/tmpl/summary-form.html',
									controller : 'SummaryFormCtrl',
									controllerAs : 'summaryForm',
									scope : $scope
								});
					}

					iqcReport.viewPdiReport = function() {
						if (iqcReport.report.pdi) {
							$scope.spotBuyId = iqcReport.report.pdi.id;
							$scope.spotBuyReportMode = 'Final';
							$rootScope.errors = [];
							ngDialog
									.open({
										templateUrl : 'src/solidus/iqc/tmpl/report.html',
										controller : 'IQCReportCtrl',
										controllerAs : 'iqcReport',
										scope : $scope,
										width : '100%'
									});
						}
					}

					iqcReport.viewChecklistSpcReport = function() {
						$rootScope.errors = [];
						$scope.dimensionalAnswers = iqcReport.dimensionalAnswers;
						ngDialog
								.open({
									templateUrl : 'src/solidus/iqc/tmpl/checklist-spc.html',
									controller : 'ChecklistSpcCtrl',
									controllerAs : 'checklistSpc',
									scope : $scope,
									width : '90%'
								});
					}

					iqcReport.viewSAPCodes = function() {
						$rootScope.errors = [];
						$scope.spotBuyId = iqcReport.spotBuyId;
						ngDialog
								.open({
									templateUrl : 'src/solidus/iqc/tmpl/sap-code-list.html',
									controller : 'SAPCodeListCtrl',
									controllerAs : 'sapCodeList',
									scope : $scope,
									width : '70%'
								});
					}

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

					iqcReport.downloadReport = function() {
						$rootScope.errors = [];
						if (iqcReport.report.id) {
							if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor) {
								UtilsService
										.downloadExcel('excel?download=spotBuyReport&type=SPOT_BUY&spotBuyId='
												+ iqcReport.report.id);
							} else {
								UtilsService
										.downloadExcel('excel?download=spotBuyReport&type=IQC&spotBuyId='
												+ iqcReport.report.id);
							}
						}
					}

					iqcReport.downloadPdfReport = function() {
						$rootScope.errors = [];
						if (iqcReport.report.id) {
							if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan)
								UtilsService.downloadPdf('pdf/sapiqc/'
										+ iqcReport.report.id + '?');
							else
								UtilsService
										.downloadPdf('pdf?download=spotBuyReport&type=IQC&spotBuyId='
												+ iqcReport.report.id);
						}
					}

					iqcReport.downloadSampleInspectionPdf = function(
							sampleInspectionId) {
						$rootScope.errors = [];
						if (iqcReport.report.id && sampleInspectionId)
							UtilsService
									.downloadPdf('pdf?download=sampleInspectionReport&spotBuyId='
											+ iqcReport.report.id
											+ '&sampleInspectionId='
											+ sampleInspectionId);
					}

				});
