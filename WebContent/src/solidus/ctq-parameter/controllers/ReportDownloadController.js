angular.module('Solidus.CTQParamenter').controller('ReportDownloadFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, UtilsService) {

		var reportDownloadForm = this;
		
		reportDownloadForm.formData = {year: '', month: ''};
		reportDownloadForm.years = [];
		reportDownloadForm.months = [];
		reportDownloadForm.dateWise = false;

		reportDownloadForm.submit = function () {
			if ($scope.questionId) {
				CallRestApi.putRest('questions', reportDownloadForm.formData, function (response) {
					ngDialog.close();
				}, null, 'reportDownloadForm');
			} else {
				CallRestApi.postRest('questions', reportDownloadForm.formData, function (response) {
					ngDialog.close();
				}, 'reportDownloadForm');
			}
		}

		reportDownloadForm.downloadReport=function(){
			$rootScope.errors =[];
			if(!reportDownloadForm.formData.year) {
            	$rootScope.errorContainer = { name: 'reportDownloadForm' };
				$rootScope.errors =["Year is required."];
				return;
			}
			if(!reportDownloadForm.dateWise)
				UtilsService.downloadExcel('excel?download=cpkReportByYear&year=' + reportDownloadForm.formData.year);
			else {
				if(!reportDownloadForm.formData.month) {
	            	$rootScope.errorContainer = { name: 'reportDownloadForm' };
					$rootScope.errors =["Month is required."];
					return;
				}
				UtilsService.downloadExcel('excel?download=cpkReportByMonth&year=' + reportDownloadForm.formData.year + '&month=' + reportDownloadForm.formData.month);
			}
		}

		reportDownloadForm.months.push({value: 1, label: 'January'});
		reportDownloadForm.months.push({value: 2, label: 'February'});
		reportDownloadForm.months.push({value: 3, label: 'March'});
		reportDownloadForm.months.push({value: 4, label: 'April'});
		reportDownloadForm.months.push({value: 5, label: 'May'});
		reportDownloadForm.months.push({value: 6, label: 'June'});
		reportDownloadForm.months.push({value: 7, label: 'July'});
		reportDownloadForm.months.push({value: 8, label: 'August'});
		reportDownloadForm.months.push({value: 9, label: 'September'});
		reportDownloadForm.months.push({value: 10, label: 'October'});
		reportDownloadForm.months.push({value: 11, label: 'November'});
		reportDownloadForm.months.push({value: 12, label: 'December'});
         
		var currentYear = new Date().getFullYear();
		for (var year = 2017; year <= currentYear; year++) {
			reportDownloadForm.years.push({value: year, label: year});
		}
		
	});
