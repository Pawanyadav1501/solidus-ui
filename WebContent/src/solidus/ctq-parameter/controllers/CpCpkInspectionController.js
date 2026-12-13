angular.module('Solidus.CTQParamenter').controller('CpCpkInspectionListCtrl',
	function ($rootScope, CallRestApi, $scope, $filter, ngDialog) {

		var cpCpkInspectionList=this;

		cpCpkInspectionList.maxDate = new Date();
		cpCpkInspectionList.date = null;
		cpCpkInspectionList.data = [];

		cpCpkInspectionList.showReport = function() {
			if (cpCpkInspectionList.date && cpCpkInspectionList.drawingNumber) {
				CallRestApi.getRest(patchFromDateAndTillDateInURL('ctqparameters?get=cpCpkReportForInspection') + '&drawingNumber=' + cpCpkInspectionList.drawingNumber + '&start=0&length=1', function(response) {
					if(response.data.length > 0)
						cpCpkInspectionList.data = response.data;
					else
						cpCpkInspectionList.data = [];
				});
			}
		}

		cpCpkInspectionList.onFilterChange = function() {
			cpCpkInspectionList.data = [];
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
			if (cpCpkInspectionList.date != null) {
				if (cpCpkInspectionList.date.endDate)
					fromDate = new Date(cpCpkInspectionList.date.startDate);
			}
			if (cpCpkInspectionList.date != null) {
				if (cpCpkInspectionList.date.endDate)
					tillDate = new Date(cpCpkInspectionList.date.endDate);
			}
			if (val === 1)
				return fromDate;
			else if (val === 2)
				return tillDate;
			return null;
		}

	});
