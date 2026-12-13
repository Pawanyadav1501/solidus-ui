angular.module('Solidus.OrganizationAdmin').controller('OrganizationAdminDashboardCtrl',
	function($rootScope, $scope, CallRestApi, ngDialog, UtilsService, $filter, $window, $location, ENVIRONMENT_TYPE, USER_ROLE) {

		var organizationAdminDashboard = this;

		organizationAdminDashboard.dashboard = {};
		organizationAdminDashboard.locationWisePPM = { data: [], options: {}, factoryId: 0 };
		organizationAdminDashboard.locationWisePA = {
			data: [], options: {}, factoryId: 0,
			isProcessAuditWiseTrendShow: false, isProcessAuditParetoShow: false, isPAStageWisePeopleShow: false, isPAPeopleWisePerformanceTrendShow: false
		};
		organizationAdminDashboard.locationWiseCpk = { data: [], options: {}, factoryId: 0, processStageReports: [], zValueLimit: null, cpkValueLimit: null };
		organizationAdminDashboard.productWiseTrand = {};
		organizationAdminDashboard.processAuditWiseTrend = {};
		organizationAdminDashboard.processAuditPareto = {};
		organizationAdminDashboard.stageWisePeople = {};
		organizationAdminDashboard.stageWisePeoplePA = {};
		organizationAdminDashboard.defectPareto = {};
		organizationAdminDashboard.operatorWaisePerformanceTrand = {};
		organizationAdminDashboard.inspectorWisePerformanceTrand = {};
		organizationAdminDashboard.peopleWisePerformanceTrendPA = {};
		organizationAdminDashboard.locationWisePeople = { data: [], options: {} };
		organizationAdminDashboard.processAuditCalendar = {};
		//organizationAdminDashboard.processAuditCalendar.processAuditDates = [];
		organizationAdminDashboard.factory = {};
		organizationAdminDashboard.maxDate = new Date();
		organizationAdminDashboard.productId = 0;
		organizationAdminDashboard.productName = '';
		organizationAdminDashboard.auditAreaId = 0;
		organizationAdminDashboard.auditAreaName = '';
		organizationAdminDashboard.fromDate = null;
		organizationAdminDashboard.tillDate = null;
		organizationAdminDashboard.date = null;
		organizationAdminDashboard.isProductWiseTrandReportShow = false;
		organizationAdminDashboard.isDefectParetoShow = false;
		organizationAdminDashboard.isStageWisePeopleShow = false;
		organizationAdminDashboard.isOperatorWaisePerformanceTrandShow = false;
		organizationAdminDashboard.isInspectorWisePerformanceTrandShow = false;
		organizationAdminDashboard.expandedChart = '';
		organizationAdminDashboard.activeTab = 0;
		organizationAdminDashboard.showDefectCategory = 'Critical';

		organizationAdminDashboard.defects = [];
		organizationAdminDashboard.loadDashboardCharts = false;
		//organizationAdminDashboard.processAuditCalendar.processAuditDates = [];

		organizationAdminDashboard.spotBuyReports = {
			statusWise: { data: [], options: {} }, starCommodityWise: { data: [], options: {} },
			partCategoryWise: { data: [], options: {} }, distributorWise: { data: [], options: {} },
			defectWiseRejections: { data: [], options: {} }, distributorPerformances: { data: [], options: {} },
			supplierWiseRejections: { data: [], options: {} }, commodityWiseReports: [], rejectionReports: []
		};
		organizationAdminDashboard.iqcReports = {
			spotBuyCounts: { data: [], options: {} }, rejectionReports: { data: [], options: {} },
			selectedOrigin: null, originWiseReports: [], weekWiseReports: []
		};
		organizationAdminDashboard.origins = [{ value: null, label: 'Select Origin' }, { value: 'IQC', label: 'IQC' }, { value: 'Firewall', label: 'Firewall' },
		{ value: 'Purging', label: 'Purging' }, { value: 'DPMi', label: 'DPMi' }, { value: 'SpotBuy', label: 'SpotBuy' }];
		organizationAdminDashboard.colors = {
			danger: window.chartColors.danger, success: window.chartColors.success,
			vtvRcvdQty1: 'rgb(244, 148, 81)', vtvRcvdQty2: 'rgb(255, 199, 0)', vtvRejQty: 'rgb(0, 71, 83)',
			vtvDefectQty: 'rgb(107, 188, 192)', vtvIncomingQty: 'rgb(241, 121, 37)', vtvSupplierQty: 'rgb(0, 162, 255)'
		};
		organizationAdminDashboard.finReports = {
			quantity: { data: [], options: {} }, commodityWiseQuantity: { data: [], options: {} },
			commodityWisePpm: { data: [], options: {} }, defectCounts: { data: [], options: {}, selectedSubCategory: { id: null } },
			faultTypeWiseQuantity: { data: [], options: {} }, supplierWiseQuantity: { data: [], options: {} },
			selectedSubCategory: { id: null }, selectedLob: '', importQuantities: [],
			selectedDistributors: [], selectedFinType: ''
		};
		organizationAdminDashboard.subCategories = [];
		organizationAdminDashboard.distributors = [];

		var date = new Date(), y = date.getFullYear();
		organizationAdminDashboard.years = [{ value: '', label: 'Select Year' }, { value: y, label: y }, { value: y - 1, label: y - 1 }];
		organizationAdminDashboard.year = y;
		organizationAdminDashboard.month = '' + (new Date().getMonth() + 1);

		organizationAdminDashboard.chartOptions = {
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

		organizationAdminDashboard.datePickerOptions = {
			singleDatePicker: false,
			locale: { format: 'DD-MM-YYYY' },
			'show.daterangepicker': function(ev, picker) {
			}
		};

		organizationAdminDashboard.clearFilter = function(evt) {
			organizationAdminDashboard.date = null;
			organizationAdminDashboard.month = '' + (new Date().getMonth() + 1);
			var date = new Date(), y = date.getFullYear();
			organizationAdminDashboard.year = y;
			loadDashboardData();
		}

		organizationAdminDashboard.applyFilter = function(evt) {
			loadDashboardData();
		}

		organizationAdminDashboard.isSpotBuyReports = UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.itbu || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vadodara;
		organizationAdminDashboard.isIQCReports = !organizationAdminDashboard.isSpotBuyReports;
		var isSingleFactoryDashboard = UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.philippines || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand;
		organizationAdminDashboard.isFactoryLevelDashboard = false;
		if (UtilsService.getCurrentUserRole() === USER_ROLE.organizationadmin) {
			if (isSingleFactoryDashboard) {
				if ($rootScope.factory) {
					loadDashboardData();
				} else {
					CallRestApi.getRest('factories?start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function(response) {
						var factories = [];
						angular.forEach(response.data.data, function(factory, index) {
							factories.push({ id: factory.id, name: factory.name });
						});
						if (factories.length > 0)
							$rootScope.factory = factories[0];
						$rootScope.factories = factories;
						if ($rootScope.factory)
							loadDashboardData();
					}, 'organizationAdminDashboard');
				}
			} else
				loadDashboardData();
		} else {
			organizationAdminDashboard.isFactoryLevelDashboard = true;
			organizationAdminDashboard.activeTab = 1;
			if (isSingleFactoryDashboard) {
				CallRestApi.getRest('factories?get=factory&start=0&length=100', function(response) {
					$rootScope.factory = response.data;
					loadDashboardData();
				}, 'organizationAdminDashboard');
			} else
				loadDashboardData();
		}

		function loadDashboardData() {
			$rootScope.errors = [];
			organizationAdminDashboard.isProductWiseTrandReportShow = false;
			organizationAdminDashboard.isDefectParetoShow = false;
			organizationAdminDashboard.isStageWisePeopleShow = false;
			organizationAdminDashboard.isOperatorWaisePerformanceTrandShow = false;
			organizationAdminDashboard.isInspectorWisePerformanceTrandShow = false;
			organizationAdminDashboard.locationWisePA.isProcessAuditWiseTrendShow = false;
			organizationAdminDashboard.locationWisePA.isProcessAuditParetoShow = false;
			organizationAdminDashboard.locationWisePA.isPAStageWisePeopleShow = false;
			organizationAdminDashboard.locationWisePA.isPAPeopleWisePerformanceTrendShow = false;
			organizationAdminDashboard.loadDashboardCharts = false;
			organizationAdminDashboard.locationWisePPM.factoryId = 0;
			organizationAdminDashboard.locationWisePA.factoryId = 0;
			organizationAdminDashboard.locationWiseCpk.factoryId = 0;
			organizationAdminDashboard.locationWiseCpk.zValueLimit = null;
			organizationAdminDashboard.locationWiseCpk.cpkValueLimit = null;

			var url = 'organizationadmindashboards?get=ppmTrends&start=0&length=100';
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function(response) {
				organizationAdminDashboard.loadDashboardCharts = true;
				organizationAdminDashboard.dashboard.ppmTrands = response.data.ppmTrands;
				organizationAdminDashboard.dashboard.processAuditCompliances = response.data.processAuditCompliances;

				var locationWisePPMLabels = [];
				var locationWisePPMDatas = [];
				angular.forEach(organizationAdminDashboard.dashboard.ppmTrands, function(value, index) {
					if ($rootScope.factory) {
						if ($rootScope.factory.id === value.factoryId) {
							locationWisePPMLabels.push(value.factoryName);
							locationWisePPMDatas.push(value.value.toFixed(0));
						}
					} else {
						locationWisePPMLabels.push(value.factoryName);
						locationWisePPMDatas.push(value.value.toFixed(0));
					}
				});
				organizationAdminDashboard.locationWisePPM.options = getChartOptions('Manufacturing defect status by location (PPM)');
				organizationAdminDashboard.locationWisePPM.data = {
					labels: locationWisePPMLabels,
					datasets: [{
						label: 'Value',
						backgroundColor: getRandomColorArray(locationWisePPMDatas.length),
						data: locationWisePPMDatas
					}]
				};

				var locationWisePALabels = [];
				var locationWisePADatas = [];

				angular.forEach(organizationAdminDashboard.dashboard.processAuditCompliances, function(value, index) {
					if ($rootScope.factory) {
						if ($rootScope.factory.id === value.factoryId) {
							locationWisePALabels.push(value.factoryName);
							locationWisePADatas.push($filter('customNumber')(value.value, 2));
						}
					} else {
						locationWisePALabels.push(value.factoryName);
						locationWisePADatas.push($filter('customNumber')(value.value, 2));
					}
				});
				organizationAdminDashboard.locationWisePA.options = getChartOptions('Location wise process audit compliance');
				organizationAdminDashboard.locationWisePA.data = {
					labels: locationWisePALabels,
					datasets: [{
						label: 'Products',
						backgroundColor: getRandomColorArray(locationWisePADatas.length),
						data: locationWisePADatas
					}]
				};

				if ($rootScope.factory)
					loadDashboardFactoryWise($rootScope.factory.id, $rootScope.factory.name, 1);

			}, 'organizationAdminDashboard');

			if (!organizationAdminDashboard.isFactoryLevelDashboard) {
				var url = 'organizationadmindashboards?get=overAll&start=0&length=100';
				url = patchFromDateAndTillDateInURL(url);
				CallRestApi.getRest(url, function(response) {
					organizationAdminDashboard.dashboard.factoryWiseDefects = response.data.factoryWiseDefects;
					organizationAdminDashboard.dashboard.factoryWiseNCs = response.data.factoryWiseNCs;
				}, 'organizationAdminDashboard');

				CallRestApi.getRest('stagecategories?start=0&length=100', function(response) {
					var stageCategories = response.data.data;
					organizationAdminDashboard.dashboard.stageCategoryDefectsList = [];
					angular.forEach(stageCategories, function(value, index) {
						organizationAdminDashboard.dashboard.stageCategoryDefectsList.push({ id: value.id, stageCategoryName: value.name });
					});
					angular.forEach(organizationAdminDashboard.dashboard.stageCategoryDefectsList, function(value, index) {
						var url = 'organizationadmindashboards?getBy=stageCategory&start=0&length=100&stageCategoryId=' + value.id;
						url = patchFromDateAndTillDateInURL(url);
						CallRestApi.getRest(url, function(response) {
							value.defects = response.data.defects;
						}, 'organizationAdminDashboard');
					});
				}, 'organizationAdminDashboard');
			}

			var url = 'organizationadmindashboards?get=spcReports&start=0&length=100';
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function(response) {
				organizationAdminDashboard.loadDashboardCharts = true;
				organizationAdminDashboard.dashboard.zValues = response.data.zValues;
				organizationAdminDashboard.dashboard.cpkValues = response.data.cpkValues;

				var locationWiseCPKLabels = [];
				var locationWiseCPKDatas = [];
				angular.forEach(organizationAdminDashboard.dashboard.cpkValues, function(value, index) {
					if ($rootScope.factory) {
						if ($rootScope.factory.id === value.factoryId) {
							locationWiseCPKLabels.push(value.factoryName);
							locationWiseCPKDatas.push($filter('customNumber')(value.value, 2));
						}
					} else {
						locationWiseCPKLabels.push(value.factoryName);
						locationWiseCPKDatas.push($filter('customNumber')(value.value, 2));
					}
				});
				organizationAdminDashboard.locationWiseCpk.options = getChartOptions('Factory wise CPK Values');
				organizationAdminDashboard.locationWiseCpk.data = {
					labels: locationWiseCPKLabels,
					datasets: [{
						label: 'Products',
						backgroundColor: getRandomColorArray(locationWiseCPKDatas.length),
						data: locationWiseCPKDatas
					}]
				};

				if ($rootScope.factory)
					loadDashboardFactoryWise($rootScope.factory.id, $rootScope.factory.name, 2);

			}, 'organizationAdminDashboard');

			/*	organizationAdminDashboard.processAuditCalendar.options = {
					maxMode: 'day',
					showWeeks: false,
					minDate: getFromDateAndTillDate(1),
					maxDate: getFromDateAndTillDate(2),
					beforeShowMonth: false,
					customClass: getDayClass
				}
	
				var urlDate = 'reports?find=processAuditCalendar&start=0&length=100';
				urlDate = patchFromDateAndTillDateInURL(urlDate);
				CallRestApi.getRest(urlDate, function (response) {
					organizationAdminDashboard.processAuditCalendar.processAuditDates = [];
	
					angular.forEach(response.data.holidays, function (value, index) {
						var date = new Date(value.date);
						organizationAdminDashboard.processAuditCalendar.processAuditDates.push({
							date: new Date(date.getTime() + date.getTimezoneOffset() * 60 * 1000),
							cssClass: 'cal-holiday'
						});
					});
					angular.forEach(response.data.completes, function (value, index) {
						var date = new Date(value.date);
						organizationAdminDashboard.processAuditCalendar.processAuditDates.push({
							date: new Date(date.getTime() + date.getTimezoneOffset() * 60 * 1000),
							cssClass: 'cal-done'
						});
					});
					angular.forEach(response.data.incompletes, function (value, index) {
						var date = new Date(value.date);
						organizationAdminDashboard.processAuditCalendar.processAuditDates.push({
							date: new Date(date.getTime() + date.getTimezoneOffset() * 60 * 1000),
							cssClass: 'cal-incomplete'
						});
					});
	
					for (var d = getFromDateAndTillDate(1); d <= getFromDateAndTillDate(2); d.setDate(d.getDate() + 1)) {
						if (d.getDay() != 0) {
							var found = false;
							angular.forEach(organizationAdminDashboard.processAuditCalendar.processAuditDates, function (processAuditDate, index) {
								if (processAuditDate.date.getTime() === d.getTime())
									found = true;
							});
							if (!found) {
								organizationAdminDashboard.processAuditCalendar.processAuditDates.push({
									date: new Date(d),
									cssClass: 'cal-not-done'
								});
							}
						}
					}
					organizationAdminDashboard.processAuditCalendar.data = getFromDateAndTillDate(1);
	
				}, 'organizationAdminDashboard'); */

			if (!isSingleFactoryDashboard) {
				var url = 'reports?find=productTrends&start=0&length=100';
				url = patchFromDateAndTillDateInURL(url);

				CallRestApi.getRest(url, function(response) {
					organizationAdminDashboard.productWiseTrand.products = response.data;

					organizationAdminDashboard.productWiseTrand.options = getChartOptions('Production input quantity by model (top10)');
					var itemNames = [];
					var itemValues = [];
					angular.forEach(response.data, function(value, index) {
						itemNames.push(value.modelNumber);
						itemValues.push($filter('customNumber')(value.value, 2));
					});
					organizationAdminDashboard.productWiseTrand.data = {
						labels: itemNames,
						datasets: [{
							label: 'Products',
							backgroundColor: getRandomColorArray(itemValues.length),
							data: itemValues
						}]
					};
					organizationAdminDashboard.isProductWiseTrandReportShow = true;

				}, 'organizationAdminDashboard');


				var url = 'reports?find=defectParetos&start=0&length=100';
				url = patchFromDateAndTillDateInURL(url);
				CallRestApi.getRest(url, function(response) {

					organizationAdminDashboard.defectPareto.options = getParetoChartOptions('Pareto analysis');

					var itemNames = [];
					var itemValues = [];
					var lineItemValues = [];
					angular.forEach(response.data, function(value, index) {
						itemNames.push(value.name);
						itemValues.push(value.value);
						lineItemValues.push(value.lineValue);
					});
					organizationAdminDashboard.defectPareto.data = {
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
					organizationAdminDashboard.isDefectParetoShow = true;
				}, 'organizationAdminDashboard');

				var url = 'reports?find=stageWiseDefects&start=0&length=100';
				url = patchFromDateAndTillDateInURL(url);
				CallRestApi.getRest(url, function(response) {

					organizationAdminDashboard.stageWisePeople.options = getPieChartOptions('Stage Wise Trends');
					var itemNames = [];
					var itemValues = [];
					angular.forEach(response.data, function(value, index) {
						itemNames.push(value.name);
						itemValues.push(value.value);
					});
					organizationAdminDashboard.stageWisePeople.data = {
						labels: itemNames,
						datasets: [{
							label: 'Stages',
							backgroundColor: getRandomColorArray(itemValues.length),
							data: itemValues
						}]
					};
					organizationAdminDashboard.isStageWisePeopleShow = true;
				}, 'organizationAdminDashboard');

				var url = 'reports?find=peopleReport&start=0&length=100';
				url = patchFromDateAndTillDateInURL(url);
				CallRestApi.getRest(url, function(response) {
					organizationAdminDashboard.operatorWaisePerformanceTrand.options = getChartOptions('Performance status by operator');

					var itemNames = [];
					var itemValues = [];
					var lineItemValues = [];
					angular.forEach(response.data, function(value, index) {
						itemNames.push(value.inspectorName);
						itemValues.push(value.value);
					});
					organizationAdminDashboard.operatorWaisePerformanceTrand.data = {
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
					organizationAdminDashboard.isOperatorWaisePerformanceTrandShow = true;
				}, 'organizationAdminDashboard');

				var url = 'reports?find=inspectorReport&start=0&length=100';
				url = patchFromDateAndTillDateInURL(url);
				CallRestApi.getRest(url, function(response) {
					organizationAdminDashboard.inspectorWisePerformanceTrand.options = getChartOptions('Performance status by inspector');

					var itemNames = [];
					var itemValues = [];
					angular.forEach(response.data, function(value, index) {
						itemNames.push(value.inspectorName);
						itemValues.push(value.value);
					});
					organizationAdminDashboard.inspectorWisePerformanceTrand.data = {
						labels: itemNames,
						datasets: [{
							label: 'Defects',
							backgroundColor: getRandomColorArray(itemValues.length),
							data: itemValues
						}]
					};
					organizationAdminDashboard.isInspectorWisePerformanceTrandShow = true;
				}, 'organizationAdminDashboard');

				var url = 'reports?find=defcetReport&start=0&length=100';
				url = patchFromDateAndTillDateInURL(url);
				CallRestApi.getRest(url, function(response) {
					organizationAdminDashboard.defects = response.data;
					organizationAdminDashboard.isDefectParetoShow = true;
				}, 'organizationAdminDashboard');



				organizationAdminDashboard.processAuditWiseTrend.options = getChartOptions('Process Audit Trends');
				var itemNames = [];
				var itemValues = [];
				organizationAdminDashboard.processAuditWiseTrend.data = {
					labels: itemNames,
					datasets: [{
						label: 'Process Audits',
						backgroundColor: getRandomColorArray(itemValues.length),
						data: itemValues
					}]
				};
				organizationAdminDashboard.locationWisePA.isProcessAuditWiseTrendShow = false;



				organizationAdminDashboard.processAuditPareto.options = getParetoChartOptions('Pareto analysis');
				var itemNames = [];
				var itemValues = [];
				var lineItemValues = [];
				organizationAdminDashboard.processAuditPareto.data = {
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
				organizationAdminDashboard.locationWisePA.isProcessAuditParetoShow = false;



				organizationAdminDashboard.stageWisePeoplePA.options = getPieChartOptions('Stage Wise Trends');
				var itemNames = [];
				var itemValues = [];
				organizationAdminDashboard.stageWisePeoplePA.data = {
					labels: itemNames,
					datasets: [{
						label: 'Stages',
						backgroundColor: getRandomColorArray(itemValues.length),
						data: itemValues
					}]
				};
				organizationAdminDashboard.locationWisePA.isPAStageWisePeopleShow = false;



				organizationAdminDashboard.peopleWisePerformanceTrendPA.options = getChartOptions('Total no of audits completed by person');
				var itemNames = [];
				var itemValues = [];
				var lineItemValues = [];
				organizationAdminDashboard.peopleWisePerformanceTrendPA.data = {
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
				organizationAdminDashboard.locationWisePA.isPAPeopleWisePerformanceTrendShow = false;

				organizationAdminDashboard.nonConformanceReports = [];
			}

			if (organizationAdminDashboard.isIQCReports)
				loadOriginWiseSpotBuyReports();

			if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) {
				CallRestApi.getRest('spotbuysubcategories?type=IQC&start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function(response) {
					organizationAdminDashboard.subCategories = [{ id: null, name: 'Select Commodity' }];
					angular.forEach(response.data.data, function(value, index) {
						organizationAdminDashboard.subCategories.push(value);
					});
				}, 'organizationAdminDashboard');
				CallRestApi.getRest('distributors?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function(response) {
					angular.forEach(response.data.data, function(value, index) {
						if (value.supplierCode)
							value.name += ' - ' + value.supplierCode;
						organizationAdminDashboard.distributors.push(value);
					});
				}, 'organizationAdminDashboard');
				loadFinReports();
			}

			//organizationAdminDashboard.processAuditCalendar.data = getFromDateAndTillDate(1);

			setTimeout(function() {
				var uibLeftArray = document.getElementsByClassName('uib-left');
				if (uibLeftArray.length > 0) {
					var uibLeft = uibLeftArray[0];
					uibLeft.setAttribute('disabled', 'disabled');
				}

				var startDate = getFromDateAndTillDate(1), startDateYear = startDate.getFullYear(), startDateMonth = startDate.getMonth();
				var endDate = getFromDateAndTillDate(2), endDateYear = endDate.getFullYear(), endDateMonth = endDate.getMonth();

				var uibRightArray = document.getElementsByClassName('uib-right');
				if (uibRightArray.length > 0) {
					var uibRight = uibRightArray[0];
					if (startDateYear < endDateYear)
						uibRight.removeAttribute('disabled');
					else if (startDateMonth < endDateMonth)
						uibRight.removeAttribute('disabled');
					else
						uibRight.setAttribute('disabled', 'disabled');
				}
			}, 300);

			if (organizationAdminDashboard.isSpotBuyReports) {
				var url = 'organizationadmindashboards?getSpotBuyDashboard&start=0&length=100';
				url = patchFromDateAndTillDateInURL(url);
				CallRestApi.getRest(url, function(response) {

					organizationAdminDashboard.loadDashboardCharts = true;

					var spotBuyReports = response.data;

					var total = { name: 'Total', value: 0, acceptedCount: 0, rejectedCount: 0 };
					angular.forEach(spotBuyReports.commodityWiseReports, function(value, index) {
						total.value += value.value;
						total.acceptedCount += value.acceptedCount;
						total.rejectedCount += value.rejectedCount;
					});
					spotBuyReports.commodityWiseReports.push(total);
					organizationAdminDashboard.spotBuyReports.commodityWiseReports = spotBuyReports.commodityWiseReports;
					organizationAdminDashboard.spotBuyReports.rejectionReports = spotBuyReports.rejectionReports;


					var total = { name: 'Total', value: 0, acceptedCount: 0, rejectedCount: 0 };
					angular.forEach(spotBuyReports.statusWise, function(value, index) {
						total.value += value.value;
						total.acceptedCount += value.acceptedCount;
						total.rejectedCount += value.rejectedCount;
					});
					spotBuyReports.statusWise.splice(0, 0, total);
					patchStatusReportValues(organizationAdminDashboard.spotBuyReports.statusWise, spotBuyReports.statusWise,
						getStackedChartOptions('Spot Buy Inspection Status'));

					patchPieReportValues(organizationAdminDashboard.spotBuyReports.starCommodityWise, spotBuyReports.starCommodityWise,
						'Star Commodity Wise');

					patchPieReportValues(organizationAdminDashboard.spotBuyReports.partCategoryWise, spotBuyReports.partCategoryWise,
						'Part Category Wise');

					patchStatusReportValues(organizationAdminDashboard.spotBuyReports.distributorWise, spotBuyReports.distributorWise,
						getParallelBarChartOptions('Distributor Wise'));

					patchReportValues(organizationAdminDashboard.spotBuyReports.defectWiseRejections, spotBuyReports.defectWiseRejections,
						'Rejection Criteria');

					patchPieReportValues(organizationAdminDashboard.spotBuyReports.supplierWiseRejections, spotBuyReports.supplierWiseRejections,
						'Rejection: Supplier Wise');

					patchLineReportValues(organizationAdminDashboard.spotBuyReports.distributorPerformances, spotBuyReports.distributorPerformances,
						getParallelBarChartOptions('Distributor Performances'));

				}, 'organizationAdminDashboard');
			}

		}

		function patchPieReportValues(model, values, title) {
			var labels = [];
			var datas = [];
			angular.forEach(values, function(value, index) {
				labels.push(value.name + ', ' + value.percentage + '%');
				datas.push(value.value);
			});
			model.options = getLabeledPieChartOptions(title);
			model.data = {
				labels: labels,
				datasets: [{
					label: 'Value',
					backgroundColor: getRandomColorArray(datas.length),
					data: datas
				}]
			};
		}

		function patchStatusReportValues(model, values, options) {
			var labels = [];
			var datas = { accepted: [], rejected: [] };
			angular.forEach(values, function(value, index) {
				labels.push(value.name);
				datas.accepted.push(value.acceptedCount);
				datas.rejected.push(value.rejectedCount);
			});
			model.options = options;
			model.data = {
				labels: labels,
				datasets: [{
					label: 'Accepted',
					backgroundColor: organizationAdminDashboard.colors.success,
					data: datas.accepted
				}, {
					label: 'Rejected',
					backgroundColor: organizationAdminDashboard.colors.danger,
					data: datas.rejected
				}]
			};
		}

		function patchReportValues(model, values, title) {
			var labels = [];
			var datas = [];
			angular.forEach(values, function(value, index) {
				labels.push(value.name);
				datas.push(value.value);
			});
			model.responseData = values;
			model.options = getHorizontalBarChartOptions(title, true);
			model.data = {
				labels: labels,
				datasets: [{
					label: 'Value',
					backgroundColor: getRandomColorArray(datas.length),
					data: datas
				}]
			};
		}

		function patchLineReportValues(model, performances, options) {

			var distributors = [];
			angular.forEach(performances, function(performance, index) {
				angular.forEach(performance.values, function(value, index) {
					var found = false;
					angular.forEach(distributors, function(distributor, index) {
						if (value.name === distributor.label && !found)
							found = true;
					});
					if (!found) {
						var color = getRandomColor();
						distributors.push({ label: value.name, backgroundColor: color, borderColor: color, data: [], fill: false });
					}
				});
			});

			var labels = [];
			angular.forEach(performances, function(performance, index) {
				labels.push(performance.name);
				angular.forEach(distributors, function(distributor, index) {
					var dataValue = null;
					angular.forEach(performance.values, function(value, index) {
						if (value.name === distributor.label)
							dataValue = value.percentage;
					});
					distributor.data.push(dataValue);
				});
			});

			model.options = options;
			model.data = {
				labels: labels,
				datasets: distributors
			};
		}


		organizationAdminDashboard.loadOriginWiseSpotBuyReports = function() { loadOriginWiseSpotBuyReports(); }
		function loadOriginWiseSpotBuyReports() {

			organizationAdminDashboard.iqcReports.spotBuyCounts.options = getChartOptions('');
			organizationAdminDashboard.iqcReports.spotBuyCounts.data = {};
			organizationAdminDashboard.iqcReports.weekWiseReports = [];
			var chartUrl = 'reports?getInspectionTypeWiseSpotBuys&start=0&length=100';
			var reportUrl = 'reports?getOriginWiseSpotBuyReports&start=0&length=100';
			if (organizationAdminDashboard.iqcReports.selectedOrigin) {
				chartUrl += '&origin=' + organizationAdminDashboard.iqcReports.selectedOrigin;
				reportUrl += '&origin=' + organizationAdminDashboard.iqcReports.selectedOrigin;
			}
			chartUrl = patchFromDateAndTillDateInURL(chartUrl);
			reportUrl = patchFromDateAndTillDateInURL(reportUrl);

			CallRestApi.getRest(chartUrl, function(response) {
				var spotBuyCountsLabels = [];
				var spotBuyCountsDatas = [];
				var total = 0;
				angular.forEach(response.data, function(value, index) {
					spotBuyCountsLabels.push(value.name);
					spotBuyCountsDatas.push(value.value);
					total += value.value;
				});
				if (total > 0) {
					spotBuyCountsLabels.push('Parts Inspected');
					spotBuyCountsDatas.push(total);
				}

				var title = 'Inspection Result';
				if (organizationAdminDashboard.iqcReports.selectedOrigin)
					title += ' - ' + organizationAdminDashboard.iqcReports.selectedOrigin;

				organizationAdminDashboard.iqcReports.spotBuyCounts.options = getChartOptions(title);
				organizationAdminDashboard.iqcReports.spotBuyCounts.data = {
					labels: spotBuyCountsLabels,
					datasets: [{
						label: 'Value',
						backgroundColor: getRandomColorArray(spotBuyCountsDatas.length),
						data: spotBuyCountsDatas
					}]
				};
			}, 'organizationAdminDashboard');

			CallRestApi.getRest(reportUrl, function(response) {
				angular.forEach(response.data, function(value, index) {
					value.totalCount = value.rejectedCount + value.acceptedCount;
					value.rejectionRate = value.totalCount > 0 ? $filter('customNumber')(value.rejectedCount / value.totalCount * 100, 0) + '%' : '%';
					value.acceptanceRate = value.totalCount > 0 ? $filter('customNumber')(value.acceptedCount / value.totalCount * 100, 0) + '%' : '%';
					value.ppm = value.totalCount > 0 ? $filter('customNumber')(value.quantityRejected / value.value * 1000000, 0) : 0;
				});
				organizationAdminDashboard.iqcReports.originWiseReports = response.data;

				var rejectionReportsLabels = [];
				var rejectionReportsDatas = [];
				var total = 0;
				angular.forEach(response.data, function(value, index) {
					rejectionReportsLabels.push(value.name);
					rejectionReportsDatas.push(parseFloat(value.rejectionRate));
					total += parseFloat(value.rejectionRate);
				});
				if (total > 0) {
					rejectionReportsLabels.push('YTD');
					rejectionReportsDatas.push(parseFloat((total / response.data.length).toFixed(2)));
				}

				var title = 'Lot Rejection Rate';
				if (organizationAdminDashboard.iqcReports.selectedOrigin)
					title += ' - ' + organizationAdminDashboard.iqcReports.selectedOrigin;

				organizationAdminDashboard.iqcReports.rejectionReports.options = getChartOptions(title, true);
				organizationAdminDashboard.iqcReports.rejectionReports.data = {
					labels: rejectionReportsLabels,
					datasets: [{
						label: 'Value',
						backgroundColor: getRandomColorArray(rejectionReportsDatas.length),
						data: rejectionReportsDatas
					}]
				};
			}, 'organizationAdminDashboard');
		}


		organizationAdminDashboard.loadWeekWiseSpotBuyReports = function(week, rejectedCount) {
			if (rejectedCount <= 0)
				return;
			organizationAdminDashboard.week = week;
			var url = 'reports?getWeekWiseSpotBuyReports&week=' + week + '&start=0&length=100';
			if (organizationAdminDashboard.iqcReports.selectedOrigin)
				url += '&origin=' + organizationAdminDashboard.iqcReports.selectedOrigin;
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function(response) {
				if (response.data.length > 0) {
					var total = { name: 'Total', value: 0, totalCount: 0, acceptedCount: 0, rejectedCount: 0 };
					angular.forEach(response.data, function(value, index) {
						value.totalCount = value.rejectedCount + value.acceptedCount;
						value.rejectionRate = value.totalCount > 0 ? $filter('customNumber')(value.rejectedCount / value.totalCount * 100, 0) + '%' : '%';
						total.value += value.value;
						total.totalCount += value.totalCount;
						total.acceptedCount += value.acceptedCount;
						total.rejectedCount += value.rejectedCount;
					});
					total.rejectionRate = total.totalCount > 0 ? $filter('customNumber')(total.rejectedCount / total.totalCount * 100, 0) + '%' : '%';
					response.data.push(total);
				}
				organizationAdminDashboard.iqcReports.weekWiseReports = response.data;
			}, 'organizationAdminDashboard');
		}


		function loadDashboardDataByFactory(factoryId) {
			organizationAdminDashboard.defects = [];
			var url = 'reports?find=defectParetoByFactory&start=0&length=100&factoryId=' + factoryId;
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function(response) {

				organizationAdminDashboard.defectPareto.options = getParetoChartOptions('Pareto analysis - ' + organizationAdminDashboard.locationWisePPM.factoryName);

				var itemNames = [];
				var itemValues = [];
				var lineItemValues = [];
				angular.forEach(response.data, function(value, index) {
					itemNames.push(value.name);
					itemValues.push(value.value);
					lineItemValues.push(value.lineValue);
				});
				organizationAdminDashboard.defectPareto.data = {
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
				organizationAdminDashboard.isDefectParetoShow = true;
			}, 'organizationAdminDashboard');

			var url = 'reports?find=stageWaiseDefectByFactory&start=0&length=100&factoryId=' + factoryId;
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function(response) {

				organizationAdminDashboard.stageWisePeople.options = getPieChartOptions('Stage Wise Trends - ' + organizationAdminDashboard.locationWisePPM.factoryName);
				var itemNames = [];
				var itemValues = [];
				angular.forEach(response.data, function(value, index) {
					itemNames.push(value.name);
					itemValues.push(value.value);
				});
				organizationAdminDashboard.stageWisePeople.data = {
					labels: itemNames,
					datasets: [{
						label: 'Stages',
						backgroundColor: getRandomColorArray(itemValues.length),
						data: itemValues
					}]
				};
				organizationAdminDashboard.isStageWisePeopleShow = true;
			}, 'organizationAdminDashboard');

			var url = 'reports?find=factoryWaisePeopleReport&start=0&length=100&factoryId=' + factoryId;
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function(response) {
				organizationAdminDashboard.operatorWaisePerformanceTrand.options = getChartOptions('Performance status by operator - ' + organizationAdminDashboard.locationWisePPM.factoryName);

				var itemNames = [];
				var itemValues = [];
				angular.forEach(response.data, function(value, index) {
					itemNames.push(value.inspectorName);
					itemValues.push(value.value);
				});
				organizationAdminDashboard.operatorWaisePerformanceTrand.data = {
					labels: itemNames,
					datasets: [{
						label: 'Defects',
						backgroundColor: getRandomColorArray(itemValues.length),
						data: itemValues
					}]
				};
				organizationAdminDashboard.isOperatorWaisePerformanceTrandShow = true;
			}, 'organizationAdminDashboard');

			var url = 'reports?find=factoryWiseInspectorReport&start=0&length=100&factoryId=' + factoryId;
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function(response) {
				organizationAdminDashboard.inspectorWisePerformanceTrand.options = getChartOptions('Performance status by inspector - ' + organizationAdminDashboard.locationWisePPM.factoryName);

				var itemNames = [];
				var itemValues = [];
				angular.forEach(response.data, function(value, index) {
					itemNames.push(value.inspectorName);
					itemValues.push(value.value);
				});
				organizationAdminDashboard.inspectorWisePerformanceTrand.data = {
					labels: itemNames,
					datasets: [{
						label: 'Defects',
						backgroundColor: getRandomColorArray(itemValues.length),
						data: itemValues
					}]
				};
				organizationAdminDashboard.isInspectorWisePerformanceTrandShow = true;
			}, 'organizationAdminDashboard');

			var url = 'reports?find=factoryWaiseDefcetReport&start=0&length=100&factoryId=' + factoryId;
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function(response) {
				organizationAdminDashboard.defects = response.data;
				organizationAdminDashboard.isDefectParetoShow = true;
			}, 'organizationAdminDashboard');
		}

		function loadProcessAuditDashboardDataByFactory(factoryId) {
			var url = 'reports?find=nonConformanceParetoByFactory&start=0&length=100&factoryId=' + factoryId;
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function(response) {

				organizationAdminDashboard.processAuditPareto.options = getParetoChartOptions('Pareto analysis - ' + organizationAdminDashboard.locationWisePA.factoryName);

				var itemNames = [];
				var itemValues = [];
				var lineItemValues = [];
				angular.forEach(response.data, function(value, index) {
					itemNames.push(value.name);
					itemValues.push(value.value);
					lineItemValues.push(value.lineValue);
				});
				organizationAdminDashboard.processAuditPareto.data = {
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
				organizationAdminDashboard.locationWisePA.isProcessAuditParetoShow = true;
			}, 'organizationAdminDashboard');

			var url = 'reports?find=stageWaiseNonConformanceByFactory&start=0&length=100&factoryId=' + factoryId;
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function(response) {

				organizationAdminDashboard.stageWisePeoplePA.options = getPieChartOptions('Stage Wise Trends - ' + organizationAdminDashboard.locationWisePA.factoryName);
				var itemNames = [];
				var itemValues = [];
				angular.forEach(response.data, function(value, index) {
					itemNames.push(value.name);
					itemValues.push(value.value);
				});
				organizationAdminDashboard.stageWisePeoplePA.data = {
					labels: itemNames,
					datasets: [{
						label: 'Stages',
						backgroundColor: getRandomColorArray(itemValues.length),
						data: itemValues
					}]
				};
				organizationAdminDashboard.locationWisePA.isPAStageWisePeopleShow = true;
			}, 'organizationAdminDashboard');

			var url = 'reports?find=factoryWaiseNonConformancePeopleReport&start=0&length=100&factoryId=' + factoryId;
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function(response) {
				organizationAdminDashboard.peopleWisePerformanceTrendPA.options = getChartOptions('Total no of audits completed by person - ' + organizationAdminDashboard.locationWisePA.factoryName);

				var itemNames = [];
				var itemValues = [];
				angular.forEach(response.data, function(value, index) {
					itemNames.push(value.inspectorName);
					itemValues.push(value.value);
				});
				organizationAdminDashboard.peopleWisePerformanceTrendPA.data = {
					labels: itemNames,
					datasets: [{
						label: 'Defects',
						backgroundColor: getRandomColorArray(itemValues.length),
						data: itemValues
					}]
				};
				organizationAdminDashboard.locationWisePA.isPAPeopleWisePerformanceTrendShow = true;
			}, 'organizationAdminDashboard');

			var url = 'reports?find=factoryWaiseNonConformanceReport&start=0&length=100&factoryId=' + factoryId;
			url = patchFromDateAndTillDateInURL(url);
			CallRestApi.getRest(url, function(response) {
				organizationAdminDashboard.nonConformanceReports = response.data;
			}, 'organizationAdminDashboard');
		}


		organizationAdminDashboard.productWisePPMClick = function(evt) {
			organizationAdminDashboard.isDefectParetoShow = false;
			organizationAdminDashboard.isStageWisePeopleShow = false;
			organizationAdminDashboard.isOperatorWaisePerformanceTrandShow = false;
			organizationAdminDashboard.isInspectorWisePerformanceTrandShow = false;

			var product = organizationAdminDashboard.productWiseTrand.products[evt.element[0]._index];
			organizationAdminDashboard.productId = product.productId;
			organizationAdminDashboard.productName = product.productName;
			organizationAdminDashboard.locationWisePPM.productId = product.productId;
			organizationAdminDashboard.locationWisePPM.productName = product.productName;

			if (product.productId > 0 && organizationAdminDashboard.locationWisePPM.factoryId > 0) {
				var url = 'reports?find=defectParetoByFactoryAndProduct&start=0&length=100&factoryId=' + organizationAdminDashboard.locationWisePPM.factoryId + "&productId=" + product.productId;
				url = patchFromDateAndTillDateInURL(url);
				CallRestApi.getRest(url, function(response) {

					organizationAdminDashboard.defectPareto.options = getParetoChartOptions('Pareto analysis - ' + organizationAdminDashboard.locationWisePPM.factoryName + " - " + organizationAdminDashboard.productName);

					var itemNames = [];
					var itemValues = [];
					var lineItemValues = [];
					angular.forEach(response.data, function(value, index) {
						itemNames.push(value.name);
						itemValues.push(value.value);
						lineItemValues.push(value.lineValue);
					});
					organizationAdminDashboard.defectPareto.data = {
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
					organizationAdminDashboard.isDefectParetoShow = true;
				}, 'organizationAdminDashboard');

				organizationAdminDashboard.isStageWisePeopleShow = false;
				organizationAdminDashboard.isOperatorWaisePerformanceTrandShow = false;
				organizationAdminDashboard.isInspectorWisePerformanceTrandShow = false;

				if (organizationAdminDashboard.productId > 0 && organizationAdminDashboard.locationWisePPM.factoryId > 0) {
					var url = 'reports?find=stageWaiseDefectByFactoryAndProduct&start=0&length=100&factoryId=' + organizationAdminDashboard.locationWisePPM.factoryId + "&productId=" + organizationAdminDashboard.productId;
					url = patchFromDateAndTillDateInURL(url);
					CallRestApi.getRest(url, function(response) {

						organizationAdminDashboard.stageWisePeople.options = getPieChartOptions('Stage Wise Trends - ' + organizationAdminDashboard.locationWisePPM.factoryName + " - " + organizationAdminDashboard.productName);
						var itemNames = [];
						var itemValues = [];
						angular.forEach(response.data, function(value, index) {
							itemNames.push(value.name);
							itemValues.push(value.value);
						});
						organizationAdminDashboard.stageWisePeople.data = {
							labels: itemNames,
							datasets: [{
								label: 'Stages',
								backgroundColor: getRandomColorArray(itemValues.length),
								data: itemValues
							}]
						};
						organizationAdminDashboard.isStageWisePeopleShow = true;
					}, 'organizationAdminDashboard');
				}

				organizationAdminDashboard.isStageWisePeopleShow = false;
				organizationAdminDashboard.isOperatorWaisePerformanceTrandShow = false;
				organizationAdminDashboard.isInspectorWisePerformanceTrandShow = false;

				if (organizationAdminDashboard.productId > 0 && organizationAdminDashboard.locationWisePPM.factoryId > 0) {
					var url = 'reports?find=factoryAndProductWaisePeopleReport&start=0&length=100&factoryId=' + organizationAdminDashboard.locationWisePPM.factoryId + "&productId=" + organizationAdminDashboard.productId;
					url = patchFromDateAndTillDateInURL(url);
					CallRestApi.getRest(url, function(response) {
						organizationAdminDashboard.operatorWaisePerformanceTrand.options = getChartOptions('Performance status by operator - ' + organizationAdminDashboard.locationWisePPM.factoryName + " - " + organizationAdminDashboard.productName);

						var itemNames = [];
						var itemValues = [];
						angular.forEach(response.data, function(value, index) {
							itemNames.push(value.inspectorName);
							itemValues.push(value.value);
						});
						organizationAdminDashboard.operatorWaisePerformanceTrand.data = {
							labels: itemNames,
							datasets: [{
								label: 'Defects',
								backgroundColor: getRandomColorArray(itemValues.length),
								data: itemValues
							}]
						};
						organizationAdminDashboard.isOperatorWaisePerformanceTrandShow = true;
					}, 'organizationAdminDashboard');

					var url = 'reports?find=factoryAndProductWiseInspectorReport&start=0&length=100&factoryId=' + organizationAdminDashboard.locationWisePPM.factoryId + "&productId=" + organizationAdminDashboard.productId;
					url = patchFromDateAndTillDateInURL(url);
					CallRestApi.getRest(url, function(response) {
						organizationAdminDashboard.inspectorWisePerformanceTrand.options = getChartOptions('Performance status by inspector - ' + organizationAdminDashboard.locationWisePPM.factoryName + " - " + organizationAdminDashboard.productName);

						var itemNames = [];
						var itemValues = [];
						angular.forEach(response.data, function(value, index) {
							itemNames.push(value.inspectorName);
							itemValues.push(value.value);
						});
						organizationAdminDashboard.inspectorWisePerformanceTrand.data = {
							labels: itemNames,
							datasets: [{
								label: 'Defects',
								backgroundColor: getRandomColorArray(itemValues.length),
								data: itemValues
							}]
						};
						organizationAdminDashboard.isInspectorWisePerformanceTrandShow = true;
					}, 'organizationAdminDashboard');
				}

				var url = 'reports?find=factoryAndProductWaiseDefcetReport&start=0&length=100&factoryId=' + organizationAdminDashboard.locationWisePPM.factoryId + "&productId=" + organizationAdminDashboard.productId;
				url = patchFromDateAndTillDateInURL(url);
				CallRestApi.getRest(url, function(response) {
					organizationAdminDashboard.defects = response.data;
				}, 'organizationAdminDashboard');
				$window.dispatchEvent(new Event('resize'));
			}
		}


		organizationAdminDashboard.processAuditWisePAClick = function(evt) {
			organizationAdminDashboard.locationWisePA.isProcessAuditParetoShow = false;
			organizationAdminDashboard.locationWisePA.isPAStageWisePeopleShow = false;
			organizationAdminDashboard.locationWisePA.isPAPeopleWisePerformanceTrendShow = false;

			var processAudit = organizationAdminDashboard.processAuditWiseTrend.processAudits[evt.element[0]._index];
			organizationAdminDashboard.auditAreaId = processAudit.auditAreaId;
			organizationAdminDashboard.auditAreaName = processAudit.auditAreaName;
			organizationAdminDashboard.locationWisePA.auditAreaId = processAudit.productId;
			organizationAdminDashboard.locationWisePA.auditAreaName = processAudit.productName;
			if (processAudit.auditAreaId > 0 && organizationAdminDashboard.locationWisePA.factoryId > 0) {
				var url = 'reports?find=nonConformanceParetoByFactoryAndAuditArea&start=0&length=100&factoryId=' + organizationAdminDashboard.locationWisePA.factoryId + "&auditAreaId=" + processAudit.auditAreaId;
				url = patchFromDateAndTillDateInURL(url);
				CallRestApi.getRest(url, function(response) {

					organizationAdminDashboard.processAuditPareto.options = getParetoChartOptions('Pareto analysis - ' + organizationAdminDashboard.locationWisePA.factoryName + " - " + organizationAdminDashboard.auditAreaName);

					var itemNames = [];
					var itemValues = [];
					var lineItemValues = [];
					angular.forEach(response.data, function(value, index) {
						itemNames.push(value.name);
						itemValues.push(value.value);
						lineItemValues.push(value.lineValue);
					});
					organizationAdminDashboard.processAuditPareto.data = {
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
					organizationAdminDashboard.locationWisePA.isProcessAuditParetoShow = true;
				}, 'organizationAdminDashboard');

				organizationAdminDashboard.locationWisePA.isPAStageWisePeopleShow = false;
				organizationAdminDashboard.locationWisePA.isPAPeopleWisePerformanceTrendShow = false;

				if (processAudit.auditAreaId > 0 && organizationAdminDashboard.locationWisePA.factoryId > 0) {
					var url = 'reports?find=stageWaiseNonConformanceByFactoryAndAuditArea&start=0&length=100&factoryId=' + organizationAdminDashboard.locationWisePA.factoryId + "&auditAreaId=" + processAudit.auditAreaId;
					url = patchFromDateAndTillDateInURL(url);
					CallRestApi.getRest(url, function(response) {

						organizationAdminDashboard.stageWisePeoplePA.options = getPieChartOptions('Stage Wise Trends - ' + organizationAdminDashboard.locationWisePA.factoryName + " - " + organizationAdminDashboard.auditAreaName);
						var itemNames = [];
						var itemValues = [];
						angular.forEach(response.data, function(value, index) {
							itemNames.push(value.name);
							itemValues.push(value.value);
						});
						organizationAdminDashboard.stageWisePeoplePA.data = {
							labels: itemNames,
							datasets: [{
								label: 'Stages',
								backgroundColor: getRandomColorArray(itemValues.length),
								data: itemValues
							}]
						};
						organizationAdminDashboard.locationWisePA.isPAStageWisePeopleShow = true;
					}, 'organizationAdminDashboard');
				}

				organizationAdminDashboard.locationWisePA.isPAPeopleWisePerformanceTrendShow = false;

				if (processAudit.auditAreaId > 0 && organizationAdminDashboard.locationWisePA.factoryId > 0) {
					var url = 'reports?find=factoryAndAuditAreaWaiseNonConformancePeopleReport&start=0&length=100&factoryId=' + organizationAdminDashboard.locationWisePA.factoryId + "&auditAreaId=" + processAudit.auditAreaId;
					url = patchFromDateAndTillDateInURL(url);
					CallRestApi.getRest(url, function(response) {
						organizationAdminDashboard.peopleWisePerformanceTrendPA.options = getChartOptions('Performance status by person - ' + organizationAdminDashboard.locationWisePA.factoryName + " - " + organizationAdminDashboard.auditAreaName);

						var itemNames = [];
						var itemValues = [];
						angular.forEach(response.data, function(value, index) {
							itemNames.push(value.inspectorName);
							itemValues.push(value.value);
						});
						organizationAdminDashboard.peopleWisePerformanceTrendPA.data = {
							labels: itemNames,
							datasets: [{
								label: 'Defects',
								backgroundColor: getRandomColorArray(itemValues.length),
								data: itemValues
							}]
						};
						organizationAdminDashboard.locationWisePA.isPAPeopleWisePerformanceTrendShow = true;
					}, 'organizationAdminDashboard');
				}
				if (processAudit.auditAreaId > 0 && organizationAdminDashboard.locationWisePA.factoryId > 0) {
					var url = 'reports?find=factoryAndAuditAreaWaiseNonConformanceReport&start=0&length=100&factoryId=' + organizationAdminDashboard.locationWisePA.factoryId + "&auditAreaId=" + processAudit.auditAreaId;
					url = patchFromDateAndTillDateInURL(url);
					CallRestApi.getRest(url, function(response) {
						organizationAdminDashboard.nonConformanceReports = response.data;
					}, 'organizationAdminDashboard');
				}
				$window.dispatchEvent(new Event('resize'));
			}
		}


		organizationAdminDashboard.locationWisePPMClick = function(evt) {
			if (evt.element.length == 0 || isSingleFactoryDashboard)
				return;
			organizationAdminDashboard.loadFactoryWisePPM(evt.element[0]._index);
		}
		organizationAdminDashboard.loadFactoryWisePPM = function(index, isUserClick) {
			if (isUserClick)
				return;
			var ppmTrand = organizationAdminDashboard.dashboard.ppmTrands[index];
			if (!isSingleFactoryDashboard) {
				if (ppmTrand.value === 0)
					return;
				organizationAdminDashboard.activeTab = 1;
				if (organizationAdminDashboard.locationWisePPM.factoryId === ppmTrand.factoryId && organizationAdminDashboard.productId === 0)
					return;
			}

			organizationAdminDashboard.productId = 0;

			organizationAdminDashboard.isProductWiseTrandReportShow = false;
			organizationAdminDashboard.isDefectParetoShow = false;
			organizationAdminDashboard.isStageWisePeopleShow = false;
			organizationAdminDashboard.isOperatorWaisePerformanceTrandShow = false;
			organizationAdminDashboard.isInspectorWisePerformanceTrandShow = false;

			organizationAdminDashboard.locationWisePPM.factoryId = ppmTrand.factoryId;
			organizationAdminDashboard.locationWisePPM.factoryName = ppmTrand.factoryName;

			if (organizationAdminDashboard.locationWisePPM.factoryId > 0) {
				loadDashboardDataByFactory(organizationAdminDashboard.locationWisePPM.factoryId);
				var url = 'reports?find=productTrandsByFactory&start=0&length=100&factoryId=' + organizationAdminDashboard.locationWisePPM.factoryId;
				url = patchFromDateAndTillDateInURL(url);

				CallRestApi.getRest(url, function(response) {
					organizationAdminDashboard.productWiseTrand.products = response.data;

					organizationAdminDashboard.productWiseTrand.options = getChartOptions('Production input quantity by model (top10) - ' + organizationAdminDashboard.locationWisePPM.factoryName);
					var itemNames = [];
					var itemValues = [];
					angular.forEach(response.data, function(value, index) {
						itemNames.push(value.modelNumber);
						itemValues.push(value.value.toFixed(2));
					});
					organizationAdminDashboard.productWiseTrand.data = {
						labels: itemNames,
						datasets: [{
							label: 'Products',
							backgroundColor: getRandomColorArray(itemValues.length),
							data: itemValues
						}]
					};
					organizationAdminDashboard.isProductWiseTrandReportShow = true;

				}, 'organizationAdminDashboard');
				$window.dispatchEvent(new Event('resize'));
			}
		};

		organizationAdminDashboard.updateDefectCategory = function(value) {
			organizationAdminDashboard.showDefectCategory = value;
		};

		organizationAdminDashboard.locationWiseProcessAuidtClick = function(evt) {
			if (evt.element.length == 0 || isSingleFactoryDashboard)
				return;
			organizationAdminDashboard.loadFactoryWisePA(evt.element[0]._index);
		}
		organizationAdminDashboard.loadFactoryWisePA = function(index, isUserClick) {
			if (isUserClick)
				return;
			var processAuditTrend = organizationAdminDashboard.dashboard.processAuditCompliances[index];
			if (!isSingleFactoryDashboard) {
				if (processAuditTrend.value === 0)
					return;
				organizationAdminDashboard.activeTab = 2;
				if (organizationAdminDashboard.locationWisePA.factoryId === processAuditTrend.factoryId && organizationAdminDashboard.auditAreaId === 0)
					return;
			}

			organizationAdminDashboard.auditAreaId = 0;

			organizationAdminDashboard.locationWisePA.isProcessAuditWiseTrendShow = false;
			organizationAdminDashboard.locationWisePA.isProcessAuditParetoShow = false;
			organizationAdminDashboard.locationWisePA.isPAStageWisePeopleShow = false;
			organizationAdminDashboard.locationWisePA.isPAPeopleWisePerformanceTrendShow = false;
			organizationAdminDashboard.locationWisePA.factoryId = processAuditTrend.factoryId;
			organizationAdminDashboard.locationWisePA.factoryName = processAuditTrend.factoryName;

			if (organizationAdminDashboard.locationWisePA.factoryId > 0) {
				loadProcessAuditDashboardDataByFactory(organizationAdminDashboard.locationWisePA.factoryId);
				var url = 'reports?find=processAuditTrandsByFactory&start=0&length=100&factoryId=' + organizationAdminDashboard.locationWisePA.factoryId;
				url = patchFromDateAndTillDateInURL(url);

				CallRestApi.getRest(url, function(response) {
					organizationAdminDashboard.processAuditWiseTrend.processAudits = response.data;

					organizationAdminDashboard.processAuditWiseTrend.options = getChartOptions('Process Audit Trends - ' + organizationAdminDashboard.locationWisePA.factoryName);
					var itemNames = [];
					var itemValues = [];
					angular.forEach(response.data, function(value, index) {
						itemNames.push(value.auditAreaName);
						itemValues.push(value.value.toFixed(2));
					});
					organizationAdminDashboard.processAuditWiseTrend.data = {
						labels: itemNames,
						datasets: [{
							label: 'Process Audits',
							backgroundColor: getRandomColorArray(itemValues.length),
							data: itemValues
						}]
					};
					organizationAdminDashboard.locationWisePA.isProcessAuditWiseTrendShow = true;

				}, 'organizationAdminDashboard');
				$window.dispatchEvent(new Event('resize'));
			}
		}


		organizationAdminDashboard.locationWiseCpkClick = function(evt) {
			if (evt.element.length == 0 || isSingleFactoryDashboard)
				return;
			organizationAdminDashboard.loadFactoryWiseCpk(evt.element[0]._index);
		}
		organizationAdminDashboard.loadFactoryWiseCpk = function(index, isUserClick) {
			if (isUserClick)
				return;
			var cpkValue = organizationAdminDashboard.dashboard.cpkValues[index];
			if (!isSingleFactoryDashboard) {
				if (cpkValue.value === 0)
					return;
				organizationAdminDashboard.activeTab = 3;
				if (organizationAdminDashboard.locationWiseCpk.factoryId === cpkValue.factoryId)
					return;
			}

			organizationAdminDashboard.locationWiseCpk.factoryId = cpkValue.factoryId;
			organizationAdminDashboard.locationWiseCpk.factoryName = cpkValue.factoryName;

			if (cpkValue.limit)
				organizationAdminDashboard.locationWiseCpk.cpkValueLimit = cpkValue.limit;

			var zValue = organizationAdminDashboard.dashboard.zValues[index];
			if (zValue.limit)
				organizationAdminDashboard.locationWiseCpk.zValueLimit = zValue.limit;

			organizationAdminDashboard.locationWiseCpk.processStageReports = [];
			if (organizationAdminDashboard.locationWiseCpk.factoryId > 0) {
				var url = 'reports?find=processStageReportByFactory&start=0&length=100&factoryId=' + organizationAdminDashboard.locationWiseCpk.factoryId;
				url = patchFromDateAndTillDateInURL(url);
				CallRestApi.getRest(url, function(response) {
					organizationAdminDashboard.locationWiseCpk.processStageReports = response.data;
				}, 'organizationAdminDashboard');
			}
		}

		organizationAdminDashboard.loadFinReports = function() { loadFinReports(); }
		organizationAdminDashboard.clearFinReportFilters = function() {
			organizationAdminDashboard.finReports.selectedSubCategory.id = null;
			organizationAdminDashboard.finReports.selectedLob = '';
			organizationAdminDashboard.finReports.selectedDistributors = [];
			angular.forEach(organizationAdminDashboard.distributors, function(value, index) {
				if (value.ticked)
					value.ticked = false;
			});
			organizationAdminDashboard.finReports.selectedFinType = '';
			loadFinReports();
		}
		function loadFinReports() {

			var urlSuffix = '';
			var titleSuffix = '';
			var lob = organizationAdminDashboard.finReports.selectedLob;
			if (lob != '') {
				urlSuffix += '&lob=' + lob;
				titleSuffix += lob === 'AC_POWER' ? ' - AC Power' : lob === 'DC_POWER' ? ' - DC Power' : lob === 'RACK_UPS' ? ' - Rack UPS' : 'THERMAL' ? ' - Thermal' : '';
			}
			if (organizationAdminDashboard.finReports.selectedSubCategory.id) {
				urlSuffix += '&subCategoryId=' + organizationAdminDashboard.finReports.selectedSubCategory.id;
				angular.forEach(organizationAdminDashboard.subCategories, function(value, index) {
					if (value.id === organizationAdminDashboard.finReports.selectedSubCategory.id)
						titleSuffix += ' - ' + value.name;
				});
			}
			if (organizationAdminDashboard.finReports.selectedDistributors) {
				var ids = [];
				angular.forEach(organizationAdminDashboard.finReports.selectedDistributors, function(value, index) {
					if (value.id)
						ids.push(value.id);
				});
				if (ids.length > 0)
					urlSuffix += '&distributorIds=' + ids;
			}
			var finType = organizationAdminDashboard.finReports.selectedFinType;
			if (finType != '') {
				urlSuffix += '&finType=' + finType;
				titleSuffix += finType === 'supplier' ? ' - Supplier' : finType === 'vertiv' ? ' - Vertiv / Inprocessr' : '';
			}

			CallRestApi.getRest(patchFromDateAndTillDateInURL('reports?getCommodityWiseIqcQuantity&start=0&length=100' + urlSuffix), function(response) {
				var labels = [];
				var datas = { received: [], rejected: [] };
				var totalReceived = 0;
				var totalRejected = 0;
				angular.forEach(response.data, function(value, index) {
					labels.push(value.name);
					datas.received.push(value.value);
					datas.rejected.push(value.quantityRejected);
					totalReceived += value.value;
					totalRejected += value.quantityRejected;
				});
				organizationAdminDashboard.finReports.commodityWiseQuantity.options = getStackedChartOptions('Commodity wise Received & Rejected Quantity' + titleSuffix);
				organizationAdminDashboard.finReports.commodityWiseQuantity.data = {
					labels: labels,
					datasets: [{
						label: 'Received',
						backgroundColor: organizationAdminDashboard.colors.vtvRcvdQty2,
						data: datas.received
					}, {
						label: 'Rejected',
						backgroundColor: organizationAdminDashboard.colors.vtvRejQty,
						data: datas.rejected
					}]
				};

				organizationAdminDashboard.finReports.quantity.options = getLabeledPieChartOptions('Total Received & Rejected Quauntity' + titleSuffix);
				organizationAdminDashboard.finReports.quantity.data = {
					labels: ['Received', 'Rejected'],
					datasets: [{
						label: 'Values',
						backgroundColor: [organizationAdminDashboard.colors.vtvRcvdQty1, organizationAdminDashboard.colors.vtvRejQty],
						data: [totalReceived, totalRejected]
					}]
				};
			}, 'organizationAdminDashboard');

			CallRestApi.getRest(patchFromDateAndTillDateInURL('reports?getCommodityWiseIqcPpm&start=0&length=100' + urlSuffix), function(response) {
				patchLineReportValues(organizationAdminDashboard.finReports.commodityWisePpm, response.data,
					getParallelBarChartOptions('Commodity wise Monthly PPM' + titleSuffix));
			}, 'organizationAdminDashboard');

			loadIqcDefectCounts(urlSuffix, titleSuffix);

			CallRestApi.getRest(patchFromDateAndTillDateInURL('reports?getFaultTypeWiseIqcQuantity&start=0&length=100' + urlSuffix), function(response) {
				var labels = [];
				var datas = { incoming: [], process: [] };
				angular.forEach(response.data, function(value, index) {
					labels.push(value.name);
					datas.incoming.push(value.value);
					datas.process.push(value.quantityRejected);
				});
				organizationAdminDashboard.finReports.faultTypeWiseQuantity.options = getStackedChartOptions('Monthly Rejected Quantity' + titleSuffix);
				organizationAdminDashboard.finReports.faultTypeWiseQuantity.data = {
					labels: labels,
					datasets: [{
						label: 'Incoming',
						backgroundColor: organizationAdminDashboard.colors.vtvIncomingQty,
						data: datas.incoming
					}, {
						label: 'Process',
						backgroundColor: organizationAdminDashboard.colors.vtvRejQty,
						data: datas.process
					}]
				};
			}, 'organizationAdminDashboard');

			CallRestApi.getRest(patchFromDateAndTillDateInURL('reports?getSupplierWiseIqcRejections&start=0&length=100' + urlSuffix), function(response) {
				var labels = [];
				var datas = { received: [], rejected: [] };
				angular.forEach(response.data, function(value, index) {
					labels.push(value.name);
					datas.received.push(value.value);
					datas.rejected.push(value.quantityRejected);
				});
				organizationAdminDashboard.finReports.supplierWiseQuantity.options = getStackedChartOptions('Supplier wise Received & Rejected Quantity' + titleSuffix);
				organizationAdminDashboard.finReports.supplierWiseQuantity.data = {
					labels: labels,
					datasets: [{
						label: 'Received',
						backgroundColor: organizationAdminDashboard.colors.vtvRcvdQty2,
						data: datas.received
					}, {
						label: 'Rejected',
						backgroundColor: organizationAdminDashboard.colors.vtvRejQty,
						data: datas.rejected
					}]
				};
			}, 'organizationAdminDashboard');
			CallRestApi.getRest(patchFromDateAndTillDateInURL('reports?getImportQuantities&start=0&length=100' + urlSuffix), function(response) {
				if (response.data)
					organizationAdminDashboard.finReports.importQuantities = response.data;
				else
					organizationAdminDashboard.finReports.importQuantities = [];
			}, 'organizationAdminDashboard');
		}

		organizationAdminDashboard.loadCommodityWiseIqcDefectCounts = function() { loadIqcDefectCounts(); };
		function loadIqcDefectCounts(urlSuffix, titleSuffix) {
			var url = 'reports?getIqcDefectCounts&start=0&length=100' + urlSuffix;
			var title = 'Defect Category Pareto' + titleSuffix;
			/*if(organizationAdminDashboard.finReports.defectCounts.selectedSubCategory.id) {
				url += '&subCategoryId=' + organizationAdminDashboard.finReports.defectCounts.selectedSubCategory.id;
				angular.forEach(organizationAdminDashboard.subCategories, function (value, index) {
					if (value.id === organizationAdminDashboard.finReports.defectCounts.selectedSubCategory.id)
						title+= ' - ' + value.name;
				});
			}*/
			CallRestApi.getRest(patchFromDateAndTillDateInURL(url), function(response) {
				var labels = [];
				var datas = [];
				angular.forEach(response.data, function(value, index) {
					labels.push(value.name);
					datas.push(value.value);
				});
				organizationAdminDashboard.finReports.defectCounts.options = getHorizontalBarChartOptions(title);
				organizationAdminDashboard.finReports.defectCounts.data = {
					labels: labels,
					datasets: [{
						label: 'Defects',
						backgroundColor: organizationAdminDashboard.colors.vtvDefectQty,
						data: datas
					}]
				};
			}, 'organizationAdminDashboard');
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

		/*	organizationAdminDashboard.onCalenderClick = function (event) {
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
	
			function getDayClass(data) {
				var date = data.date, mode = data.mode;
				var cssClass = ''
				if (mode === 'day') {
					var dayToCheck = new Date(date).setHours(0, 0, 0, 0);
					if (new Date(date).getDay() === 0)
						return 'cal-weekly-off';
	
					angular.forEach(organizationAdminDashboard.processAuditCalendar.processAuditDates, function (value, index) {
						var current = new Date(value.date).setHours(0, 0, 0, 0);
						if (dayToCheck === current)
							cssClass = value.cssClass;
					});
				}
				return cssClass;
			} */

		function patchFromDateAndTillDateInURL(url) {
			var fromDate = $filter('date')(getFromDateAndTillDate(1), 'dd-MM-yyyy');
			var tillDate = $filter('date')(getFromDateAndTillDate(2), 'dd-MM-yyyy');
			url = url + '&fromDate=' + fromDate + '&tillDate=' + tillDate;
			return url;
		}

		function getFromDateAndTillDate(val) {
			var fromDate = new Date();
			var tillDate = new Date();
			if (organizationAdminDashboard.date != null) {
				if (organizationAdminDashboard.date.endDate)
					fromDate = new Date(organizationAdminDashboard.date.startDate);
			}
			if (organizationAdminDashboard.date != null) {
				if (organizationAdminDashboard.date.endDate)
					tillDate = new Date(organizationAdminDashboard.date.endDate);
			}
			if (organizationAdminDashboard.date == null) {
				var date = new Date(), y = date.getFullYear(), m = date.getMonth();
				if (organizationAdminDashboard.month)
					m = parseInt(organizationAdminDashboard.month) - 1;
				if (organizationAdminDashboard.year)
					y = parseInt(organizationAdminDashboard.year);

				if (!organizationAdminDashboard.month && !organizationAdminDashboard.year) {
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


		organizationAdminDashboard.viewDefectList = function(factoryId) {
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

		organizationAdminDashboard.viewDefectDetail = function(id) {
			$scope.answerId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/inspection/tmpl/defect-detail.html',
				controller: 'DefectDetailCtrl',
				controllerAs: 'defectDetail',
				scope: $scope
			});
		}

		organizationAdminDashboard.viewNCList = function(factoryId) {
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

		organizationAdminDashboard.viewNCDetail = function(id) {
			$scope.nonConformanceId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/non-conformance/tmpl/detail.html',
				controller: 'NonConformanceDetailCtrl',
				controllerAs: 'nonConformanceDetail',
				scope: $scope
			});
		}

		organizationAdminDashboard.downloadLocationWisePPMReport = function() {
			/*			var canvas = $('#locationWisePPMReport').find('canvas');
						var dataURL = canvas.get(0).toDataURL();
						var level = organizationAdminDashboard.locationWisePPM.level;
						var fileName = 'blank';
						if(level === 'factory') {
							fileName = 'LocationWisePPMReport';
						} else if(level === 'product') {
							fileName = 'FactoryProductReport';
						} else if(level === 'defect') {
							fileName = 'ProductDefectReport';
						}
						UtilsService.download(dataURL, fileName);*/
			CallRestApi.getRest('reports?download=productDefectReport&start=0&length=100&factoryId=' + organizationAdminDashboard.locationWisePPM.factoryId + "&productId=" + organizationAdminDashboard.locationWisePPM.productId, function(response) {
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
			}, 'organizationAdminDashboard');
		}

		organizationAdminDashboard.downloadLocationWisePAReport = function() {
			var canvas = $('#locationWisePAReport').find('canvas');
			var dataURL = canvas.get(0).toDataURL();
			UtilsService.download(dataURL, 'LocationWisePAReport');
		}

		organizationAdminDashboard.downloadLocationWiseCPKReport = function() {
			var canvas = $('#locationWiseCPKReport').find('canvas');
			var dataURL = canvas.get(0).toDataURL();
			UtilsService.download(dataURL, 'LocationWiseCPKReport');
		}

		organizationAdminDashboard.downloadLocationWisePeopleReport = function() {
			var canvas = $('#locationWisePeopleReport').find('canvas');
			var dataURL = canvas.get(0).toDataURL();
			var level = organizationAdminDashboard.locationWisePeople.level;
			var fileName = 'blank';
			if (level === 'factory') {
				var fileName = 'LocationWisePeopleReport';
			} else if (level === 'inspector') {
				var fileName = 'FactoryInspectorReport';
			}
			UtilsService.download(dataURL, fileName);
		}

		function getChartOptions(str, isPercentage) {
			var yTicks = { beginAtZero: true, minRotation: 30 };
			if (isPercentage) yTicks.max = 100;
			yTicks.callback = function(value, index, values) {
				if (Math.floor(value) === value) return value + (isPercentage ? '%' : '');
			}
			var gridLines = isSingleFactoryDashboard ? { display: true, drawBorder: true, drawOnChartArea: false, drawTicks: true } : {};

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
						gridLines: gridLines,
						ticks: yTicks
					}],
					xAxes: [{
						gridLines: gridLines,
						ticks: {
							autoSkip: false
						}
					}]
				},
				tooltips: {
					enabled: false,
					mode: 'index',
					intersect: true,
				},
				"hover": {
					"animationDuration": 0
				},
				"animation": {
					"duration": 1,
					"onComplete": function() {
						var chartInstance = this.chart,
							ctx = chartInstance.ctx;

						ctx.font = Chart.helpers.fontString(Chart.defaults.global.defaultFontSize, Chart.defaults.global.defaultFontStyle, Chart.defaults.global.defaultFontFamily);
						ctx.textAlign = 'center';
						ctx.textBaseline = 'bottom';

						this.data.datasets.forEach(function(dataset, i) {
							var meta = chartInstance.controller.getDatasetMeta(i);
							meta.data.forEach(function(bar, index) {
								var data = dataset.data[index];
								ctx.fillText(data + (isPercentage ? '%' : ''), bar._model.x, parseInt(bar._model.y));
							});
						});
					}
				},
				plugins: { labels: { render: function(args) { return ''; } } }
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
				},
				plugins: { labels: { render: function(args) { return ''; } } }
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
				},
				plugins: { labels: { render: function(args) { return ''; } } }
			};
			return chartOptions;
		}

		function getLabeledPieChartOptions(str) {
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
					mode: 'point',
					backgroundColor: window.chartColors.darkGrey
				},
				plugins: {
					labels: {
						render: function(args) {
							return args.label + ': ' + args.value;
						}
					}
				}
			};
			return chartOptions;
		}

		function getParallelBarChartOptions(title) {
			var chartOptions = {
				title: {
					display: true,
					text: title
				},
				legend: {
					display: false
				},
				responsive: true,
				tooltips: {
					mode: 'index',
					intersect: false,
					backgroundColor: window.chartColors.darkGrey
				},
				hover: {
					animationDuration: 0
				},
				animation: {
					duration: 1,
					onComplete: function() {
						var chartInstance = this.chart, ctx = chartInstance.ctx;
						ctx.font = Chart.helpers.fontString(Chart.defaults.global.defaultFontSize, Chart.defaults.global.defaultFontStyle, Chart.defaults.global.defaultFontFamily);
						ctx.textAlign = 'center';
						ctx.textBaseline = 'bottom';
						ctx.fillStyle = window.chartColors.darkGrey;
						this.data.datasets.forEach(function(dataset, i) {
							var meta = chartInstance.controller.getDatasetMeta(i);
							meta.data.forEach(function(bar, index) {
								var data = dataset.data[index];
								if (data > 0)
									ctx.fillText(data, bar._model.x, bar._model.y);
							});
						});
					}
				},
				plugins: { labels: { render: function(args) { return ''; } } }
			};
			return chartOptions;
		}

		function getHorizontalBarChartOptions(title, showTooltips) {
			var chartOptions = {
				title: {
					display: true,
					text: title
				},
				legend: {
					display: false
				},
				responsive: true,
				scales: {
					xAxes: [{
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
					yAxes: [{
						ticks: {
							autoSkip: false
						}
					}]
				},
				tooltips: {
					enabled: showTooltips,
					mode: 'index',
					intersect: false,
					backgroundColor: window.chartColors.darkGrey
				},
				hover: {
					animationDuration: 0
				},
				animation: {
					duration: 1,
					onComplete: function() {
						var chartInstance = this.chart,
							ctx = chartInstance.ctx;

						ctx.font = Chart.helpers.fontString(Chart.defaults.global.defaultFontSize, Chart.defaults.global.defaultFontStyle, Chart.defaults.global.defaultFontFamily);
						ctx.textAlign = 'left';
						ctx.textBaseline = 'middle';
						ctx.fillStyle = window.chartColors.darkGrey;

						this.data.datasets.forEach(function(dataset, i) {
							var meta = chartInstance.controller.getDatasetMeta(i);
							meta.data.forEach(function(bar, index) {
								var data = dataset.data[index];
								ctx.fillText(data, bar._model.x + 1, bar._model.y);
							});
						});
					}
				}
			};
			return chartOptions;
		}

		function getStackedChartOptions(title) {
			var chartOptions = {
				title: {
					display: true,
					text: title
				},
				legend: {
					display: false
				},
				responsive: true,
				scales: {
					xAxes: [{
						stacked: true,
						ticks: {
							autoSkip: false
						}
					}],
					yAxes: [{
						stacked: true,
						ticks: {
							beginAtZero: true,
							minRotation: 30,
							callback: function(value, index, values) {
								if (Math.floor(value) === value) {
									return value;
								}
							}
						}
					}]
				},
				tooltips: {
					position: 'nearest',
					mode: 'index',
					intersect: false,
					backgroundColor: window.chartColors.darkGrey
				},
				hover: {
					animationDuration: 0
				},
				animation: {
					duration: 1,
					onComplete: function() {
						var chartInstance = this.chart, ctx = chartInstance.ctx;
						ctx.font = Chart.helpers.fontString(Chart.defaults.global.defaultFontSize, Chart.defaults.global.defaultFontStyle, Chart.defaults.global.defaultFontFamily);
						ctx.textAlign = 'center';
						ctx.textBaseline = 'middle';
						ctx.fillStyle = window.chartColors.darkGrey;
						this.data.datasets.forEach(function(dataset, i) {
							var meta = chartInstance.controller.getDatasetMeta(i);
							meta.data.forEach(function(bar, index) {
								var data = dataset.data[index];
								if (data > 0)
									ctx.fillText(data, bar._model.x, bar._model.y + ((bar._model.base - bar._model.y) / 2) + 1);
							});
						});
					}
				},
				plugins: { labels: { render: function(args) { return ''; } } }
			};
			return chartOptions;
		}

		function getRandomColor() {
			if (isSingleFactoryDashboard)
				return window.chartColors.blue;
			var letters = '0123456789ABCDEF'.split('');
			var color = '#';
			for (var i = 0; i < 6; i++) {
				color += letters[Math.floor(Math.random() * 16)];
			}
			return color;
		}

		function getRandomColorArray(length) {
			var colors = [];
			for (i = 0; i < length; i++)
				colors.push(getRandomColor());
			return colors;
		}

		organizationAdminDashboard.expandChart = function(chart) {
			if (chart == organizationAdminDashboard.expandedChart)
				organizationAdminDashboard.expandedChart = '';
			else
				organizationAdminDashboard.expandedChart = chart;
		}

		$rootScope.onDashboardFactoryClick = function(factoryId, factoryName) {
			$rootScope.factory = { id: factoryId, name: factoryName };
			if ($location.path() != '/orgadmindashbord')
				$location.path('/orgadmindashbord');
			else
				loadDashboardData();
		}
		loadDashboardFactoryWise = function(factoryId, factoryName, mode) {
			if (mode === 1) {
				loadDashboardDataByFactory(factoryId);
				loadProcessAuditDashboardDataByFactory(factoryId);
				organizationAdminDashboard.locationWisePPM.factoryId = factoryId;
				organizationAdminDashboard.locationWisePPM.factoryName = factoryName;
				organizationAdminDashboard.locationWisePA.factoryId = factoryId;
				organizationAdminDashboard.locationWisePA.factoryName = factoryName;
				angular.forEach(organizationAdminDashboard.dashboard.ppmTrands, function(factory, index) {
					if (factory.factoryId === factoryId)
						organizationAdminDashboard.loadFactoryWisePPM(index);
				});
				angular.forEach(organizationAdminDashboard.dashboard.processAuditCompliances, function(factory, index) {
					if (factory.factoryId === factoryId)
						organizationAdminDashboard.loadFactoryWisePA(index);
				});
			} else if (mode === 2) {
				organizationAdminDashboard.locationWiseCpk.factoryId = factoryId;
				organizationAdminDashboard.locationWiseCpk.factoryName = factoryName;
				angular.forEach(organizationAdminDashboard.dashboard.cpkValues, function(factory, index) {
					if (factory.factoryId === factoryId)
						organizationAdminDashboard.loadFactoryWiseCpk(index);
				});
			}
		}

	});
