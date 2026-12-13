angular
		.module('Solidus.IQC')
		.controller(
				'IncompleteIQCListCtrl',
				function($rootScope, DatatableService, DTColumnBuilder,
						DTOptionsBuilder, CallRestApi, $compile, $scope,
						ngDialog, $filter, $location, UtilsService,
						ENVIRONMENT_TYPE) {

					var incompleteIQCList = this;
					incompleteIQCList.maxDate = new Date();
					incompleteIQCList.isItem = false;
					incompleteIQCList.isMaterialIQC = false;

					incompleteIQCList.type = 'IQC';
					if ($location.path().toLowerCase().includes('pdi'))
						incompleteIQCList.type = 'PDI';

					if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv
							|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries
							|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo
							|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
						incompleteIQCList.isItem = true;
					else if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan)
						incompleteIQCList.isMaterialIQC = true;

					incompleteIQCList.dtColumns = [
							DTColumnBuilder.newColumn("id").withTitle('S. No.'),
							DTColumnBuilder.newColumn("createdOn").withTitle(
									'Date').renderWith(dateHtml),
							DTColumnBuilder.newColumn("spotBuyRequest.part")
									.withTitle('Part Number').renderWith(
											objectNumberHtml),
							DTColumnBuilder.newColumn(
									"spotBuyRequest.part.description")
									.withTitle('Part Description').renderWith(
											stringHtml),
							DTColumnBuilder.newColumn("spotBuyRequest.item")
									.withTitle('Item Number').renderWith(
											objectNumberHtml),
							DTColumnBuilder.newColumn(
									"spotBuyRequest.item.description")
									.withTitle('Item Description').renderWith(
											stringHtml),
							DTColumnBuilder.newColumn(
									"spotBuyRequest.distributor").withTitle(
									'Supplier Name').renderWith(objectNameHtml),
							DTColumnBuilder.newColumn(
									"spotBuyRequest.manufacture").withTitle(
									'Vendor').renderWith(objectNameHtml),
							DTColumnBuilder
									.newColumn(
											"spotBuyRequest.manufacturingPart")
									.withTitle(
											incompleteIQCList.isItem ? 'Preferred Manufacturer Part Number'
													: 'Manufacturing Part Number')
									.renderWith(objectNumberHtml),
							DTColumnBuilder.newColumn("sap.date").withTitle(
									'SAP Date').renderWith(dateHtml),
							DTColumnBuilder.newColumn("sap.lotNumber")
									.withTitle('Inspection Lot').renderWith(
											stringHtml),
							DTColumnBuilder.newColumn("sap.materialGroup")
									.withTitle('Material Group').renderWith(
											stringHtml),
							DTColumnBuilder.newColumn("sap.materialNumber")
									.withTitle('Material Number').renderWith(
											stringHtml),
							DTColumnBuilder
									.newColumn("sap.materialDescription")
									.withTitle('Material Description')
									.renderWith(stringHtml),
							DTColumnBuilder.newColumn("sap.vendorCode")
									.withTitle('Vendor').renderWith(stringHtml),
							DTColumnBuilder.newColumn("sapReference")
									.withTitle('QDisc Number'),
							DTColumnBuilder
									.newColumn("spotBuySubCategory.name")
									.withTitle(
											UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Part'
													: (UtilsService
															.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv
															|| UtilsService
																	.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService
															.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo) ? 'Commodity Category'
															: UtilsService
																	.getEnvironmentType() === ENVIRONMENT_TYPE.philippines ? 'Category'
																	: UtilsService
																			.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand ? 'SAC Number'
																			: 'Material Name')
									.renderWith(stringHtml),
							DTColumnBuilder
									.newColumn("spotBuySubCategory.modelNumber")
									.withTitle(
											UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Part Number'
													: 'Model Number')
									.renderWith(stringHtml),
							DTColumnBuilder.newColumn("inspectedBy").withTitle(
									'Inspectors').renderWith(inspectorHtml),
							DTColumnBuilder
									.newColumn("lotCode")
									.withTitle(
											UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Date Code'
													: 'Lot Number'),
							DTColumnBuilder.newColumn("receivedQuantity")
									.withTitle('Lot Quantity'),
							DTColumnBuilder.newColumn("id").notSortable()
									.withTitle('Actions').renderWith(
											actionsHtml) ]

					if (incompleteIQCList.isItem) {
						incompleteIQCList.dtColumns[2].visible = false;
						incompleteIQCList.dtColumns[3].visible = false;
						incompleteIQCList.dtColumns[7].visible = false;
						if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries
								|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo)
							incompleteIQCList.dtColumns[8].visible = false;
					} else {
						incompleteIQCList.dtColumns[4].visible = false;
						incompleteIQCList.dtColumns[5].visible = false;
						incompleteIQCList.dtColumns[6].visible = false;
					}
					if (incompleteIQCList.isMaterialIQC) {
						incompleteIQCList.dtColumns[2].visible = false;
						incompleteIQCList.dtColumns[3].visible = false;
						incompleteIQCList.dtColumns[7].visible = false;
						incompleteIQCList.dtColumns[8].visible = false;
					} else {
						incompleteIQCList.dtColumns[9].visible = false;
						incompleteIQCList.dtColumns[10].visible = false;
						incompleteIQCList.dtColumns[11].visible = false;
						incompleteIQCList.dtColumns[12].visible = false;
						incompleteIQCList.dtColumns[13].visible = false;
						incompleteIQCList.dtColumns[14].visible = false;
						incompleteIQCList.dtColumns[15].visible = false;
					}
					if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous) {
						incompleteIQCList.dtColumns[2].visible = false;
						incompleteIQCList.dtColumns[3].visible = false;
						incompleteIQCList.dtColumns[7].visible = false;
						incompleteIQCList.dtColumns[8].visible = false;
					} else {
						incompleteIQCList.dtColumns[17].visible = false;
						incompleteIQCList.dtColumns[19].visible = false;
						incompleteIQCList.dtColumns[20].visible = false;
					}

					if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor) {
						incompleteIQCList.dtColumns[2].visible = false;
						incompleteIQCList.dtColumns[3].visible = false;
						incompleteIQCList.dtColumns[6].visible = true;
						incompleteIQCList.dtColumns[7].visible = false;
						incompleteIQCList.dtColumns[8].visible = false;
						incompleteIQCList.dtColumns[17].visible = true;
						incompleteIQCList.dtColumns[19].visible = true;
						incompleteIQCList.dtColumns[20].visible = true;
					}

					var order = [ 0, 'desc' ];
					DatatableService.createOTable(this, 'iqcs/incomplete?type='
							+ incompleteIQCList.type,
							incompleteIQCList.dtColumns, DTOptionsBuilder,
							$rootScope, null, order);

					incompleteIQCList.dtInstanceCallback = function(dtInstance) {
						var datatableObj = dtInstance.DataTable;
						incompleteIQCList.tableInstance = datatableObj;
					};

					incompleteIQCList.searchTable = function(index, query) {
						$rootScope.errors = [];
						incompleteIQCList.tableInstance.columns(index).search(
								query).draw();
					};
					incompleteIQCList.datePickerOptions = {
						singleDatePicker : false,
						locale : {
							format : 'DD-MM-YYYY',
							cancelLabel : 'Clear'
						},
						eventHandlers : {
							'cancel.daterangepicker' : function(ev, picker) {
								incompleteIQCList.date = {
									startDate : null,
									endDate : null
								};
								incompleteIQCList.tableInstance.columns(1)
										.search('').columns(0).search('')
										.draw();
							},
							'apply.daterangepicker' : function(ev, picker) {
								if (incompleteIQCList.date.startDate
										&& incompleteIQCList.date.endDate) {
									$rootScope.errors = [];
									var fromDate = $filter('date')
											(
													new Date(
															incompleteIQCList.date.startDate),
													'dd-MM-yyyy');
									var tillDate = $filter('date')
											(
													new Date(
															incompleteIQCList.date.endDate),
													'dd-MM-yyyy');
									incompleteIQCList.tableInstance.columns(1)
											.search(fromDate).columns(0)
											.search(tillDate).draw();
								}
							}
						}
					};

					incompleteIQCList.dtOptions.withOption('fnRowCallback',
							function(nRow) {
								$compile(nRow)($scope);
							});

					function stringHtml(data, type, full, meta) {
						if (data)
							return data;
						return '';
					}
					function inspectorHtml(data, type, full, meta) {
						if (data)
							var inspectorName = data.firstName + " "
									+ data.lastName;
						return inspectorName;
						return '';
					}
					function dateHtml(data, type, full, meta) {
						if (data)
							return $filter('date')(data, 'dd-MM-yyyy');
						return '';
					}

					function objectNumberHtml(data, type, full, meta) {
						if (data)
							return data.number;
						return '';
					}
					function objectNameHtml(data, type, full, meta) {
						if (data)
							return data.name;
						return '';
					}

					function actionsHtml(data, type, full, meta) {
						var html = '';
						if (incompleteIQCList.isMaterialIQC)
							html += '<a ng-click="incompleteIQCList.continueIQC('
									+ data
									+ ', \''
									+ full.status
									+ '\','
									+ full.inspectionSkipped
									+ ')">Continue</a>';
						else {
							var isIncomplete = false;
							if (full.sampleInspections.length > 0) {
								angular
										.forEach(
												full.sampleInspections,
												function(sampleInspection,
														index) {
													if (sampleInspection.status === 'ASSIGNED') {
														isIncomplete = true;
														html += '<a href="javascript:void(0)" ng-click="incompleteIQCList.continueSpotBuy('
																+ data
																+ ', \''
																+ sampleInspection.id
																+ '\')">Complete('
																+ sampleInspection.serialNumber
																+ ')</a> ';
													}
												});
								if (full.sampleInspections.length < full.sampleQuantity) {
									isIncomplete = true;
									html += '<a href="javascript:void(0)" ng-click="incompleteIQCList.continueSpotBuy('
											+ data
											+ ', null, null, \''
											+ full.type
											+ '\')">Add New Sample</a> ';
								}
							}
							if (!isIncomplete)
								html += '<a href="javascript:void(0)" ng-click="incompleteIQCList.continueSpotBuy('
										+ data
										+ ', null, \''
										+ full.status
										+ '\')">Complete Now</a>';
						}
						return html;
					}

					incompleteIQCList.continueIQC = function(id, status,
							inspectionSkipped) {
						if (id) {
							if (status === 'SAVED') {
								if (inspectionSkipped) {
									$rootScope.errors = [];
									$scope.spotBuyId = id;
									$scope.submitMode = 'submit';
									$scope.redirectUrl = '/saps';
									ngDialog
											.open({
												templateUrl : 'src/solidus/iqc/tmpl/summary-form.html',
												controller : 'SummaryFormCtrl',
												controllerAs : 'summaryForm',
												scope : $scope,
												width : '90%'
											});
								} else
									goToDetailPage(id);
							} else {
								$rootScope.errors = [];
								CallRestApi
										.getRest(
												'iqcs/' + id
														+ '?getFor=continueIQC',
												function(response) {
													if (response.data.status === 'SAVED')
														goToDetailPage(id);
													else if (response.data.categories) {
														if (response.data.categories.length > 0) {
															$scope.iqcId = id;
															$scope.categories = response.data.categories;
															$scope.referenceNumber = null;
															$rootScope.errors = [];
															ngDialog
																	.open({
																		templateUrl : 'src/solidus/iqc/tmpl/pre-iqc-choice.html',
																		controller : 'PreIQCChoiceFormCtrl',
																		controllerAs : 'preIQCChoiceForm',
																		scope : $scope,
																		width : '30%'
																	});
														} else {
															var url = '/iqcs/'
																	+ response.data.checklistId
																	+ '/'
																	+ id
																	+ '/'
																	+ null
																	+ '/'
																	+ response.data.categoryInspectionId;
															$location.path(url);
														}
													} else {
														var url = '/iqcs/'
																+ response.data.checklistId
																+ '/'
																+ id
																+ '/'
																+ null
																+ '/'
																+ response.data.categoryInspectionId;
														$location.path(url);
													}
												});
							}
						}
					}
					incompleteIQCList.continueSpotBuy = function(id,
							sampleInspectionId, status, type) {
						if (id) {
							if (!sampleInspectionId && !status) {
								var url = (type === 'IQC' ? '/preiqcs/'
										: '/prepdis/')
										+ id;
								$location.path(url);
							} else {
								if (status === 'SAVED')
									goToDetailPage(id);
								else {
									$rootScope.errors = [];
									var url = 'iqcs/' + id
											+ '?getFor=continueSpotBuy';
									if (sampleInspectionId)
										url += '&sampleInspectionId='
												+ sampleInspectionId;
									CallRestApi
											.getRest(
													url,
													function(response) {
														if (response.data.status === 'SAVED')
															goToDetailPage(id);
														else if (sampleInspectionId) {
															var url = '/iqcs/'
																	+ response.data.checklistId
																	+ '/'
																	+ id
																	+ '/'
																	+ sampleInspectionId;
															$location.path(url);
														} else {
															var url = '/iqcs/'
																	+ response.data.checklistId
																	+ '/' + id;
															$location.path(url);
														}
													});
								}
							}
						}
					}
					function goToDetailPage(id) {
						var url = "/iqcdetails/" + id;
						$location.path(url);
					}

					incompleteIQCList.report = function(id) {
						$scope.spotBuyId = id;
						$scope.spotBuyReportMode = 'Level1';
						$rootScope.errors = [];
						ngDialog.open({
							templateUrl : 'src/solidus/iqc/tmpl/report.html',
							controller : 'IQCReportCtrl',
							controllerAs : 'iqcReport',
							scope : $scope,
							width : '100%'
						});
					}

					$scope.$on('ngDialog.closed', function(e, $dialog) {
						incompleteIQCList.tableInstance.draw();
					});

				});
