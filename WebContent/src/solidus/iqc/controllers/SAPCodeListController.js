angular.module('Solidus.IQC').controller('SAPCodeListCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, UtilsService) {

		var sapCodeList = this;
		sapCodeList.sapCodes = [];

		if ($scope.spotBuyId) {
			CallRestApi.getRest('iqcs?start=0&length=10&getSAPCodesByIQC&iqcId=' + $scope.spotBuyId, function (response) {
				sapCodeList.sapCodes = response.data;
			});
		}

		sapCodeList.downloadSAPCodes = function() {
			$rootScope.errors =[];
    		if($scope.spotBuyId)
    			UtilsService.downloadExcel('excel?download=sapCodesByIQC&iqcId=' + $scope.spotBuyId);
		}
		
});
