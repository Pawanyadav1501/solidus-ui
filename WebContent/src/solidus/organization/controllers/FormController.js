angular.module('Solidus.Organization').controller('OrganizationFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route) {

		var organizationForm = this;
		organizationForm.organization = { themeColor: '3DCD58' };
		organizationForm.options = {};
		organizationForm.states = [];
		organizationForm.cities = [];

		CallRestApi.getRest('countries?start=0&length=300', function (response) {
			organizationForm.countries = response.data.data;
		}, 'organizationForm');

		organizationForm.changeCountry = function () {
			organizationForm.states = [];
			organizationForm.organization.state = null;
			organizationForm.cities = [];
			organizationForm.organization.city = null;
			if (organizationForm.organization.country.id) {
				CallRestApi.getRest('states?getByCountry&countryId=' + organizationForm.organization.country.id + '&start=0&length=100', function (response) {
					organizationForm.states = response.data.data;
				}, 'organizationForm');
			}
		}

		organizationForm.changeState = function () {
			organizationForm.cities = [];
			organizationForm.organization.city = null;
			if (organizationForm.organization.state.id) {
				CallRestApi.getRest('cities?getByState&stateId=' + organizationForm.organization.state.id + '&start=0&length=100', function (response) {
					organizationForm.cities = response.data.data;
				}, 'organizationForm');
			}
		}

		if ($scope.organizationId) {
			CallRestApi.getRest('organizations/' + $scope.organizationId, function (response) {
				organizationForm.organization = response.data;
				if (organizationForm.organization.country.id) {
					CallRestApi.getRest('states?getByCountry&countryId=' + organizationForm.organization.country.id + '&start=0&length=100', function (response) {
						organizationForm.states = response.data.data;
					}, 'organizationForm');	
					if(organizationForm.organization.state.id){
						CallRestApi.getRest('cities?getByState&stateId=' + organizationForm.organization.state.id + '&start=0&length=100', function (response) {
							organizationForm.cities = response.data.data;	
						}, 'organizationForm');
					}
				} 
			}, 'organizationForm');
		}

		organizationForm.submit = function () {
			if ($scope.organizationId) {
				CallRestApi.putRest('organizations', organizationForm.organization, function (response) {
					ngDialog.close();
					$route.reload();
				}, null, 'organizationForm');
			} else {
				CallRestApi.postRest('organizations', organizationForm.organization, function (response) {
					ngDialog.close();
					$route.reload();
				}, 'organizationForm');
			}
		}

		organizationForm.options = {
			format: 'hex',
			swatchPos: 'right',
			swatchBootstrap: false,
			pos: 'top left',
			close: {
		        show: true,
		        label: 'Close',
		        class: 'btn btn-xs',
		    },
		    clear: {
		        show: true,
		        label: 'Clear',
		        class: 'btn btn-xs',
		    }
		};

		$scope.uploadImage = function () {
			var file = $scope.logoPath;
			var fd = new FormData();
			fd.append('file', file);
			$rootScope.errors = [];
			CallRestApi.postRestFile('files', fd, function (response) {
				organizationForm.organization.logoPath = response.data.filePath;
			}, 'organizationForm');
		}

	});
