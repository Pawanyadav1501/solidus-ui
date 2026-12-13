angular
		.module('Solidus.Dashboard')
		.controller(
				'LmnsDashboardCtrl',
				function($rootScope, $scope, $filter, CallRestApi, $interval) {

					var lmnsDashboard = this;

					lmnsDashboard.maxDate = new Date();
					lmnsDashboard.date = null;
					lmnsDashboard.activeTab = 0;
					lmnsDashboard.auditReports = {
						auditCounts : {
							data : [],
							options : {}
						},
						auditStatusCounts : {
							data : [],
							options : {}
						},
						ncCounts : {
							data : [],
							options : {}
						},
						ncStatusCounts : {
							data : [],
							options : {}
						},
						sectorCounts : {
							data : [],
							options : {}
						}
					};
					lmnsDashboard.pdiReports = {
						modelCounts : {
							data : [],
							options : {}
						},
						pdiCounts : {
							data : [],
							options : {}
						},
						pdiStatusCounts : {
							data : [],
							options : {}
						},
						defectCounts : {
							data : [],
							options : {}
						},
						defectStatusCounts : {
							data : [],
							options : {}
						},
						lotCounts : {
							data : [],
							options : {}
						},
						sampleCounts : {
							data : [],
							options : {}
						}
					};
					lmnsDashboard.colors = {
						danger : window.chartColors.danger,
						success : window.chartColors.success,
						warning : window.chartColors.yellow
					};
					lmnsDashboard.processAuditAreas = [];
					lmnsDashboard.selectedProcessAudits = [];
					lmnsDashboard.processAuditAreasSearchLabels = {
						selectAll : "Select All",
						selectNone : "Select None",
						reset : "Reset",
						search : "Search Audit Area...",
						nothingSelected : "Select Audit Area"
					}
					lmnsDashboard.spotBuySubCategories = [];
					lmnsDashboard.selectedCategories = [];
					lmnsDashboard.spotBuySubCategoriesSearchLabels = {
						selectAll : "Select All",
						selectNone : "Select None",
						reset : "Reset",
						search : "Search Model Number...",
						nothingSelected : "Select Model Number"
					}

					lmnsDashboard.datePickerOptions = {
						singleDatePicker : false,
						locale : {
							format : 'DD-MM-YYYY'
						},
						'show.daterangepicker' : function(ev, picker) {
						}
					};

					CallRestApi
							.getRest(
									'auditareas?getBy=auditType&auditType=PROCESS_AUDIT&start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
									function(response) {
										lmnsDashboard.processAuditAreas = response.data.data;
									}, 'lmnsDashboard');

					CallRestApi
							.getRest(
									'spotbuysubcategories?type=PDI&start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
									function(response) {
										lmnsDashboard.spotBuySubCategories = response.data.data;
										angular
												.forEach(
														lmnsDashboard.spotBuySubCategories,
														function(value, index) {
															if (value.modelNumber) {
																value.name += ' - '
																		+ value.modelNumber;
															}
														});
									}, 'lmnsDashboard');

					loadDashboardData = function() {
						$rootScope.errors = [];
						lmnsDashboard.loadDashboardCharts = false;

						var ids = [];
						angular.forEach(lmnsDashboard.selectedProcessAudits,
								function(value, index) {
									ids.push(value.id);
								});
						var url = 'dashboard/lmns/audit?start=0&length=1&auditAreaIds='
								+ ids;
						url = patchFromDateAndTillDateInURL(url);
						CallRestApi
								.getRest(
										url,
										function(response) {
											lmnsDashboard.loadDashboardCharts = true;
											var auditReports = response.data;

											patchReportValues(
													lmnsDashboard.auditReports.auditCounts,
													auditReports.auditCounts,
													'Process Audits Conducted');

											patchStatusReportValues(
													lmnsDashboard.auditReports.auditStatusCounts,
													auditReports.auditCounts,
													getParallelBarChartOptions('Process Audits Status'),
													'Completed', 'Inprogress');

											patchReportValues(
													lmnsDashboard.auditReports.ncCounts,
													auditReports.ncCounts,
													'NCs Observed');

											patchStatusReportValues(
													lmnsDashboard.auditReports.ncStatusCounts,
													auditReports.ncCounts,
													getParallelBarChartOptions('NCs Status'),
													'Closed', 'Open');

											patchReportValues(
													lmnsDashboard.auditReports.sectorCounts,
													auditReports.sectorCounts,
													'Total Lines Running');

										}, 'lmnsDashboard');

						ids = [];
						angular.forEach(lmnsDashboard.selectedCategories,
								function(value, index) {
									ids.push(value.id);
								});
						var url = 'dashboard/lmns/pdi?start=0&length=1&categoryIds='
								+ ids;
						url = patchFromDateAndTillDateInURL(url);
						CallRestApi
								.getRest(
										url,
										function(response) {
											lmnsDashboard.loadDashboardCharts = true;
											var pdiReports = response.data;

											patchReportValues(
													lmnsDashboard.pdiReports.modelCounts,
													pdiReports.modelCounts,
													'Models Inspected');

											patchReportValues(
													lmnsDashboard.pdiReports.pdiCounts,
													pdiReports.pdiCounts,
													'PDIs Conducted');

											patchStatusReportValues(
													lmnsDashboard.pdiReports.pdiStatusCounts,
													pdiReports.pdiCounts,
													getParallelBarChartOptions('PDIs Status'),
													'Passed', 'Inprogress',
													'Rejected');

											patchReportValues(
													lmnsDashboard.pdiReports.defectCounts,
													pdiReports.defectCounts,
													'Defects Observed');

											patchStatusReportValues(
													lmnsDashboard.pdiReports.defectStatusCounts,
													pdiReports.defectCounts,
													getParallelBarChartOptions('Defects Status'),
													'Closed', 'Open');

											patchReportValues(
													lmnsDashboard.pdiReports.lotCounts,
													pdiReports.lotCounts,
													'Total Production/Lots');

											patchReportValues(
													lmnsDashboard.pdiReports.sampleCounts,
													pdiReports.sampleCounts,
													'Sample Inspected');

										}, 'lmnsDashboard');

					}
					loadDashboardData();

					function patchReportValues(model, values, title) {
						var labels = [];
						var datas = [];
						angular.forEach(values, function(value, index) {
							labels.push(value.name);
							datas.push(value.value);
						});
						model.options = getChartOptions(title);
						model.data = {
							labels : labels,
							datasets : [ {
								label : 'Value',
								backgroundColor : getRandomColorArray(datas.length),
								data : datas
							} ]
						};
					}

					function patchStatusReportValues(model, values, options,
							acceptedLabel, inprogressLabel, rejectedLabel) {
						var labels = [];
						var datas = {
							completed : [],
							inprogress : [],
							rejected : []
						};
						angular.forEach(values, function(value, index) {
							labels.push(value.name);
							datas.completed.push(value.acceptedCount);
							datas.inprogress.push(value.inprogressCount);
							datas.rejected.push(value.rejectedCount);
						});
						model.options = options;
						var datasets = [ {
							label : acceptedLabel,
							backgroundColor : lmnsDashboard.colors.success,
							data : datas.completed
						}, {
							label : inprogressLabel,
							backgroundColor : lmnsDashboard.colors.warning,
							data : datas.inprogress
						} ];
						if (rejectedLabel) {
							datasets.push({
								label : rejectedLabel,
								backgroundColor : lmnsDashboard.colors.danger,
								data : datas.rejected
							});
						}
						model.data = {
							labels : labels,
							datasets : datasets
						};
					}

					getChartOptions = function(title) {
						var chartOptions = {
							title : {
								display : true,
								text : title
							},
							legend : {
								display : false
							},
							responsive : true,
							scales : {
								yAxes : [ {
									ticks : {
										beginAtZero : true,
										minRotation : 30,
										callback : function(value, index,
												values) {
											if (Math.floor(value) === value) {
												return value;
											}
										}
									}
								} ],
								xAxes : [ {
									ticks : {
										autoSkip : false
									}
								} ]
							},
							tooltips : {
								enabled : false,
								mode : 'index',
								intersect : true,
							},
							hover : {
								animationDuration : 0
							},
							animation : {
								duration : 1,
								onComplete : function() {
									var chartInstance = this.chart, ctx = chartInstance.ctx;

									ctx.font = Chart.helpers
											.fontString(
													Chart.defaults.global.defaultFontSize,
													Chart.defaults.global.defaultFontStyle,
													Chart.defaults.global.defaultFontFamily);
									ctx.textAlign = 'center';
									ctx.textBaseline = 'bottom';

									this.data.datasets.forEach(function(
											dataset, i) {
										var meta = chartInstance.controller
												.getDatasetMeta(i);
										meta.data.forEach(function(bar, index) {
											var data = dataset.data[index];
											ctx.fillText(data, bar._model.x,
													parseInt(bar._model.y));
										});
									});
								}
							},
							plugins : {
								labels : {
									render : function(args) {
										return '';
									}
								}
							}
						};
						return chartOptions;
					}

					getParallelBarChartOptions = function(title) {
						var chartOptions = {
							title : {
								display : true,
								text : title
							},
							legend : {
								display : false
							},
							responsive : true,
							tooltips : {
								mode : 'index',
								intersect : false,
								backgroundColor : window.chartColors.darkGrey
							},
							hover : {
								animationDuration : 0
							},
							animation : {
								duration : 1,
								onComplete : function() {
									var chartInstance = this.chart, ctx = chartInstance.ctx;
									ctx.font = Chart.helpers
											.fontString(
													Chart.defaults.global.defaultFontSize,
													Chart.defaults.global.defaultFontStyle,
													Chart.defaults.global.defaultFontFamily);
									ctx.textAlign = 'center';
									ctx.textBaseline = 'bottom';
									ctx.fillStyle = window.chartColors.darkGrey;
									this.data.datasets.forEach(function(
											dataset, i) {
										var meta = chartInstance.controller
												.getDatasetMeta(i);
										meta.data.forEach(function(bar, index) {
											var data = dataset.data[index];
											if (data > 0)
												ctx.fillText(data,
														bar._model.x,
														bar._model.y);
										});
									});
								}
							},
							plugins : {
								labels : {
									render : function(args) {
										return '';
									}
								}
							}
						};
						return chartOptions;
					}

					getRandomColor = function() {
						var letters = '0123456789ABCDEF'.split('');
						var color = '#';
						for (var i = 0; i < 6; i++) {
							color += letters[Math.floor(Math.random() * 16)];
						}
						return color;
					}

					getRandomColorArray = function(length) {
						var colors = [];
						for (i = 0; i < length; i++)
							colors.push(getRandomColor());
						return colors;
					}

					lmnsDashboard.applyFilter = function(evt) {
						loadDashboardData();
					}

					lmnsDashboard.clearFilter = function(evt) {
						lmnsDashboard.date = null;
						angular.forEach(lmnsDashboard.processAuditAreas,
								function(value, index) {
									if (value.ticked) {
										value.ticked = false;
									}
								});
						lmnsDashboard.selectedProcessAudits = [];
						angular.forEach(lmnsDashboard.spotBuySubCategories,
								function(value, index) {
									if (value.ticked) {
										value.ticked = false;
									}
								});
						lmnsDashboard.selectedCategories = [];
						loadDashboardData();
					}

					function patchFromDateAndTillDateInURL(url) {
						var fromDate = $filter('date')(
								getFromDateAndTillDate(1), 'dd-MM-yyyy');
						var tillDate = $filter('date')(
								getFromDateAndTillDate(2), 'dd-MM-yyyy');
						url = url + '&fromDate=' + fromDate + '&tillDate='
								+ tillDate;
						return url;
					}

					function getFromDateAndTillDate(val) {

						var fromDate = new Date();
						var tillDate = new Date();

						if (lmnsDashboard.date == null) {
							var date = new Date(), y = date.getFullYear();
							fromDate = new Date(y, 0, 1);
							tillDate = date;
						} else {
							if (lmnsDashboard.date.endDate) {
								fromDate = new Date(
										lmnsDashboard.date.startDate);
								tillDate = new Date(lmnsDashboard.date.endDate);
							}
						}

						if (val === 1)
							return fromDate;
						else if (val === 2)
							return tillDate;
						return null;
					}

					lmnsDashboard.expandChart = function(chart) {
						if (chart == lmnsDashboard.expandedChart)
							lmnsDashboard.expandedChart = '';
						else
							lmnsDashboard.expandedChart = chart;
					}

					var refreshInterval = $interval(function() {
						loadDashboardData();
					}.bind(this), 30 * 60 * 1000);

					$scope.$on('$destroy', function() {
						$interval.cancel(refreshInterval)
					});

				});
