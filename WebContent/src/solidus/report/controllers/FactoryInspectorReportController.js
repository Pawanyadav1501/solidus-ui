angular.module('Solidus.Report').controller('FactoryInspectorReportCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, UtilsService, BASE_URL, $filter, $timeout, $routeParams, $location) {
	
		var factoryInspectorReport = this;
		factoryInspectorReport.factory = {};
		factoryInspectorReport.data = {};
    	 
/*		factoryInspectorReport.onClick = function (points) {
			var productId = 0;
			angular.forEach(points, function(value, index) {
				angular.forEach(factoryInspectorReport.products, function(product, index) {
					if(product.productName === value.label){
						productId = product.productId;
					}
				});
			});
			if(productId > 0){
				var url = "/productdefectreports/" + productId + "/" + $routeParams.factoryId;
				$location.path(url);
			}
		};*/
		  
		if($routeParams.factoryId) {
			
			CallRestApi.getRest('factories/' + $routeParams.factoryId, function(response) {
				factoryInspectorReport.factory = response.data;
			}, 'factoryInspectorReport');
			 
			CallRestApi.getRest('reports?find=factoryWaiseInspectorReport&start=0&length=100&factoryId=' + $routeParams.factoryId, function(response) {
				
				factoryInspectorReport.inspectors == response.data;
				 
				var totalInspections=[];
				var finishedInspections=[];
				var pandingInspections=[];
				var rejectedInspections=[];
				var inspectorNames=[];
				angular.forEach(response.data, function(value, index) {
					totalInspections.push(value.totalInspection);
					finishedInspections.push(value.totalFinishedInspection);
					pandingInspections.push(value.totalPandingInspection);
					rejectedInspections.push(value.totalRejectedInspection);
					inspectorNames.push(value.inspectorName);
				});
				
				factoryInspectorReport.data = {
					labels: inspectorNames,
					datasets: [
/*		           		{
							label: 'Total Inspections',
							backgroundColor: window.chartColors.green,
							data: totalInspections
						},*/
						{
							label: 'Finished Inspections',
							backgroundColor: window.chartColors.blue,
							data: finishedInspections
						}, {
							label: 'Panding Inspections',
							backgroundColor: window.chartColors.orange,
							data: pandingInspections
						}, {
							label: 'Rejected Inspections',
							backgroundColor: window.chartColors.red,
							data: rejectedInspections
					}]
				};
				
				factoryInspectorReport.options = {
					tooltips: {
						position: 'average',
						mode: 'index',
						intersect: false,
						callbacks: {
							footer: function(tooltipItems, data) {
								var sum = 0;
								tooltipItems.forEach(function(tooltipItem) {
									sum += data.datasets[tooltipItem.datasetIndex].data[tooltipItem.index];
								});
								return 'Total: ' + sum;
							},
						}
					},
					legend: {
						display: true,
						position: 'bottom'
					},
					responsive: true,
					scales: {
						xAxes: [{
							stacked: true,
						}],
						yAxes: [{
							stacked: true,
							ticks: {
								min: 0
							}
						}]
					}
				};
				
			});
		}
    	 
    	 
		factoryInspectorReport.downloadFactoryInspectorReport=function () {
			var canvas = $('#factoryInspectorReport').find('canvas');
			var dataURL = canvas.get(0).toDataURL();
			UtilsService.download(dataURL,'FactoryInspectorReport');
		}
  
		factoryInspectorReport.back = function () {
			var url="/orgadmindashbord";
			$location.path(url);
		};
	});
