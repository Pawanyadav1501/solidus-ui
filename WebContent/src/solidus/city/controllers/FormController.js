angular.module('Solidus.City').controller('CityFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route) {

		var cityForm = this;
		cityForm.city = {};
		cityForm.countries = [];
		cityForm.states = [];
		cityForm.country = {};
		cityForm.isUpdate = false;

		if ($scope.cityId) {
			CallRestApi.getRest('cities/' + $scope.cityId, function (response) {
				cityForm.city = response.data;
				cityForm.states.push(cityForm.city.state);
				cityForm.country = cityForm.city.state.country;
				cityForm.countries.push(cityForm.city.state.country);
				cityForm.isUpdate = true;
			}, 'cityForm');
		} else {
			CallRestApi.getRest('countries?start=0&length=300', function (response) {
				cityForm.countries = response.data.data;
			}, 'cityForm');
		}

		cityForm.changeCountry = function () {
			cityForm.states = [];
			cityForm.city.state = null;
			CallRestApi.getRest('states?getByCountry&countryId=' + cityForm.country.id + '&start=0&length=100', function (response) {
				cityForm.states = response.data.data;
			}, 'cityForm');
		}

		cityForm.submit = function () {
			if ($scope.cityId) {
				CallRestApi.putRest('cities', cityForm.city, function (response) {
					ngDialog.close();
					$route.reload();
				}, null, 'cityForm');
			} else {
				CallRestApi.postRest('cities', cityForm.city, function (response) {
					ngDialog.close();
					$route.reload();
				}, 'cityForm');
			}
		}

	});
