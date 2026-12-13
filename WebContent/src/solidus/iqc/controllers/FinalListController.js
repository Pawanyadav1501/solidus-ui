angular
		.module('Solidus.IQC')
		.controller(
				'FinalIQCListCtrl',
				function($rootScope, DatatableService, DTColumnBuilder,
						DTOptionsBuilder, $compile, $scope, ngDialog, $filter,
						$location, UtilsService, ENVIRONMENT_TYPE) {

					var finalIQCList = this;
					finalIQCList.maxDate = new Date();
					finalIQCList.isItem = false;

					finalIQCList.type = 'IQC';
					if ($location.path().toLowerCase().includes('pdi'))
						finalIQCList.type = 'PDI';

					if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv
							|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries
							|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo
							|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
						finalIQCList.isItem = true;

					finalIQCList.dtColumns = [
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
							DTColumnBuilder
									.newColumn("spotBuyRequest.manufacture")
									.withTitle(
											finalIQCList.isItem ? 'Preferred Manufacturer'
													: 'Vendor').renderWith(
											objectNameHtml),
							DTColumnBuilder
									.newColumn(
											"spotBuyRequest.manufacturingPart")
									.withTitle(
											finalIQCList.isItem ? 'Preferred Manufacturer Part Number'
													: 'Manufacturing Part Number')
									.renderWith(objectNumberHtml),
							DTColumnBuilder
									.newColumn("spotBuySubCategory.name")
									.withTitle(
											UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand ? 'SAC Number'
													: 'Commodity Category')
									.renderWith(stringHtml),
							DTColumnBuilder.newColumn("inspectionType")
									.withTitle('Inspection Type'),
							DTColumnBuilder.newColumn("lotType").withTitle(
									'Lot Type'),
							DTColumnBuilder.newColumn("answerDefects")
									.withTitle('Defect Details'),
							DTColumnBuilder.newColumn("result").withTitle(
									'Result').renderWith(resultHtml),
							DTColumnBuilder.newColumn("id").notSortable()
									.renderWith(actionsHtml) ]

					if (finalIQCList.isItem) {
						finalIQCList.dtColumns[2].visible = false;
						finalIQCList.dtColumns[3].visible = false;
						finalIQCList.dtColumns[7].visible = false;
						finalIQCList.dtColumns[10].visible = false;
						finalIQCList.dtColumns[11].visible = false;
						if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries
								|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo)
							finalIQCList.dtColumns[8].visible = false;
					} else {
						finalIQCList.dtColumns[4].visible = false;
						finalIQCList.dtColumns[5].visible = false;
						finalIQCList.dtColumns[6].visible = false;
						finalIQCList.dtColumns[9].visible = false;
					}

					var order = [ 0, 'desc' ];
					DatatableService.createOTable(this, 'iqcs/final?type='
							+ finalIQCList.type, finalIQCList.dtColumns,
							DTOptionsBuilder, $rootScope, null, order);

					finalIQCList.dtInstanceCallback = function(dtInstance) {
						var datatableObj = dtInstance.DataTable;
						finalIQCList.tableInstance = datatableObj;
					};

					finalIQCList.searchTable = function(index, query) {
						$rootScope.errors = [];
						finalIQCList.tableInstance.columns(index).search(query)
								.draw();
					};
					finalIQCList.datePickerOptions = {
						singleDatePicker : false,
						locale : {
							format : 'DD-MM-YYYY',
							cancelLabel : 'Clear'
						},
						eventHandlers : {
							'cancel.daterangepicker' : function(ev, picker) {
								finalIQCList.date = {
									startDate : null,
									endDate : null
								};
								finalIQCList.tableInstance.columns(1)
										.search('').columns(0).search('')
										.draw();
							},
							'apply.daterangepicker' : function(ev, picker) {
								if (finalIQCList.date.startDate
										&& finalIQCList.date.endDate) {
									$rootScope.errors = [];
									var fromDate = $filter('date')
											(
													new Date(
															finalIQCList.date.startDate),
													'dd-MM-yyyy');
									var tillDate = $filter('date')
											(
													new Date(
															finalIQCList.date.endDate),
													'dd-MM-yyyy');
									finalIQCList.tableInstance.columns(1)
											.search(fromDate).columns(0)
											.search(tillDate).draw();
								}
							}
						}
					};

					finalIQCList.dtOptions.withOption('fnRowCallback',
							function(nRow) {
								$compile(nRow)($scope);
							});

					function stringHtml(data, type, full, meta) {
						if (data)
							return data;
						return '';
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

					function objectNumberHtml(data, type, full, meta) {
						if (data)
							return data.number;
						return '';
					}

					function actionsHtml(data, type, full, meta) {
						return '<a href="javascript:void(0)" ng-click="finalIQCList.report('
								+ data + ')">Report</a>';
					}
					function resultHtml(data, type, full, meta) {
						var result = '';
						if (data === 'PASSED')
							result = 'Pass';
						else if (data === 'DEFECTED')
							result = UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand ? 'Pass after resolve'
									: 'Fail';
						return result;
					}

					finalIQCList.report = function(id) {
						$scope.spotBuyId = id;
						$scope.spotBuyReportMode = 'Final';
						$rootScope.errors = [];
						ngDialog.open({
							templateUrl : 'src/solidus/iqc/tmpl/report.html',
							controller : 'IQCReportCtrl',
							controllerAs : 'iqcReport',
							scope : $scope,
							width : '100%'
						});
					}

					finalIQCList.exportToExcel = function() {
						$rootScope.errors = [];
						UtilsService
								.downloadExcel(patchFilters('excel?download=finalSpotBuys&type='
										+ finalIQCList.type));
					}
					function patchFilters(url) {
						var filterCount = 0;
						if (finalIQCList.date) {
							if (finalIQCList.date.startDate
									&& finalIQCList.date.endDate) {
								var fromDate = $filter('date')(
										new Date(finalIQCList.date.startDate),
										'dd-MM-yyyy');
								var tillDate = $filter('date')(
										new Date(finalIQCList.date.endDate),
										'dd-MM-yyyy');
								url += generateFilterString('createdOn',
										filterCount++, fromDate);
								url += generateFilterString('id',
										filterCount++, tillDate);
							}
						}
						if (finalIQCList.spotBuyNumberSearchQuery)
							url += generateFilterString(
									'spotBuyRequest.spotBuyNumber',
									filterCount++,
									finalIQCList.spotBuyNumberSearchQuery);
						if (finalIQCList.partNumberSearchQuery)
							url += generateFilterString('spotBuyRequest.part',
									filterCount++,
									finalIQCList.partNumberSearchQuery);
						if (finalIQCList.partDescriptionSearchQuery)
							url += generateFilterString(
									'spotBuyRequest.part.description',
									filterCount++,
									finalIQCList.partDescriptionSearchQuery);
						if (finalIQCList.itemNumberSearchQuery)
							url += generateFilterString('spotBuyRequest.item',
									filterCount++,
									finalIQCList.itemNumberSearchQuery);
						if (finalIQCList.itemDescriptionSearchQuery)
							url += generateFilterString(
									'spotBuyRequest.item.description',
									filterCount++,
									finalIQCList.itemDescriptionSearchQuery);
						if (finalIQCList.manufactureNameSearchQuery)
							url += generateFilterString(
									'spotBuyRequest.manufacture',
									filterCount++,
									finalIQCList.manufactureNameSearchQuery);
						if (finalIQCList.manufacturingPartSearchQuery)
							url += generateFilterString(
									'spotBuyRequest.manufacturingPart',
									filterCount++,
									finalIQCList.manufacturingPartSearchQuery);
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

				});
