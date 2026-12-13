angular.module('Solidus.SpotBuyReport').controller('SpotBuyReportFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route) {
	
		var spotBuyReportForm = this;
		
		spotBuyReportForm.formData = {};
		spotBuyReportForm.spotBuyReportId = $scope.spotBuyReportId;

		if (spotBuyReportForm.spotBuyReportId) {
			CallRestApi.getRest('spotbuyreports/' + spotBuyReportForm.spotBuyReportId, function (response) {
				spotBuyReportForm.formData = response.data;
			}, 'spotBuyReportForm');
		}

		spotBuyReportForm.submit = function () {
			if (spotBuyReportForm.spotBuyReportId) {
				CallRestApi.putRest('spotbuyreports', spotBuyReportForm.formData, function (response) {
					ngDialog.close();
				}, null, 'spotBuyReportForm');
			} else {
				CallRestApi.postRest('spotbuyreports', spotBuyReportForm.formData, function (response) {
					ngDialog.close();
				}, 'spotBuyReportForm');
			}
		}
		
		$scope.uploadImage = function () {
			var file = $scope.attachment;
			var fd = new FormData();
			fd.append('file', file);
			$rootScope.errors = [];
			CallRestApi.postRestFile('files/file', fd, function (response) {
				spotBuyReportForm.formData.path = response.data.filePath;
			}, 'spotBuyReportForm');
		}
		
	});
