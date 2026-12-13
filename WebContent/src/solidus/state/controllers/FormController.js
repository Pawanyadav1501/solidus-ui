angular.module('Solidus.State').controller('StateFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route) {

		var stateForm = this;
		stateForm.state = {};
		stateForm.countries = [];
		stateForm.isUpdate = false;

		if ($scope.stateId) {
			CallRestApi.getRest('states/' + $scope.stateId, function (response) {
				stateForm.state = response.data;
				stateForm.countries.push(response.data.country);
				stateForm.isUpdate = true;
			}, 'stateForm');
		} else {
			CallRestApi.getRest('countries?start=0&length=100&columns[0][data]=name&columns[0][name]=&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]=&columns[0][search][regex]=false&order[0][column]=0&order[0][dir]=asc', function (response) {
				stateForm.countries = response.data.data;
			}, 'stateForm');
		}

		stateForm.submit = function () {
			if ($scope.stateId) {
				CallRestApi.putRest('states', stateForm.state, function (response) {
					ngDialog.close();
				}, null, 'stateForm');
			} else {
				CallRestApi.postRest('states', stateForm.state, function (response) {
					ngDialog.close();
				}, 'stateForm');
			}
		}


	});
