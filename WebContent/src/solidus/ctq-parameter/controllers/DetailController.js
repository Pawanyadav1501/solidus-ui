angular.module('Solidus.CTQParamenter').controller('CTQParamenterDetailCtrl',
	function ($rootScope, DTOptionsBuilder, CallRestApi, $compile, $scope,$routeParams, $location, $window) {

		var ctqParamenterDetail=this;
		
		ctqParamenterDetail.controlLimitReport = {};
		ctqParamenterDetail.mountMotorReport = {};
		
		ctqParamenterDetail.showSection = 'controlLimit';
	 
		controlLimit($routeParams.ctqParameterId);
    	 
		ctqParamenterDetail.updateSection = function(value) {
			if (value === ctqParamenterDetail.showSection)
				return;
			else if(value === 'controlLimit' && $routeParams.ctqParameterId > 0 ) {
				controlLimit($routeParams.ctqParameterId);
				ctqParamenterDetail.showSection = value;
			} else if(value === 'mountMoter' && $routeParams.ctqParameterId > 0 ) {
				mountMoter($routeParams.ctqParameterId);
				ctqParamenterDetail.showSection = value;
			}
		}
		
		
		function controlLimit(paramId) {
			
			if(paramId > 0) {
				CallRestApi.getRest('ctqparameters?get=controlLimitReportByCTQParameter&start=0&length=100&ctqParameterId=' + paramId, function(response) {
					
					ctqParamenterDetail.controlLimitReport = response.data;

					ctqParamenterDetail.parameterSize = 5;
					if (response.data.ctqParameter.processStage)
						ctqParamenterDetail.parameterSize = response.data.ctqParameter.processStage.parameterSize ? response.data.ctqParameter.processStage.parameterSize : 5;

					var labels = [];
					var xUCL = 0;
					var xLCL = 0;
					var rUCL = 0;
					var rLCL = 0;
					var valueFor = '';
					angular.forEach(response.data.controlLimitParameters, function(value, index) {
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
					});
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
	   	    		
					ctqParamenterDetail.controlLimitReport.data = {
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
					ctqParamenterDetail.controlLimitReport.dataR = {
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

					ctqParamenterDetail.controlLimitReport.dataR.options = getControlLimitChartOptions('R-Chart');
					ctqParamenterDetail.controlLimitReport.data.options = getControlLimitChartOptions('X-Bar Chart');
	        		
				});
			}
			
		}
		
		function mountMoter(paramId) {

			if(paramId > 0) {
	        	CallRestApi.getRest('ctqparameters?get=mountMotorReportByCTQParameter&start=0&length=100&ctqParameterId=' + paramId, function(response) {
	        		ctqParamenterDetail.mountMotorReport = response.data;
	            	var data = [];
	            	var xData = [];
	   			 	var labels =[];
	   			 	
/*		 			angular.forEach(response.data.sumSamples, function(value, index) {
		   				xData.push(value);
		    		});*/
		   			angular.forEach(response.data.sums, function(value, index) {
	   	    			xData.push(value);
	   	    		});
		   			 
/*		   			angular.forEach(response.data.xSampleValues, function(value, index) {
		    			data.push(value);
		    		});*/
	   	    		angular.forEach(response.data.xValues, function(value, index) {
	   	    			data.push(value);
	   	    		});
	   	    		
	   	    		angular.forEach(data, function(value, index) {
	   	    			labels.push(index + 1);
	   	    		});
	   	    		
	   	    		ctqParamenterDetail.mountMotorReport.data = {
						labels: labels,
						datasets: [{
								label: 'Zlt',
								backgroundColor: window.chartColors.blue,
								borderColor: window.chartColors.blue,
								fill: false,
								data: data
							}, {
								label: 'Ztarget',
								backgroundColor: window.chartColors.red,
								borderColor: window.chartColors.red,
								fill: false,
								data: xData
						}]
					};
	   	    		ctqParamenterDetail.mountMotorReport.options = {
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
	        		
	        	});
	        }
			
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
							min: 0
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
		
		function updateLineFunctionality() {
			$('.chart-horizontal-line').draggable({ containment: "parent" });
			setTimeout(function(){ $('.chart-horizontal-line').draggable({ containment: "parent" }); }, 500);
		}
		$scope.$on('$viewContentLoaded', function(){ updateLineFunctionality(); });		
		
	});
