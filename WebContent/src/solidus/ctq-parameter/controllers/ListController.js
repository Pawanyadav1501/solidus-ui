angular.module('Solidus.CTQParamenter').controller('CTQParamenterListCtrl',
	function ($rootScope, CallRestApi, $scope, $filter, ngDialog) {

		var ctqParamenterList=this;
		
		ctqParamenterList.controlLimitReport = {};
		ctqParamenterList.mountMotorReport = {};
		
		ctqParamenterList.showSection = 'controlLimit';
		ctqParamenterList.ctqParameterId = 0;
	 
		ctqParamenterList.factories = [];
		ctqParamenterList.factoryId = '';
		ctqParamenterList.processStages = [];
		ctqParamenterList.months = [];
		ctqParamenterList.years = [];
		ctqParamenterList.processStageSearchQuery='';
		ctqParamenterList.monthSearchQuery='';
		ctqParamenterList.yearSearchQuery='';
		
		CallRestApi.getRest('factories?start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function(response) {
			ctqParamenterList.factories = [{id: '', name: 'Select Factory'}];
			angular.forEach(response.data.data, function(factory, index) {
				ctqParamenterList.factories.push({id: factory.id, name: factory.name});
			});
		});
	    	 
 		ctqParamenterList.loadProcessStages = function() {
 	    	CallRestApi.getRest('processstages?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&columns[1][data]=id&columns[1][searchable]=true&columns[1][search][value]=' + ctqParamenterList.factoryId + '&order[0][column]=0&order[0][dir]=asc', function(response) {
 	    		var processStages = [{value: '', text: 'Process Stage'}];
 	    		angular.forEach(response.data.data, function(processStage, index){
 	        		processStages.push({value: processStage.name, text: processStage.name});
 	    		});
 	    		ctqParamenterList.processStages = processStages;
 	    		ctqParamenterList.processStageSearchQuery='';
 	    	});
 		}
 		ctqParamenterList.loadProcessStages();
 		
		ctqParamenterList.updateSection = function(value) {
			if (value === ctqParamenterList.showSection)
				return;
			else if(value === 'controlLimit' && ctqParamenterList.ctqParameterId > 0 ) {
				controlLimit(ctqParamenterList.ctqParameterId);
				ctqParamenterList.showSection = value;
			} else if(value === 'mountMoter' && ctqParamenterList.ctqParameterId > 0 ) {
				mountMoter(ctqParamenterList.ctqParameterId);
				ctqParamenterList.showSection = value;
			}
			updateLineFunctionality();
		}
		
		ctqParamenterList.showReport = function() {
			CallRestApi.getRest('ctqparameters?start=0&length=1&columns[0][data]=processStage&columns[0][searchable]=true&columns[0][search][value]=' + ctqParamenterList.processStageSearchQuery +
					'&columns[1][data]=month&columns[1][searchable]=true&columns[1][search][value]=' + ctqParamenterList.monthSearchQuery + '&columns[2][data]=year&columns[2][searchable]=true&columns[2][search][value]=' + ctqParamenterList.yearSearchQuery, function(response) {
				if(response.data.data.length > 0) {
					ctqParamenterList.ctqParameterId = response.data.data[0].id;
					if(ctqParamenterList.showSection == 'controlLimit')
						controlLimit(ctqParamenterList.ctqParameterId);
					else
						mountMoter(ctqParamenterList.ctqParameterId);
					updateLineFunctionality();
				}else{
					ctqParamenterList.ctqParameterId=0;
				}
				updateLineFunctionality();
			});
		}
		
		function controlLimit(paramId) {
			
			if(paramId > 0) {
				CallRestApi.getRest('ctqparameters?get=controlLimitReportByCTQParameter&start=0&length=100&ctqParameterId=' + paramId, function(response) {
					
					ctqParamenterList.controlLimitReport = response.data;

					ctqParamenterList.parameterSize = 5;
					if (response.data.ctqParameter.processStage)
						ctqParamenterList.parameterSize = response.data.ctqParameter.processStage.parameterSize ? response.data.ctqParameter.processStage.parameterSize : 5;

					var labels = [];
					var xUCL = ctqParamenterList.controlLimitReport.ctqParameter.processStage.upperControlLimit;
					var xLCL = ctqParamenterList.controlLimitReport.ctqParameter.processStage.lowerControlLimit;
					var rUCL = ctqParamenterList.controlLimitReport.ctqParameter.processStage.upperControlLimit;
					var rLCL = ctqParamenterList.controlLimitReport.ctqParameter.processStage.lowerControlLimit;
					var valueFor = '';
/*					angular.forEach(response.data.controlLimitParameters, function(value, index) {
						if(value.name === 'FOR X-Bar')
							valueFor = 'x';
						else if(value.name === 'FOR R-Bar')
							valueFor = 'r';
						if(value.name === 'UCL') {
							if(valueFor === 'x')
								xUCL = value.value;
							else if(valueFor === 'r')
								rUCL = value.value;
						} else if(value.name === 'LCL') {
							if(valueFor === 'x')
								xLCL = value.value;
							else if(valueFor === 'r')
								rLCL = value.value;
						}
					}); */
					var xUCLs = [];
					var xLCLs = [];
					var rUCLs = [];
					var rLCLs = [];
					angular.forEach(response.data.xChart, function(value, index) {
						labels.push(index + 1);
						xUCLs.push(xUCL);
						xLCLs.push(xLCL);
						rUCLs.push(rUCL);
						rLCLs.push(rLCL);
					});
	   	    		
					ctqParamenterList.controlLimitReport.data = {
						labels: labels,
						datasets: [{
							label: 'Value',
							backgroundColor: window.chartColors.blue,
							borderColor: window.chartColors.blue,
							fill: false,
							data: response.data.xChart
						}, {
							label: 'UCL',
							backgroundColor: '#616161',
							borderColor: '#616161',
							fill: false,
							data: xUCLs,
							radius: 0
						}, {
							label: 'LCL',
							backgroundColor: '#626262',
							borderColor: '#626262',
							fill: false,
							data: xLCLs,
							radius: 0
						}]
					};
					ctqParamenterList.controlLimitReport.dataR = {
						labels: labels,
						datasets: [{
							label: 'Value',
							backgroundColor: window.chartColors.red,
							borderColor: window.chartColors.red,
							fill: false,
							data: response.data.rChart
						}, {
							label: 'UCL',
							backgroundColor: '#616161',
							borderColor: '#616161',
							fill: false,
							data: rUCLs,
							radius: 0
						}, {
							label: 'LCL',
							backgroundColor: '#626262',
							borderColor: '#626262',
							fill: false,
							data: rLCLs,
							radius: 0
						}]
					};

					ctqParamenterList.controlLimitReport.dataR.options = getControlLimitChartOptions('R-Chart');
					ctqParamenterList.controlLimitReport.data.options = getControlLimitChartOptions('X-Bar Chart');
	        		
					updateLineFunctionality();
				});
			}
			
		}
		
		function mountMoter(paramId) {

			if(paramId > 0) {
	        	CallRestApi.getRest('ctqparameters?get=mountMotorReportByCTQParameter&start=0&length=100&ctqParameterId=' + paramId, function(response) {
	        		ctqParamenterList.mountMotorReport = response.data;
	            	var zlt = [];
	            	var ztarget = [];
	   			 	var labels =[];
	   			 	
	   	    		angular.forEach(response.data.zltValues, function(value, index) {
	   	    			zlt.push($filter('number')(value, 2));
	   	    		});
	   	    		
		 			angular.forEach(response.data.ztargetValues, function(value, index) {
		 				ztarget.push($filter('number')(value, 2));
		    		});
		   			 
	   	    		angular.forEach(zlt, function(value, index) {
	   	    			labels.push(index + 1);
	   	    		});
	   	    		
	   	    		ctqParamenterList.mountMotorReport.data = {
						labels: labels,
						datasets: [{
								label: 'Zlt',
								backgroundColor: window.chartColors.blue,
								borderColor: window.chartColors.blue,
								fill: false,
								data: zlt
							}, {
								label: 'Ztarget',
								backgroundColor: window.chartColors.red,
								borderColor: window.chartColors.red,
								fill: false,
								data: ztarget
						}]
					};
	   	    		ctqParamenterList.mountMotorReport.options = {
	    				legend: {
	    					display: true,
							position: 'bottom'
	    				},
	    				responsive: true,
	    				maintainAspectRatio: false,
	    				scales: {
	    					yAxes: [{
	    						ticks: {
	    							min: 0
	    						}
	    					}]
	    				},
						tooltips: {
							position: 'average',
							mode: 'index',
							intersect: false,
	    				}
	    			};
	        		
					updateLineFunctionality();
	        	});
	        }
			
		}
		
		ctqParamenterList.exportToExcelForm = function() {
			$rootScope.errors =[];
			ngDialog.open({
				templateUrl: 'src/solidus/ctq-parameter/tmpl/report-download.html',
				controller:'ReportDownloadFormCtrl',
				controllerAs:'reportDownloadForm',
				scope: $scope
			});
		}
		
 		function getControlLimitChartOptions(str) {
			var chartOptions = {
		        title: {
		            display: true,
		            text: str
		        },
				legend: {
					display: false
				},
				responsive: true,
				maintainAspectRatio: false,
				scales: {
					yAxes: [{
						ticks: {
							callback: function(value, index, values) {
						        if (Math.floor(value) === value) {
						            return value;
						        }
						    }
						}
					}]
				},
				tooltips: {
					mode: 'index',
					intersect: false,
				}
			};
			return chartOptions;
		}
		
 		ctqParamenterList.months.push({value: '', text: 'Month'});
		ctqParamenterList.months.push({value: 1, text: 'January'});
		ctqParamenterList.months.push({value: 2, text: 'February'});
		ctqParamenterList.months.push({value: 3, text: 'March'});
		ctqParamenterList.months.push({value: 4, text: 'April'});
		ctqParamenterList.months.push({value: 5, text: 'May'});
		ctqParamenterList.months.push({value: 6, text: 'June'});
		ctqParamenterList.months.push({value: 7, text: 'July'});
		ctqParamenterList.months.push({value: 8, text: 'August'});
		ctqParamenterList.months.push({value: 9, text: 'September'});
		ctqParamenterList.months.push({value: 10, text: 'October'});
		ctqParamenterList.months.push({value: 11, text: 'November'});
		ctqParamenterList.months.push({value: 12, text: 'December'});
         
		var year = new Date().getFullYear();
		var range = [{value: '', text: 'Year'}, {value: year, text: year}];
		for (var i = 1; i < 10; i++) {
			range.push({value: year - i, text: year - i});
		}
		ctqParamenterList.years = range;
		
		function updateLineFunctionality() {
			$('.chart-horizontal-line').draggable({ containment: "parent" });
			setTimeout(function(){ $('.chart-horizontal-line').draggable({ containment: "parent" }); }, 500);
		}
		$scope.$on('$viewContentLoaded', function(){ updateLineFunctionality(); });		
		
	});
