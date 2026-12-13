angular.module('Solidus.IQC').controller('ChecklistSpcCtrl',
	function ($rootScope, $scope) {

		var checklistSpc = this;
		checklistSpc.answers = $scope.dimensionalAnswers;
		checklistSpc.observationsLength = 0;
		checklistSpc.selectedIndex = 0;
		checklistSpc.chart = { data: [], options: {} };
		
		angular.forEach(checklistSpc.answers, function (answer, index) {
			if(answer.observations.length > checklistSpc.observationsLength)
				checklistSpc.observationsLength = answer.observations.length;
		});

		checklistSpc.updateChart = function (index) {
			
			var answer = checklistSpc.answers[index];
			
			var labels = [];
			var values = [];
			var minValues = [];
			var maxValues = [];
			var chartMin = answer.question.expectedValue - answer.question.negativeLimit;
			var chartMax = answer.question.expectedValue + answer.question.positiveLimit;
			angular.forEach(answer.observations, function(value, index) {
				labels.push(index + 1);
				values.push(value.observation);
				minValues.push(parseFloat((answer.question.expectedValue - answer.question.negativeLimit).toFixed(2)));
				maxValues.push(parseFloat((answer.question.expectedValue + answer.question.positiveLimit).toFixed(2)));
				if(value.observation < chartMin) chartMin = parseInt(value.observation);
				if(value.observation > chartMax) chartMax = parseInt(value.observation);
			});
			var margin = (chartMax - chartMin) * 10 / 100;
			chartMin = parseInt(chartMin - margin);
			chartMax = parseInt(chartMax + margin);
			
			checklistSpc.chart.data = {
				labels: labels,
				datasets: [{
					label: 'Value',
					backgroundColor: window.chartColors.red,
					borderColor: window.chartColors.red,
					fill: false,
					data: values
				}, {
					label: 'Min',
					backgroundColor: window.chartColors.blue,
					borderColor: window.chartColors.blue,
					fill: false,
					data: minValues,
					radius: 0
				}, {
					label: 'Max',
					backgroundColor: window.chartColors.blue,
					borderColor: window.chartColors.blue,
					fill: false,
					data: maxValues,
					radius: 0
				}]
			};
			checklistSpc.chart.options = getChartOptions('Chart', chartMin, chartMax);
		};
		checklistSpc.updateChart(0);

 		function getChartOptions(title, min, max) {
			var chartOptions = {
		        title: {
		            display: true,
		            text: title
		        },
				legend: {
					display: false
				},
				responsive: true,
				maintainAspectRatio: false,
				scales: {
					yAxes: [{
						ticks: {
							min: min,
							max: max,
							callback: function(value, index, values) {
						        if (Math.floor(value) === value) return value;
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
		
	});
