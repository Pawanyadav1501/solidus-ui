angular.module('Solidus.OrganizationAdmin', ['Solidus.Common']).config(['ChartJsProvider', function (ChartJsProvider) {
	  ChartJsProvider.setOptions({
		  "colours": [{
			    fillColor: 'rgba(47, 132, 71, 0.8)',
			    strokeColor: 'rgba(47, 132, 71, 0.8)',
			    highlightFill: 'rgba(47, 132, 71, 0.8)',
			    highlightStroke: 'rgba(47, 132, 71, 0.8)'
			}],
	    responsive: true
	  });
	  ChartJsProvider.setOptions('Bar', {
	    datasetFill: true
	  });
	}]);