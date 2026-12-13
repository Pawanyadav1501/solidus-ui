angular.module('Solidus.SpotBuyDefect').controller('SpotBuyDefectFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route) {
	
		var spotBuyDefectForm = this;
		
		spotBuyDefectForm.formData = { spotBuyType: $scope.spotBuyType };
		spotBuyDefectForm.spotBuyDefectId = $scope.spotBuyDefectId;
		spotBuyDefectForm.spotBuySubCategories = [];
		spotBuyDefectForm.isUpdate = false;

		if(spotBuyDefectForm.formData.spotBuyType === 'SPOT_BUY')
	        spotBuyDefectForm.types = [ {value: 'SPOT_BUY_REQUEST', label: 'Request Defects'},
                        {value: 'SPOT_BUY_ANSWER', label: 'Answer/Checklist Defects'}, {value: 'SPOT_BUY_INSPECTION', label: 'Inspection Defects'} ];
		else
	        spotBuyDefectForm.types = [ {value: 'SPOT_BUY_ANSWER', label: 'Answer/Checklist Defects'}, {value: 'SPOT_BUY_INSPECTION', label: 'Supervisor Comment'} ];

		if (spotBuyDefectForm.spotBuyDefectId) {
			CallRestApi.getRest('spotbuydefects/' + spotBuyDefectForm.spotBuyDefectId, function (response) {
				spotBuyDefectForm.formData = response.data;
				spotBuyDefectForm.spotBuySubCategories.push(spotBuyDefectForm.formData.spotBuySubCategory);
				spotBuyDefectForm.isUpdate = true;
			}, 'spotBuyDefectForm');
		} else if($scope.spotBuyType) {
			CallRestApi.getRest('spotbuysubcategories?type=' + $scope.spotBuyType + '&start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
				spotBuyDefectForm.spotBuySubCategories = response.data.data;
			}, 'spotBuyDefectForm');
		}

		spotBuyDefectForm.submit = function () {
			if (spotBuyDefectForm.spotBuyDefectId) {
				CallRestApi.putRest('spotbuydefects', spotBuyDefectForm.formData, function (response) {
					ngDialog.close();
				}, null, 'spotBuyDefectForm');
			} else {
				CallRestApi.postRest('spotbuydefects', spotBuyDefectForm.formData, function (response) {
					ngDialog.close();
				}, 'spotBuyDefectForm');
			}
		}
	});
