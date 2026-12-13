angular
		.module('Solidus.IQC')
		.controller(
				'CompletedIQCListCtrl',
				function($rootScope, DatatableService, DTColumnBuilder,
						DTOptionsBuilder, $compile, $scope, ngDialog, $filter,
						$location, UtilsService, ENVIRONMENT_TYPE) {

					var completedIQCList = this;
					completedIQCList.statuses = [ {
						value : '',
						label : 'Status'
					}, {
						value : 'SUBMITTED',
						label : 'Pending'
					}, {
						value : 'APPROVED',
						label : 'Approved'
					}, {
						value : 'REJECTED',
						label : 'Rejected'
					} ];
					completedIQCList.date = null;
					completedIQCList.maxDate = new Date();
					completedIQCList.isItem = false;
					completedIQCList.isMaterialIQC = false;

					completedIQCList.type = 'IQC';
					if ($location.path().toLowerCase().includes('pdi'))
						completedIQCList.type = 'PDI';

					if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv
							|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries
							|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo
							|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
						completedIQCList.isItem = true;
					else if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan)
						completedIQCList.isMaterialIQC = true;

					completedIQCList.dtColumns = [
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
											completedIQCList.isItem ? 'Preferred Manufacturing Part Number'
													: 'Manufacturing Part Number')
									.renderWith(objectNumberHtml),
							DTColumnBuilder.newColumn("inspectionType")
									.withTitle('Inspection Type').renderWith(
											stringHtml),
							DTColumnBuilder.newColumn("lotType").withTitle(
									'Lot Type').renderWith(stringHtml),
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
							DTColumnBuilder.newColumn("sap.modRule").withTitle(
									'Dyn Mod rule').renderWith(stringHtml),
							DTColumnBuilder.newColumn("sap.lotStatus")
									.withTitle('Lot Status').renderWith(
											stringHtml),
							DTColumnBuilder
									.newColumn("sapReference")
									.withTitle(
											completedIQCList.isMaterialIQC ? 'DQI Number'
													: 'QDisc Number')
									.renderWith(stringHtml),
							DTColumnBuilder.newColumn("name").withTitle(
									'Material Name').renderWith(stringHtml),
							DTColumnBuilder
									.newColumn("spotBuySubCategory.name")
									.withTitle(
											UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand ? 'SAC Number'
													: completedIQCList.isItem ? 'Commodity Category'
															: UtilsService
																	.getEnvironmentType() === ENVIRONMENT_TYPE.philippines ? 'Category'
																	: 'Part')
									.renderWith(stringHtml),
							DTColumnBuilder.newColumn(
									"spotBuySubCategory.modelNumber")
									.withTitle('Part Number').renderWith(
											stringHtml),
							DTColumnBuilder.newColumn("modelNumber").withTitle(
									'Model Number').renderWith(stringHtml),
							DTColumnBuilder.newColumn("result").withTitle(
									'Result').renderWith(stringHtml),
							DTColumnBuilder.newColumn("firstName").withTitle(
									'Inspectors').renderWith(inspectorHtml),
							DTColumnBuilder
									.newColumn("lotCode")
									.withTitle(
											UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Date Code'
													: 'Lot Number'),
							// DTColumnBuilder.newColumn("sampleInspections").withTitle('Serial
							// Numbers').renderWith(sampleInspectionHtml),
							DTColumnBuilder.newColumn("receivedQuantity")
									.withTitle('Lot Quantity'),
							DTColumnBuilder.newColumn("status").withTitle(
									'Status').renderWith(statusHtml),
							DTColumnBuilder.newColumn("inspectedBy").withTitle(
									'Inspectors').renderWith(inspectedByHtml),
							DTColumnBuilder.newColumn("id").notSortable()
									.renderWith(actionsHtml) ]

					if (completedIQCList.isItem) {
						completedIQCList.dtColumns[2].visible = false;
						completedIQCList.dtColumns[3].visible = false;
						completedIQCList.dtColumns[7].visible = false;
						completedIQCList.dtColumns[9].visible = false;
						completedIQCList.dtColumns[10].visible = false;
						completedIQCList.dtColumns[17].visible = false;
						completedIQCList.dtColumns[18].visible = false;
						completedIQCList.dtColumns[20].visible = false;
						completedIQCList.dtColumns[22].visible = false;
						completedIQCList.dtColumns[24].visible = false;
						completedIQCList.dtColumns[25].visible = false;
						completedIQCList.dtColumns[28].visible = false;
						if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries
								|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo)
							completedIQCList.dtColumns[8].visible = false;
					} else {
						completedIQCList.dtColumns[4].visible = false;
						completedIQCList.dtColumns[5].visible = false;
						completedIQCList.dtColumns[6].visible = false;
					}
					if (completedIQCList.isMaterialIQC) {
						completedIQCList.dtColumns[2].visible = false;
						completedIQCList.dtColumns[3].visible = false;
						completedIQCList.dtColumns[7].visible = false;
						completedIQCList.dtColumns[8].visible = false;
						completedIQCList.dtColumns[9].visible = false;
						completedIQCList.dtColumns[10].visible = false;
						completedIQCList.dtColumns[27].visible = false;
						completedIQCList.dtColumns[28].visible = false;
						completedIQCList.dtColumns[25].visible = false;
						completedIQCList.dtColumns[20].visible = false;
						completedIQCList.dtColumns[21].visible = false;
						completedIQCList.dtColumns[22].visible = false;
						completedIQCList.dtColumns[24].visible = false;
					} else {
						completedIQCList.dtColumns[11].visible = false;
						completedIQCList.dtColumns[12].visible = false;
						completedIQCList.dtColumns[13].visible = false;
						completedIQCList.dtColumns[14].visible = false;
						completedIQCList.dtColumns[15].visible = false;
						completedIQCList.dtColumns[16].visible = false;
						completedIQCList.dtColumns[19].visible = false;
					}
					if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous) {
						completedIQCList.dtColumns[2].visible = false;
						completedIQCList.dtColumns[3].visible = false;
						completedIQCList.dtColumns[7].visible = false;
						completedIQCList.dtColumns[8].visible = false;
						completedIQCList.dtColumns[9].visible = false;
						completedIQCList.dtColumns[10].visible = false;
						completedIQCList.dtColumns[17].visible = false;
						completedIQCList.dtColumns[18].visible = false;
						completedIQCList.dtColumns[21].visible = false;
						completedIQCList.dtColumns[22].visible = false;
						completedIQCList.dtColumns[29].visible = false;
						/*
						 * if (completedIQCList.type === 'IQC'){
						 * //completedIQCList.dtColumns[27].visible = false;
						 *  }
						 */
						completedIQCList.dtColumns[28].visible = false;
					} else {
						completedIQCList.dtColumns[23].visible = false;
						completedIQCList.dtColumns[26].visible = false;
						// completedIQCList.dtColumns[27].visible = false;
						completedIQCList.dtColumns[27].visible = false;
					}

					if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor) {
						completedIQCList.dtColumns[2].visible = false;
						completedIQCList.dtColumns[3].visible = false;
						completedIQCList.dtColumns[4].visible = false;
						completedIQCList.dtColumns[5].visible = false;
						completedIQCList.dtColumns[6].visible = true;
						completedIQCList.dtColumns[7].visible = false;
						completedIQCList.dtColumns[8].visible = false;
						completedIQCList.dtColumns[9].visible = false;
						completedIQCList.dtColumns[10].visible = false;
						completedIQCList.dtColumns[11].visible = false;
						completedIQCList.dtColumns[12].visible = false;
						completedIQCList.dtColumns[13].visible = false;
						completedIQCList.dtColumns[14].visible = false;
						completedIQCList.dtColumns[15].visible = false;
						completedIQCList.dtColumns[16].visible = false;
						completedIQCList.dtColumns[17].visible = false;
						completedIQCList.dtColumns[18].visible = false;
						completedIQCList.dtColumns[19].visible = false;
						completedIQCList.dtColumns[20].visible = false;
						completedIQCList.dtColumns[23].visible = false;
						completedIQCList.dtColumns[24].visible = false;
						completedIQCList.dtColumns[25].visible = false;
						completedIQCList.dtColumns[26].visible = true;
						completedIQCList.dtColumns[27].visible = true;
						completedIQCList.dtColumns[28].visible = false;
					}

					if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.philippines) {
						completedIQCList.dtColumns[9].visible = false;
						completedIQCList.dtColumns[10].visible = false;
						completedIQCList.dtColumns[17].visible = false;
						completedIQCList.dtColumns[18].visible = false;
						completedIQCList.dtColumns[20].visible = false
						completedIQCList.dtColumns[22].visible = false;
						completedIQCList.dtColumns[24].visible = false;
						completedIQCList.dtColumns[25].visible = false;
					}

					var order = [ 0, 'desc' ];
					var url = UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous ? 'iqcs/completed'
							: 'iqcs';
					DatatableService.createOTable(this, url + '?type='
							+ completedIQCList.type,
							completedIQCList.dtColumns, DTOptionsBuilder,
							$rootScope, null, order);

					completedIQCList.dtInstanceCallback = function(dtInstance) {
						var datatableObj = dtInstance.DataTable;
						completedIQCList.tableInstance = datatableObj;
					};

					completedIQCList.statusSearchQuery = '';
					completedIQCList.searchTable = function(index, query) {
						$rootScope.errors = [];
						completedIQCList.tableInstance.columns(index).search(
								query).draw();
					};
					completedIQCList.datePickerOptions = {
						singleDatePicker : false,
						locale : {
							format : 'DD-MM-YYYY',
							cancelLabel : 'Clear'
						},
						eventHandlers : {
							'cancel.daterangepicker' : function(ev, picker) {
								completedIQCList.date = {
									startDate : null,
									endDate : null
								};
								completedIQCList.tableInstance.columns(1)
										.search('').columns(0).search('')
										.draw();
							},
							'apply.daterangepicker' : function(ev, picker) {
								if (completedIQCList.date.startDate
										&& completedIQCList.date.endDate) {
									$rootScope.errors = [];
									var fromDate = $filter('date')
											(
													new Date(
															completedIQCList.date.startDate),
													'dd-MM-yyyy');
									var tillDate = $filter('date')
											(
													new Date(
															completedIQCList.date.endDate),
													'dd-MM-yyyy');
									completedIQCList.tableInstance.columns(1)
											.search(fromDate).columns(0)
											.search(tillDate).draw();
								}
							}
						}
					};

					completedIQCList.dtOptions.withOption('fnRowCallback',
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
							return data;
						return '';
					}

					function inspectedByHtml(data, type, full, meta) {
						if (data)
							return data.firstName + " " + data.lastName;
						return '';
					}

					function sampleInspectionHtml(data, type, full, meta) {
						var sampleInspections = '';
						if (data) {
							for (var i = 0; i < data.length; i++) {
								if (i != 0)
									sampleInspections += ', ';
								sampleInspections += data[i].serialNumber;
							}
						}
						return sampleInspections;
					}
					function dateHtml(data, type, full, meta) {
						if (data)
							return $filter('date')(data, 'dd-MM-yyyy');
						return '';
					}

					function objectNameHtml(data, type, full, meta) {
						if (data)
							return data.name;
						return '';
					}

					function statusHtml(data, type, full, meta) {
						if (data === 'SUBMITTED')
							return '<span class="item-status incomplete">Pending<span>';
						else if (data === 'APPROVED')
							return '<span class="item-status completed">Approved<span>';
						else if (data === 'APPROVED_DEVIATION')
							return '<span class="item-status completed">Approved With Deviation<span>';
						else if (data === 'REJECTED')
							return '<span class="item-status pending">Rejected<span>';
						return '';
					}

					function objectNumberHtml(data, type, full, meta) {
						if (data)
							return data.number;
						return '';
					}

					function actionsHtml(data, type, full, meta) {
						var html = '';
						if (full.inspectionSkipped) {
							if (full.sapCodes.length > 0)
								html += '<a href="javascript:void(0)" ng-click="completedIQCList.viewSAPCodes('
										+ data + ')">View SAP Codes</a>';
						} else
							html += '<a href="javascript:void(0)" ng-click="completedIQCList.report('
									+ data + ')">Report</a>';
						return html;
					}

					completedIQCList.exportToExcel = function() {
						if (completedIQCList.type) {
							$rootScope.errors = [];
							UtilsService
									.downloadExcel(patchFilters('excel?download=completedIQC&type='
											+ completedIQCList.type));
						}
					}

					function patchFilters(url) {
						var filterCount = 0;
						if (completedIQCList.date) {
							if (completedIQCList.date.startDate
									&& completedIQCList.date.endDate) {
								var fromDate = $filter('date')
										(
												new Date(
														completedIQCList.date.startDate),
												'dd-MM-yyyy');
								var tillDate = $filter('date')
										(
												new Date(
														completedIQCList.date.endDate),
												'dd-MM-yyyy');
								url += generateFilterString('createdOn',
										filterCount++, fromDate);
								url += generateFilterString('id',
										filterCount++, tillDate);
							}
						}
						if (completedIQCList.lotNumberSearchQuery)
							url += generateFilterString('sap.lotNumber',
									filterCount++,
									completedIQCList.lotNumberSearchQuery);
						if (completedIQCList.materialGroupSearchQuery)
							url += generateFilterString('sap.materialGroup',
									filterCount++,
									completedIQCList.materialGroupSearchQuery);
						if (completedIQCList.materialNumberSearchQuery)
							url += generateFilterString('sap.materialNumber',
									filterCount++,
									completedIQCList.materialNumberSearchQuery);
						if (completedIQCList.modRuleSearchQuery)
							url += generateFilterString('sap.modRule',
									filterCount++,
									completedIQCList.modRuleSearchQuery);
						if (completedIQCList.lotStatusSearchQuery)
							url += generateFilterString('sap.lotStatus',
									filterCount++,
									completedIQCList.lotStatusSearchQuery);
						return url;
					}
					function generateFilterString(field, index, value) {
						var generatedString = '';
						generatedString += '&columns[' + index + '][data]='
								+ field;
						generatedString += '&columns[' + index
								+ '][searchable]=true';
						generatedString += '&columns[' + index
								+ '][search][value]=' + value;
						return generatedString;
					}

					completedIQCList.report = function(id) {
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

					completedIQCList.viewSAPCodes = function(id) {
						$rootScope.errors = [];
						$scope.spotBuyId = id;
						ngDialog
								.open({
									templateUrl : 'src/solidus/iqc/tmpl/sap-code-list.html',
									controller : 'SAPCodeListCtrl',
									controllerAs : 'sapCodeList',
									scope : $scope,
									width : '70%'
								});
					}

					$scope.$on('ngDialog.closed', function(e, $dialog) {
						completedIQCList.tableInstance.draw();
					});

				});
