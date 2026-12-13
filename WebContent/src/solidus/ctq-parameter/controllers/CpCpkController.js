angular.module('Solidus.CTQParamenter').controller('CpCpkListCtrl',
	function ($rootScope, CallRestApi, $scope, $filter, ngDialog) {

		var cpCpkList=this;

		cpCpkList.maxDate = new Date();
		cpCpkList.date = null;
		cpCpkList.data = [];

		cpCpkList.showReport = function() {
			if (cpCpkList.date && cpCpkList.modelNumber) {
				CallRestApi.getRest(patchFromDateAndTillDateInURL('ctqparameters?get=cpCpkReport') + '&modelNumber=' + cpCpkList.modelNumber + '&start=0&length=1', function(response) {
					if(response.data.length > 0)
						cpCpkList.data = response.data;
					else
						cpCpkList.data = [];
				});
			}
		}

		cpCpkList.onFilterChange = function() {
			cpCpkList.data = [];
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
			if (cpCpkList.date != null) {
				if (cpCpkList.date.endDate)
					fromDate = new Date(cpCpkList.date.startDate);
			}
			if (cpCpkList.date != null) {
				if (cpCpkList.date.endDate)
					tillDate = new Date(cpCpkList.date.endDate);
			}
			if (val === 1)
				return fromDate;
			else if (val === 2)
				return tillDate;
			return null;
		}

	});
