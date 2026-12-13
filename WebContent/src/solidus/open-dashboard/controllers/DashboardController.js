angular.module('Solidus.OpenDashboard').controller('OpenDashboardCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, UtilsService, BASE_URL, $filter, $timeout, $location, $window) {

		var openDashboard = this;

		openDashboard.dashboard = {};
		openDashboard.locationWisePPM = { data: [], options: {}, factoryId: 0 };
		openDashboard.locationWisePA = {
			data: [], options: {}, factoryId: 0,
			isProcessAuditWiseTrendShow: false, isProcessAuditParetoShow: false, isPAStageWisePeopleShow: false, isPAPeopleWisePerformanceTrendShow: false
		};
		openDashboard.locationWiseCpk = { data: [], options: {}, factoryId: 0, processStageReports: [], zValueLimit: null, cpkValueLimit: null };
		openDashboard.productWiseTrand = {};
		openDashboard.processAuditWiseTrend = {};
		openDashboard.processAuditPareto = {};
		openDashboard.stageWisePeople = {};
		openDashboard.stageWisePeoplePA = {};
		openDashboard.defectPareto = {};
		openDashboard.operatorWaisePerformanceTrand = {};
		openDashboard.inspectorWisePerformanceTrand = {};
		openDashboard.peopleWisePerformanceTrendPA = {};
		openDashboard.locationWisePeople = { data: [], options: {} };
		openDashboard.factory = {};
		openDashboard.maxDate = new Date();
		openDashboard.productId = 0;
		openDashboard.productName = '';
		openDashboard.auditAreaId = 0;
		openDashboard.auditAreaName = '';
		openDashboard.fromDate = null;
		openDashboard.tillDate = null;
		openDashboard.date = null;
		openDashboard.isProductWiseTrandReportShow = false;
		openDashboard.isDefectParetoShow = false;
		openDashboard.isStageWisePeopleShow = false;
		openDashboard.isOperatorWaisePerformanceTrandShow = false;
		openDashboard.isInspectorWisePerformanceTrandShow = false;
		openDashboard.expandedChart = '';
		openDashboard.activeTab = 0;

		openDashboard.defects = [];
		openDashboard.loadDashboardCharts = false;

		var date = new Date(), y = date.getFullYear();
		openDashboard.years = [{ value: '', label: 'Select Year' }, { value: y, label: y }, { value: y - 1, label: y - 1 }];
		openDashboard.month = '' + (new Date().getMonth() + 1);
		openDashboard.year = 2019;

		openDashboard.chartOptions = {
			legend: {
				display: false
			},
			scales: {
				yAxes: [{
					ticks: {
						min: 0
					}
				}]
			}
		};

		openDashboard.datePickerOptions = {
			singleDatePicker: false,
			locale: { format: 'DD-MM-YYYY' },
			'show.daterangepicker': function (ev, picker) {
			}
		};
		
		loadDashboardData();

		openDashboard.clearFilter = function (evt) {
			openDashboard.date = null;
			openDashboard.month = '' + (new Date().getMonth() + 1);
			openDashboard.year = '';
			loadDashboardData();
		}

		openDashboard.applyFilter = function (evt) {
			loadDashboardData();
		}

		function loadDashboardData() {
			$rootScope.errors = [];
			openDashboard.isProductWiseTrandReportShow = false;
			openDashboard.isDefectParetoShow = false;
			openDashboard.isStageWisePeopleShow = false;
			openDashboard.isOperatorWaisePerformanceTrandShow = false;
			openDashboard.isInspectorWisePerformanceTrandShow = false;
			openDashboard.locationWisePA.isProcessAuditWiseTrendShow = false;
			openDashboard.locationWisePA.isProcessAuditParetoShow = false;
			openDashboard.locationWisePA.isPAStageWisePeopleShow = false;
			openDashboard.locationWisePA.isPAPeopleWisePerformanceTrendShow = false;
			openDashboard.loadDashboardCharts = false;
			openDashboard.locationWisePPM.factoryId = 0;
			openDashboard.locationWisePA.factoryId = 0;
			openDashboard.locationWiseCpk.factoryId = 0;
			openDashboard.locationWiseCpk.zValueLimit = null;
			openDashboard.locationWiseCpk.cpkValueLimit = null;

			var url = 'opendashboards?getPpmTrends&start=0&length=100';
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function (response) {
				openDashboard.loadDashboardCharts = true;
				openDashboard.dashboard.ppmTrands = response.data.ppmTrands;
				openDashboard.dashboard.processAuditCompliances = response.data.processAuditCompliances;

				var locationWisePPMLabels = [];
				var locationWisePPMDatas = [];
				angular.forEach(openDashboard.dashboard.ppmTrands, function (value, index) {
					locationWisePPMLabels.push(value.factoryName);
					locationWisePPMDatas.push(value.value.toFixed(0));
				});
				openDashboard.locationWisePPM.options = getChartOptions('Manufacturing defect status by location (PPM)');
				openDashboard.locationWisePPM.data = {
					labels: locationWisePPMLabels,
					datasets: [{
						label: 'Value',
						backgroundColor: getRandomColorArray(locationWisePPMDatas.length),
						data: locationWisePPMDatas
					}]
				};

				var locationWisePALabels = [];
				var locationWisePADatas = [];

				angular.forEach(openDashboard.dashboard.processAuditCompliances, function (value, index) {
					locationWisePALabels.push(value.factoryName);
					locationWisePADatas.push($filter('customNumber')(value.value, 2));
				});
				openDashboard.locationWisePA.options = getChartOptions('Location wise process audit compliance');
				openDashboard.locationWisePA.data = {
					labels: locationWisePALabels,
					datasets: [{
						label: 'Products',
						backgroundColor: getRandomColorArray(locationWisePADatas.length),
						data: locationWisePADatas
					}]
				};

			}, 'openDashboard');

			var url = 'opendashboards?getSpcReports&start=0&length=100';
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function (response) {
				openDashboard.loadDashboardCharts = true;
				openDashboard.dashboard.zValues = response.data.zValues;
				openDashboard.dashboard.cpkValues = response.data.cpkValues;

				var locationWiseCPKLabels = [];
				var locationWiseCPKDatas = [];
				angular.forEach(openDashboard.dashboard.cpkValues, function (value, index) {
					locationWiseCPKLabels.push(value.factoryName);
					locationWiseCPKDatas.push($filter('customNumber')(value.value, 2));
				});
				openDashboard.locationWiseCpk.options = getChartOptions('Location wise Cpk values');
				openDashboard.locationWiseCpk.data = {
					labels: locationWiseCPKLabels,
					datasets: [{
						label: 'Products',
						backgroundColor: getRandomColorArray(locationWiseCPKDatas.length),
						data: locationWiseCPKDatas
					}]
				};

			}, 'openDashboard');

			var url = 'opendashboards?find=productTrends&start=0&length=100';
			url = patchFromDateAndTillDateInURL(url);

			CallRestApi.getRest(url, function (response) {
				openDashboard.productWiseTrand.products = response.data;

				openDashboard.productWiseTrand.options = getChartOptions('Production input quantity by model (top10)');
				var itemNames = [];
				var itemValues = [];
				angular.forEach(response.data, function (value, index) {
					itemNames.push(value.modelNumber);
					itemValues.push($filter('customNumber')(value.value, 2));
				});
				openDashboard.productWiseTrand.data = {
					labels: itemNames,
					datasets: [{
						label: 'Products',
						backgroundColor: getRandomColorArray(itemValues.length),
						data: itemValues
					}]
				};
				openDashboard.isProductWiseTrandReportShow = true;

			}, 'openDashboard');


			var url = 'opendashboards?find=defectParetos&start=0&length=100';
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function (response) {

				openDashboard.defectPareto.options = getParetoChartOptions('Pareto analysis');

				var itemNames = [];
				var itemValues = [];
				var lineItemValues = [];
				angular.forEach(response.data, function (value, index) {
					itemNames.push(value.name);
					itemValues.push(value.value);
					lineItemValues.push(value.lineValue);
				});
				openDashboard.defectPareto.data = {
					labels: itemNames,
					datasets: [{
						yAxisID: 'y-axis-1',
						label: '%',
						backgroundColor: getRandomColorArray(lineItemValues.length),
						borderColor: getRandomColorArray(lineItemValues.length),
						fill: false,
						data: lineItemValues,
						type: 'line'
					}, {
						yAxisID: 'y-axis-2',
						label: 'Defects',
						backgroundColor: getRandomColorArray(itemValues.length),
						data: itemValues
					}]
				};
				openDashboard.isDefectParetoShow = true;
			}, 'openDashboard');

			var url = 'opendashboards?find=stageWiseDefects&start=0&length=100';
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function (response) {

				openDashboard.stageWisePeople.options = getPieChartOptions('Stage Wise Trends');
				var itemNames = [];
				var itemValues = [];
				angular.forEach(response.data, function (value, index) {
					itemNames.push(value.name);
					itemValues.push(value.value);
				});
				openDashboard.stageWisePeople.data = {
					labels: itemNames,
					datasets: [{
						label: 'Stages',
						backgroundColor: getRandomColorArray(itemValues.length),
						data: itemValues
					}]
				};
				openDashboard.isStageWisePeopleShow = true;
			}, 'openDashboard');

			var url = 'opendashboards?find=peopleReport&start=0&length=100';
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function (response) {
				openDashboard.operatorWaisePerformanceTrand.options = getChartOptions('Performance status by operator');
				
				var itemNames = [];
				var itemValues = [];
				var lineItemValues = [];
				angular.forEach(response.data, function (value, index) {
					itemNames.push(value.inspectorName);
					itemValues.push(value.value);
				});
				openDashboard.operatorWaisePerformanceTrand.data = {
					labels: itemNames,
					datasets: [{
						label: 'Defects',
						backgroundColor: getRandomColorArray(itemValues.length),
						data: itemValues
					}, {
						label: '%',
						backgroundColor: getRandomColorArray(lineItemValues.length),
						borderColor: getRandomColorArray(lineItemValues.length),
						fill: false,
						data: lineItemValues,
						type: 'line'
					}]
				};
				openDashboard.isOperatorWaisePerformanceTrandShow = true;
			}, 'openDashboard');

			var url = 'opendashboards?find=inspectorReport&start=0&length=100';
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function (response) {
				openDashboard.inspectorWisePerformanceTrand.options = getChartOptions('Performance status by inspector');
				
				var itemNames = [];
				var itemValues = [];
				angular.forEach(response.data, function (value, index) {
					itemNames.push(value.inspectorName);
					itemValues.push(value.value);
				});
				openDashboard.inspectorWisePerformanceTrand.data = {
					labels: itemNames,
					datasets: [{
						label: 'Defects',
						backgroundColor: getRandomColorArray(itemValues.length),
						data: itemValues
					}]
				};
				openDashboard.isInspectorWisePerformanceTrandShow = true;
			}, 'openDashboard');

			var url = 'opendashboards?find=defcetReport&start=0&length=100';
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function (response) {
				openDashboard.defects = response.data;
				openDashboard.isDefectParetoShow = true;
			}, 'openDashboard');



			openDashboard.processAuditWiseTrend.options = getChartOptions('Process Audit Trends');
			var itemNames = [];
			var itemValues = [];
			openDashboard.processAuditWiseTrend.data = {
				labels: itemNames,
				datasets: [{
					label: 'Process Audits',
					backgroundColor: getRandomColorArray(itemValues.length),
					data: itemValues
				}]
			};
			openDashboard.locationWisePA.isProcessAuditWiseTrendShow = false;



			openDashboard.processAuditPareto.options = getParetoChartOptions('Pareto analysis');
			var itemNames = [];
			var itemValues = [];
			var lineItemValues = [];
			openDashboard.processAuditPareto.data = {
				labels: itemNames,
				datasets: [{
					yAxisID: 'y-axis-1',
					label: '%',
					backgroundColor: getRandomColorArray(lineItemValues.length),
					borderColor: getRandomColorArray(lineItemValues.length),
					fill: false,
					data: lineItemValues,
					type: 'line'
				}, {
					yAxisID: 'y-axis-2',
					label: 'Defects',
					backgroundColor: getRandomColorArray(itemValues.length),
					data: itemValues
				}]
			};
			openDashboard.locationWisePA.isProcessAuditParetoShow = false;



			openDashboard.stageWisePeoplePA.options = getPieChartOptions('Stage Wise Trends');
			var itemNames = [];
			var itemValues = [];
			openDashboard.stageWisePeoplePA.data = {
				labels: itemNames,
				datasets: [{
					label: 'Stages',
					backgroundColor: getRandomColorArray(itemValues.length),
					data: itemValues
				}]
			};
			openDashboard.locationWisePA.isPAStageWisePeopleShow = false;



			openDashboard.peopleWisePerformanceTrendPA.options = getChartOptions('Total no of audits completed by person');
			var itemNames = [];
			var itemValues = [];
			var lineItemValues = [];
			openDashboard.peopleWisePerformanceTrendPA.data = {
				labels: itemNames,
				datasets: [{
					label: 'Defects',
					backgroundColor: getRandomColorArray(itemValues.length),
					data: itemValues
				}, {
					label: '%',
					backgroundColor: getRandomColorArray(lineItemValues.length),
					borderColor: getRandomColorArray(lineItemValues.length),
					fill: false,
					data: lineItemValues,
					type: 'line'
				}]
			};
			openDashboard.locationWisePA.isPAPeopleWisePerformanceTrendShow = false;

		}

		function loadDashboardDataByFactory(factoryId) {
			openDashboard.defects = [];
			var url = 'opendashboards?find=defectParetoByFactory&start=0&length=100&factoryId=' + factoryId;
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function (response) {

				openDashboard.defectPareto.options = getParetoChartOptions('Pareto analysis - ' + openDashboard.locationWisePPM.factoryName);

				var itemNames = [];
				var itemValues = [];
				var lineItemValues = [];
				angular.forEach(response.data, function (value, index) {
					itemNames.push(value.name);
					itemValues.push(value.value);
					lineItemValues.push(value.lineValue);
				});
				openDashboard.defectPareto.data = {
					labels: itemNames,
					datasets: [{
						yAxisID: 'y-axis-1',
						label: '%',
						backgroundColor: getRandomColorArray(lineItemValues.length),
						borderColor: getRandomColorArray(lineItemValues.length),
						fill: false,
						data: lineItemValues,
						type: 'line'
					}, {
						yAxisID: 'y-axis-2',
						label: 'Defects',
						backgroundColor: getRandomColorArray(itemValues.length),
						data: itemValues
					}]
				};
				openDashboard.isDefectParetoShow = true;
			}, 'openDashboard');

			var url = 'opendashboards?find=stageWaiseDefectByFactory&start=0&length=100&factoryId=' + factoryId;
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function (response) {

				openDashboard.stageWisePeople.options = getPieChartOptions('Stage Wise Trends - ' + openDashboard.locationWisePPM.factoryName);
				var itemNames = [];
				var itemValues = [];
				angular.forEach(response.data, function (value, index) {
					itemNames.push(value.name);
					itemValues.push(value.value);
				});
				openDashboard.stageWisePeople.data = {
					labels: itemNames,
					datasets: [{
						label: 'Stages',
						backgroundColor: getRandomColorArray(itemValues.length),
						data: itemValues
					}]
				};
				openDashboard.isStageWisePeopleShow = true;
			}, 'openDashboard');

			var url = 'opendashboards?find=factoryWaisePeopleReport&start=0&length=100&factoryId=' + factoryId;
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function (response) {
				openDashboard.operatorWaisePerformanceTrand.options = getChartOptions('Performance status by operator - ' + openDashboard.locationWisePPM.factoryName);

				var itemNames = [];
				var itemValues = [];
				angular.forEach(response.data, function (value, index) {
					itemNames.push(value.inspectorName);
					itemValues.push(value.value);
				});
				openDashboard.operatorWaisePerformanceTrand.data = {
					labels: itemNames,
					datasets: [{
						label: 'Defects',
						backgroundColor: getRandomColorArray(itemValues.length),
						data: itemValues
					}]
				};
				openDashboard.isOperatorWaisePerformanceTrandShow = true;
			}, 'openDashboard');

			var url = 'opendashboards?find=factoryWiseInspectorReport&start=0&length=100&factoryId=' + factoryId;
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function (response) {
				openDashboard.inspectorWisePerformanceTrand.options = getChartOptions('Performance status by inspector - ' + openDashboard.locationWisePPM.factoryName);

				var itemNames = [];
				var itemValues = [];
				angular.forEach(response.data, function (value, index) {
					itemNames.push(value.inspectorName);
					itemValues.push(value.value);
				});
				openDashboard.inspectorWisePerformanceTrand.data = {
					labels: itemNames,
					datasets: [{
						label: 'Defects',
						backgroundColor: getRandomColorArray(itemValues.length),
						data: itemValues
					}]
				};
				openDashboard.isInspectorWisePerformanceTrandShow = true;
			}, 'openDashboard');

			var url = 'opendashboards?find=factoryWaiseDefcetReport&start=0&length=100&factoryId=' + factoryId;
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function (response) {
				openDashboard.defects = response.data;
				openDashboard.isDefectParetoShow = true;
			}, 'openDashboard');
		}
		
		function loadProcessAuditDashboardDataByFactory(factoryId) {
			var url = 'opendashboards?find=nonConformanceParetoByFactory&start=0&length=100&factoryId=' + factoryId;
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function (response) {

				openDashboard.processAuditPareto.options = getParetoChartOptions('Pareto analysis - ' + openDashboard.locationWisePA.factoryName);

				var itemNames = [];
				var itemValues = [];
				var lineItemValues = [];
				angular.forEach(response.data, function (value, index) {
					itemNames.push(value.name);
					itemValues.push(value.value);
					lineItemValues.push(value.lineValue);
				});
				openDashboard.processAuditPareto.data = {
					labels: itemNames,
					datasets: [{
						yAxisID: 'y-axis-1',
						label: '%',
						backgroundColor: getRandomColorArray(lineItemValues.length),
						borderColor: getRandomColorArray(lineItemValues.length),
						fill: false,
						data: lineItemValues,
						type: 'line'
					}, {
						yAxisID: 'y-axis-2',
						label: 'Defects',
						backgroundColor: getRandomColorArray(itemValues.length),
						data: itemValues
					}]
				};
				openDashboard.locationWisePA.isProcessAuditParetoShow = true;
			}, 'openDashboard');

			var url = 'opendashboards?find=stageWaiseNonConformanceByFactory&start=0&length=100&factoryId=' + factoryId;
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function (response) {

				openDashboard.stageWisePeoplePA.options = getPieChartOptions('Stage Wise Trends - ' + openDashboard.locationWisePA.factoryName);
				var itemNames = [];
				var itemValues = [];
				angular.forEach(response.data, function (value, index) {
					itemNames.push(value.name);
					itemValues.push(value.value);
				});
				openDashboard.stageWisePeoplePA.data = {
					labels: itemNames,
					datasets: [{
						label: 'Stages',
						backgroundColor: getRandomColorArray(itemValues.length),
						data: itemValues
					}]
				};
				openDashboard.locationWisePA.isPAStageWisePeopleShow = true;
			}, 'openDashboard');

			var url = 'opendashboards?find=factoryWaiseNonConformancePeopleReport&start=0&length=100&factoryId=' + factoryId;
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function (response) {
				openDashboard.peopleWisePerformanceTrendPA.options = getChartOptions('Total no of audits completed by person - ' + openDashboard.locationWisePA.factoryName);

				var itemNames = [];
				var itemValues = [];
				angular.forEach(response.data, function (value, index) {
					itemNames.push(value.inspectorName);
					itemValues.push(value.value);
				});
				openDashboard.peopleWisePerformanceTrendPA.data = {
					labels: itemNames,
					datasets: [{
						label: 'Defects',
						backgroundColor: getRandomColorArray(itemValues.length),
						data: itemValues
					}]
				};
				openDashboard.locationWisePA.isPAPeopleWisePerformanceTrendShow = true;
			}, 'openDashboard');
		}


		openDashboard.productWisePPMClick = function (evt) {
			openDashboard.isDefectParetoShow = false;
			openDashboard.isStageWisePeopleShow = false;
			openDashboard.isOperatorWaisePerformanceTrandShow = false;
			openDashboard.isInspectorWisePerformanceTrandShow = false;

			var product = openDashboard.productWiseTrand.products[evt.element[0]._index];
			openDashboard.productId = product.productId;
			openDashboard.productName = product.productName;
			openDashboard.locationWisePPM.productId = product.productId;
			openDashboard.locationWisePPM.productName = product.productName;

			if (product.productId > 0 && openDashboard.locationWisePPM.factoryId > 0) {
				var url = 'opendashboards?find=defectParetoByFactoryAndProduct&start=0&length=100&factoryId=' + openDashboard.locationWisePPM.factoryId + "&productId=" + product.productId;
				url = patchFromDateAndTillDateInURL(url);
				CallRestApi.getRest(url, function (response) {

					openDashboard.defectPareto.options = getParetoChartOptions('Pareto analysis - ' + openDashboard.locationWisePPM.factoryName + " - " + openDashboard.productName);

					var itemNames = [];
					var itemValues = [];
					var lineItemValues = [];
					angular.forEach(response.data, function (value, index) {
						itemNames.push(value.name);
						itemValues.push(value.value);
						lineItemValues.push(value.lineValue);
					});
					openDashboard.defectPareto.data = {
						labels: itemNames,
						datasets: [{
							yAxisID: 'y-axis-1',
							label: '%',
							backgroundColor: getRandomColorArray(lineItemValues.length),
							borderColor: getRandomColorArray(lineItemValues.length),
							fill: false,
							data: lineItemValues,
							type: 'line'
						}, {
							yAxisID: 'y-axis-2',
							label: 'Defects',
							backgroundColor: getRandomColorArray(itemValues.length),
							data: itemValues
						}]
					};
					openDashboard.isDefectParetoShow = true;
				}, 'openDashboard');

				openDashboard.isStageWisePeopleShow = false;
				openDashboard.isOperatorWaisePerformanceTrandShow = false;
				openDashboard.isInspectorWisePerformanceTrandShow = false;

				if (openDashboard.productId > 0 && openDashboard.locationWisePPM.factoryId > 0) {
					var url = 'opendashboards?find=stageWaiseDefectByFactoryAndProduct&start=0&length=100&factoryId=' + openDashboard.locationWisePPM.factoryId + "&productId=" + openDashboard.productId;
					url = patchFromDateAndTillDateInURL(url);
					CallRestApi.getRest(url, function (response) {

						openDashboard.stageWisePeople.options = getPieChartOptions('Stage Wise Trends - ' + openDashboard.locationWisePPM.factoryName + " - " + openDashboard.productName);
						var itemNames = [];
						var itemValues = [];
						angular.forEach(response.data, function (value, index) {
							itemNames.push(value.name);
							itemValues.push(value.value);
						});
						openDashboard.stageWisePeople.data = {
							labels: itemNames,
							datasets: [{
								label: 'Stages',
								backgroundColor: getRandomColorArray(itemValues.length),
								data: itemValues
							}]
						};
						openDashboard.isStageWisePeopleShow = true;
					}, 'openDashboard');
				}

				openDashboard.isStageWisePeopleShow = false;
				openDashboard.isOperatorWaisePerformanceTrandShow = false;
				openDashboard.isInspectorWisePerformanceTrandShow = false;

				if (openDashboard.productId > 0 && openDashboard.locationWisePPM.factoryId > 0) {
					var url = 'opendashboards?find=factoryAndProductWaisePeopleReport&start=0&length=100&factoryId=' + openDashboard.locationWisePPM.factoryId + "&productId=" + openDashboard.productId;
					url = patchFromDateAndTillDateInURL(url);
					CallRestApi.getRest(url, function (response) {
						openDashboard.operatorWaisePerformanceTrand.options = getChartOptions('Performance status by operator - ' + openDashboard.locationWisePPM.factoryName + " - " + openDashboard.productName);

						var itemNames = [];
						var itemValues = [];
						angular.forEach(response.data, function (value, index) {
							itemNames.push(value.inspectorName);
							itemValues.push(value.value);
						});
						openDashboard.operatorWaisePerformanceTrand.data = {
							labels: itemNames,
							datasets: [{
								label: 'Defects',
								backgroundColor: getRandomColorArray(itemValues.length),
								data: itemValues
							}]
						};
						openDashboard.isOperatorWaisePerformanceTrandShow = true;
					}, 'openDashboard');

					var url = 'opendashboards?find=factoryAndProductWiseInspectorReport&start=0&length=100&factoryId=' + openDashboard.locationWisePPM.factoryId + "&productId=" + openDashboard.productId;
					url = patchFromDateAndTillDateInURL(url);
					CallRestApi.getRest(url, function (response) {
						openDashboard.inspectorWisePerformanceTrand.options = getChartOptions('Performance status by inspector - ' + openDashboard.locationWisePPM.factoryName + " - " + openDashboard.productName);

						var itemNames = [];
						var itemValues = [];
						angular.forEach(response.data, function (value, index) {
							itemNames.push(value.inspectorName);
							itemValues.push(value.value);
						});
						openDashboard.inspectorWisePerformanceTrand.data = {
							labels: itemNames,
							datasets: [{
								label: 'Defects',
								backgroundColor: getRandomColorArray(itemValues.length),
								data: itemValues
							}]
						};
						openDashboard.isInspectorWisePerformanceTrandShow = true;
					}, 'openDashboard');
			}

				var url = 'opendashboards?find=factoryAndProductWaiseDefcetReport&start=0&length=100&factoryId=' + openDashboard.locationWisePPM.factoryId + "&productId=" + openDashboard.productId;
				url = patchFromDateAndTillDateInURL(url);
				CallRestApi.getRest(url, function (response) {
					openDashboard.defects = response.data;
				}, 'openDashboard');
				$window.dispatchEvent(new Event('resize'));
			}
		}


		openDashboard.processAuditWisePAClick = function (evt) {
			openDashboard.locationWisePA.isProcessAuditParetoShow = false;
			openDashboard.locationWisePA.isPAStageWisePeopleShow = false;
			openDashboard.locationWisePA.isPAPeopleWisePerformanceTrendShow = false;

			var processAudit = openDashboard.processAuditWiseTrend.processAudits[evt.element[0]._index];
			openDashboard.auditAreaId = processAudit.auditAreaId;
			openDashboard.auditAreaName = processAudit.auditAreaName;
			openDashboard.locationWisePA.auditAreaId = processAudit.productId;
			openDashboard.locationWisePA.auditAreaName = processAudit.productName;
			if (processAudit.auditAreaId > 0 && openDashboard.locationWisePA.factoryId > 0) {
				var url = 'opendashboards?find=nonConformanceParetoByFactoryAndAuditArea&start=0&length=100&factoryId=' + openDashboard.locationWisePA.factoryId + "&auditAreaId=" + processAudit.auditAreaId;
				url = patchFromDateAndTillDateInURL(url);
				CallRestApi.getRest(url, function (response) {

					openDashboard.processAuditPareto.options = getParetoChartOptions('Pareto analysis - ' + openDashboard.locationWisePA.factoryName + " - " + openDashboard.auditAreaName);

					var itemNames = [];
					var itemValues = [];
					var lineItemValues = [];
					angular.forEach(response.data, function (value, index) {
						itemNames.push(value.name);
						itemValues.push(value.value);
						lineItemValues.push(value.lineValue);
					});
					openDashboard.processAuditPareto.data = {
						labels: itemNames,
						datasets: [{
							yAxisID: 'y-axis-1',
							label: '%',
							backgroundColor: getRandomColorArray(lineItemValues.length),
							borderColor: getRandomColorArray(lineItemValues.length),
							fill: false,
							data: lineItemValues,
							type: 'line'
						}, {
							yAxisID: 'y-axis-2',
							label: 'Non Conformances',
							backgroundColor: getRandomColorArray(itemValues.length),
							data: itemValues
						}]
					};
					openDashboard.locationWisePA.isProcessAuditParetoShow = true;
				}, 'openDashboard');

				openDashboard.locationWisePA.isPAStageWisePeopleShow = false;
				openDashboard.locationWisePA.isPAPeopleWisePerformanceTrendShow = false;

				if (processAudit.auditAreaId > 0 && openDashboard.locationWisePA.factoryId > 0) {
					var url = 'opendashboards?find=stageWaiseNonConformanceByFactoryAndAuditArea&start=0&length=100&factoryId=' + openDashboard.locationWisePA.factoryId + "&auditAreaId=" + processAudit.auditAreaId;
					url = patchFromDateAndTillDateInURL(url);
					CallRestApi.getRest(url, function (response) {

						openDashboard.stageWisePeoplePA.options = getPieChartOptions('Stage Wise Trends - ' + openDashboard.locationWisePA.factoryName + " - " + openDashboard.auditAreaName);
						var itemNames = [];
						var itemValues = [];
						angular.forEach(response.data, function (value, index) {
							itemNames.push(value.name);
							itemValues.push(value.value);
						});
						openDashboard.stageWisePeoplePA.data = {
							labels: itemNames,
							datasets: [{
								label: 'Stages',
								backgroundColor: getRandomColorArray(itemValues.length),
								data: itemValues
							}]
						};
						openDashboard.locationWisePA.isPAStageWisePeopleShow = true;
					}, 'openDashboard');
				}

				openDashboard.locationWisePA.isPAPeopleWisePerformanceTrendShow = false;

				if (processAudit.auditAreaId > 0 && openDashboard.locationWisePA.factoryId > 0) {
					var url = 'opendashboards?find=factoryAndAuditAreaWaiseNonConformancePeopleReport&start=0&length=100&factoryId=' + openDashboard.locationWisePA.factoryId + "&auditAreaId=" + processAudit.auditAreaId;
					url = patchFromDateAndTillDateInURL(url);
					CallRestApi.getRest(url, function (response) {
						openDashboard.peopleWisePerformanceTrendPA.options = getChartOptions('Performance status by person - ' + openDashboard.locationWisePA.factoryName + " - " + openDashboard.auditAreaName);

						var itemNames = [];
						var itemValues = [];
						angular.forEach(response.data, function (value, index) {
							itemNames.push(value.inspectorName);
							itemValues.push(value.value);
						});
						openDashboard.peopleWisePerformanceTrendPA.data = {
							labels: itemNames,
							datasets: [{
								label: 'Defects',
								backgroundColor: getRandomColorArray(itemValues.length),
								data: itemValues
							}]
						};
						openDashboard.locationWisePA.isPAPeopleWisePerformanceTrendShow = true;
					}, 'openDashboard');
				}
				$window.dispatchEvent(new Event('resize'));
			}
		}


		openDashboard.locationWisePPMClick = function (evt) {
			if (evt.element.length == 0)
				return;
			openDashboard.loadFactoryWisePPM(evt.element[0]._index);
		}
		openDashboard.loadFactoryWisePPM = function (index) {
			var ppmTrand = openDashboard.dashboard.ppmTrands[index];
			if (ppmTrand.value === 0)
				return;
			openDashboard.activeTab = 0;
			if (openDashboard.locationWisePPM.factoryId === ppmTrand.factoryId && openDashboard.productId === 0)
				return;

			openDashboard.productId = 0;

			openDashboard.isProductWiseTrandReportShow = false;
			openDashboard.isDefectParetoShow = false;
			openDashboard.isStageWisePeopleShow = false;
			openDashboard.isOperatorWaisePerformanceTrandShow = false;
			openDashboard.isInspectorWisePerformanceTrandShow = false;

			openDashboard.locationWisePPM.factoryId = ppmTrand.factoryId;
			openDashboard.locationWisePPM.factoryName = ppmTrand.factoryName;

			if (openDashboard.locationWisePPM.factoryId > 0) {
				loadDashboardDataByFactory(openDashboard.locationWisePPM.factoryId);
				var url = 'opendashboards?find=productTrandsByFactory&start=0&length=100&factoryId=' + openDashboard.locationWisePPM.factoryId;
				url = patchFromDateAndTillDateInURL(url);

				CallRestApi.getRest(url, function (response) {
					openDashboard.productWiseTrand.products = response.data;

					openDashboard.productWiseTrand.options = getChartOptions('Production input quantity by model (top10) - ' + openDashboard.locationWisePPM.factoryName);
					var itemNames = [];
					var itemValues = [];
					angular.forEach(response.data, function (value, index) {
						itemNames.push(value.modelNumber);
						itemValues.push(value.value.toFixed(2));
					});
					openDashboard.productWiseTrand.data = {
						labels: itemNames,
						datasets: [{
							label: 'Products',
							backgroundColor: getRandomColorArray(itemValues.length),
							data: itemValues
						}]
					};
					openDashboard.isProductWiseTrandReportShow = true;

				}, 'openDashboard');
				$window.dispatchEvent(new Event('resize'));
			}
		};

		openDashboard.locationWiseProcessAuidtClick = function (evt) {
			if (evt.element.length == 0)
				return;
			openDashboard.loadFactoryWisePA(evt.element[0]._index);
		}
		openDashboard.loadFactoryWisePA = function (index) {
			var processAuditTrend = openDashboard.dashboard.processAuditCompliances[index];
			if (processAuditTrend.value === 0)
				return;
			openDashboard.activeTab = 1;
			if (openDashboard.locationWisePA.factoryId === processAuditTrend.factoryId && openDashboard.auditAreaId === 0)
				return;

			openDashboard.auditAreaId = 0;

			openDashboard.locationWisePA.isProcessAuditWiseTrendShow = false;
			openDashboard.locationWisePA.isProcessAuditParetoShow = false;
			openDashboard.locationWisePA.isPAStageWisePeopleShow = false;
			openDashboard.locationWisePA.isPAPeopleWisePerformanceTrendShow = false;
			openDashboard.locationWisePA.factoryId = processAuditTrend.factoryId;
			openDashboard.locationWisePA.factoryName = processAuditTrend.factoryName;

			if (openDashboard.locationWisePA.factoryId > 0) {
				loadProcessAuditDashboardDataByFactory(openDashboard.locationWisePA.factoryId);
				var url = 'opendashboards?find=processAuditTrandsByFactory&start=0&length=100&factoryId=' + openDashboard.locationWisePA.factoryId;
				url = patchFromDateAndTillDateInURL(url);

				CallRestApi.getRest(url, function (response) {
					openDashboard.processAuditWiseTrend.processAudits = response.data;

					openDashboard.processAuditWiseTrend.options = getChartOptions('Process Audit Trends - ' + openDashboard.locationWisePA.factoryName);
					var itemNames = [];
					var itemValues = [];
					angular.forEach(response.data, function (value, index) {
						itemNames.push(value.auditAreaName);
						itemValues.push(value.value.toFixed(2));
					});
					openDashboard.processAuditWiseTrend.data = {
						labels: itemNames,
						datasets: [{
							label: 'Process Audits',
							backgroundColor: getRandomColorArray(itemValues.length),
							data: itemValues
						}]
					};
					openDashboard.locationWisePA.isProcessAuditWiseTrendShow = true;

				}, 'openDashboard');
				$window.dispatchEvent(new Event('resize'));
			}
		}

		
		openDashboard.locationWiseCpkClick = function (evt) {
			if (evt.element.length == 0)
				return;
			openDashboard.loadFactoryWiseCpk(evt.element[0]._index);
		}
		openDashboard.loadFactoryWiseCpk = function (index) {
			var cpkValue = openDashboard.dashboard.cpkValues[index];
			if (cpkValue.value === 0)
				return;
			openDashboard.activeTab = 2;
			
			
			if (openDashboard.locationWiseCpk.factoryId === cpkValue.factoryId)
				return;

			openDashboard.locationWiseCpk.factoryId = cpkValue.factoryId;
			openDashboard.locationWiseCpk.factoryName = cpkValue.factoryName;
			
			if(cpkValue.limit)
				openDashboard.locationWiseCpk.cpkValueLimit = cpkValue.limit;
			
			var zValue = openDashboard.dashboard.zValues[index];
			if(zValue.limit)
				openDashboard.locationWiseCpk.zValueLimit = zValue.limit;

			openDashboard.locationWiseCpk.processStageReports = [];
			if (openDashboard.locationWiseCpk.factoryId > 0) {
				var url = 'opendashboards?find=processStageReportByFactory&start=0&length=100&factoryId=' + openDashboard.locationWiseCpk.factoryId;
				url = patchFromDateAndTillDateInURL(url);
				CallRestApi.getRest(url, function (response) {
					openDashboard.locationWiseCpk.processStageReports = response.data;
				}, 'openDashboard');
			}
		}
		

		function updateCalenderNavAccess(current) {
			var startDate = getFromDateAndTillDate(1), startDateYear = startDate.getFullYear(), startDateMonth = startDate.getMonth();
			var endDate = getFromDateAndTillDate(2), endDateYear = endDate.getFullYear(), endDateMonth = endDate.getMonth();
			var currentDate = new Date(current), currentDateYear = currentDate.getFullYear(), currentDateMonth = currentDate.getMonth();

			var uibLeftArray = document.getElementsByClassName('uib-left');
			if (uibLeftArray.length > 0) {
				var uibLeft = uibLeftArray[0];
				if (currentDateYear > startDateYear)
					uibLeft.removeAttribute('disabled');
				else if (currentDateMonth > startDateMonth)
					uibLeft.removeAttribute('disabled');
				else
					uibLeft.setAttribute('disabled', 'disabled');
			}

			var uibRightArray = document.getElementsByClassName('uib-right');
			if (uibRightArray.length > 0) {
				var uibRight = uibRightArray[0];
				if (currentDateYear < endDateYear)
					uibRight.removeAttribute('disabled');
				else if (currentDateMonth < endDateMonth)
					uibRight.removeAttribute('disabled');
				else
					uibRight.setAttribute('disabled', 'disabled');
			}
		}

		openDashboard.onCalenderClick = function (event) {
			var navElement = event.target;
			if (event.target.className.search('glyphicon') >= 0)
				navElement = event.target.parentNode;
			if (navElement.className.search('uib-left') >= 0 || navElement.className.search('uib-right') >= 0) {
				var uibTitleArray = document.getElementsByClassName('uib-title');
				if (uibTitleArray.length > 0) {
					var uibTitleChildNods = uibTitleArray[0].childNodes;
					if (uibTitleChildNods.length > 0) {
						var newMonth = uibTitleChildNods[0].innerText;
						if (newMonth == null || newMonth == '')
							newMonth = uibTitleChildNods[0].innerHTML;
						setTimeout(updateCalenderNavAccess(new Date(newMonth)), 100);
					}
				}
			}
		}

		function patchFromDateAndTillDateInURL(url) {
			var fromDate = $filter('date')(getFromDateAndTillDate(1), 'dd-MM-yyyy');
			var tillDate = $filter('date')(getFromDateAndTillDate(2), 'dd-MM-yyyy');
			url = url + '&fromDate=' + fromDate + '&tillDate=' + tillDate;
			return url;
		}

		function getFromDateAndTillDate(val) {
			var fromDate = new Date();
			var tillDate = new Date();
			if (openDashboard.date != null) {
				if (openDashboard.date.endDate)
					fromDate = new Date(openDashboard.date.startDate);
			}
			if (openDashboard.date != null) {
				if (openDashboard.date.endDate)
					tillDate = new Date(openDashboard.date.endDate);
			}
			if (openDashboard.date == null) {
				var date = new Date(), y = date.getFullYear(), m = date.getMonth();
				if (openDashboard.month)
					m = parseInt(openDashboard.month) - 1;
				if (openDashboard.year)
					y = parseInt(openDashboard.year);

				if (!openDashboard.month && !openDashboard.year) {
					if (m == 0) {
						m = 11;
						y -= 1;
					} else
						m -= 1;
				}
				var fromDate = new Date(y, m, 1);
				var tillDate = new Date(y, m + 1, 0);
			}
			if (val === 1)
				return fromDate;
			else if (val === 2)
				return tillDate;
			return null;
		}


		openDashboard.viewDefectList = function (factoryId) {
			$scope.factoryId = factoryId;
			$scope.fromDate = getFromDateAndTillDate(1);
			$scope.tillDate = getFromDateAndTillDate(2);
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/organization-admin/tmpl/report-defect-list.html',
				controller: 'ReportDefectListCtrl',
				controllerAs: 'reportDefectList',
				scope: $scope,
				width: '100%'
			});
		}

		openDashboard.viewDefectDetail = function (id) {
			$scope.answerId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/inspection/tmpl/defect-detail.html',
				controller: 'DefectDetailCtrl',
				controllerAs: 'defectDetail',
				scope: $scope
			});
		}

		openDashboard.viewNCList = function (factoryId) {
			$scope.factoryId = factoryId;
			$scope.fromDate = getFromDateAndTillDate(1);
			$scope.tillDate = getFromDateAndTillDate(2);
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/organization-admin/tmpl/report-non-conformance-list.html',
				controller: 'ReportNonConformanceListCtrl',
				controllerAs: 'reportNonConformanceList',
				scope: $scope,
				width: '100%'
			});
		}

		openDashboard.viewNCDetail = function (id) {
			$scope.nonConformanceId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/non-conformance/tmpl/detail.html',
				controller: 'NonConformanceDetailCtrl',
				controllerAs: 'nonConformanceDetail',
				scope: $scope
			});
		}

		openDashboard.downloadLocationWisePPMReport = function () {
			/*			var canvas = $('#locationWisePPMReport').find('canvas');
						var dataURL = canvas.get(0).toDataURL();
						var level = openDashboard.locationWisePPM.level;
						var fileName = 'blank';
						if(level === 'factory') {
							fileName = 'LocationWisePPMReport';
						} else if(level === 'product') {
							fileName = 'FactoryProductReport';
						} else if(level === 'defect') {
							fileName = 'ProductDefectReport';
						}
						UtilsService.download(dataURL, fileName);*/
			CallRestApi.getRest('opendashboards?download=productDefectReport&start=0&length=100&factoryId=' + openDashboard.locationWisePPM.factoryId + "&productId=" + openDashboard.locationWisePPM.productId, function (response) {
				/*				var file = new Blob(response.data, {type: 'application/application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
								file.lastModified = new Date();
								file.name = name + '.' + format.trim().toLowerCase();				
							    
								var fileURL = $window.URL.createObjectURL(file);
								var a = angular.element("<a style='display: none;'/>").attr("href", fileURL).attr("download", file.name);
								angular.element(document.body).append(a);
								a[0].click();
								$window.URL.revokeObjectURL(fileURL);
								a.remove();*/

				/*				var link = document.createElement("a");
								link.setAttribute("href", "data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64," + response.data);
								link.setAttribute("href", "data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64," + response.data);
								link.setAttribute("download", "DefectReport.xlsx");
								document.body.appendChild(link);
								link.click(); */
			}, 'openDashboard');
		}

		openDashboard.downloadLocationWisePAReport = function () {
			var canvas = $('#locationWisePAReport').find('canvas');
			var dataURL = canvas.get(0).toDataURL();
			UtilsService.download(dataURL, 'LocationWisePAReport');
		}

		openDashboard.downloadLocationWiseCPKReport = function () {
			var canvas = $('#locationWiseCPKReport').find('canvas');
			var dataURL = canvas.get(0).toDataURL();
			UtilsService.download(dataURL, 'LocationWiseCPKReport');
		}

		openDashboard.downloadLocationWisePeopleReport = function () {
			var canvas = $('#locationWisePeopleReport').find('canvas');
			var dataURL = canvas.get(0).toDataURL();
			var level = openDashboard.locationWisePeople.level;
			var fileName = 'blank';
			if (level === 'factory') {
				var fileName = 'LocationWisePeopleReport';
			} else if (level === 'inspector') {
				var fileName = 'FactoryInspectorReport';
			}
			UtilsService.download(dataURL, fileName);
		}

		function getChartOptions(str) {
			var chartOptions = {
				title: {
					display: true,
					text: str
				},
				legend: {
					display: false
				},
				responsive: true,
				scales: {
					yAxes: [{
						ticks: {
							beginAtZero: true,
							minRotation: 30,
							callback: function(value, index, values) {
						        if (Math.floor(value) === value) {
						            return value;
						        }
						    }
						}
					}],
					xAxes: [{
						ticks: {
							autoSkip: false
						}
					}]
				},
				tooltips: {
					enabled: false,
					mode: 'index',
					intersect: false,
				},
				"hover": {
					"animationDuration": 0
				},
				"animation": {
					"duration": 1,
					"onComplete": function () {
						var chartInstance = this.chart,
							ctx = chartInstance.ctx;

						ctx.font = Chart.helpers.fontString(Chart.defaults.global.defaultFontSize, Chart.defaults.global.defaultFontStyle, Chart.defaults.global.defaultFontFamily);
						ctx.textAlign = 'center';
						ctx.textBaseline = 'bottom';

						this.data.datasets.forEach(function (dataset, i) {
							var meta = chartInstance.controller.getDatasetMeta(i);
							meta.data.forEach(function (bar, index) {
								var data = dataset.data[index];
								ctx.fillText(data, bar._model.x, parseInt(bar._model.y));
							});
						});
					}
				}
			};
			return chartOptions;
		}

		function getParetoChartOptions(str) {
			var chartOptions = {
				title: {
					display: true,
					text: str
				},
				legend: {
					display: false
				},
				responsive: true,
				scales: {
					yAxes: [{
						id: 'y-axis-1',
						position: 'right',
						ticks: {
							beginAtZero: true,
							min: 0,
							max: 100,
							callback: function(value, index, values) {
						        if (Math.floor(value) === value) {
						            return value + '%';
						        }
						    }
						}
					}, {
						id: 'y-axis-2',
						ticks: {
							beginAtZero: true,
							min: 0,
							callback: function(value, index, values) {
						        if (Math.floor(value) === value) {
						            return value;
						        }
						    }
						}
					}],
					xAxes: [{
						ticks: {
							autoSkip: false
						}
					}]
				},
				tooltips: {
					enabled: true,
					mode: 'index',
					intersect: false,
				}
			};
			return chartOptions;
		}

		function getPieChartOptions(str) {
			var chartOptions = {
				title: {
					display: true,
					text: str
				},
				legend: {
					display: false
				},
				responsive: true,
				tooltips: {
					mode: 'point'
				}
			};
			return chartOptions;
		}
		
		function getRandomColor() {
		    var letters = '0123456789ABCDEF'.split('');
		    var color = '#';
		    for (var i = 0; i < 6; i++ ) {
		        color += letters[Math.floor(Math.random() * 16)];
		    }
		    return color;
		}
		
		function getRandomColorArray(length) {
			var colors = [];
			for(i = 0; i < length; i++)
				colors.push(getRandomColor());
			return colors;
		}

		openDashboard.expandChart = function (chart) {
			if (chart == openDashboard.expandedChart)
				openDashboard.expandedChart = '';
			else
				openDashboard.expandedChart = chart;
		}

	});
