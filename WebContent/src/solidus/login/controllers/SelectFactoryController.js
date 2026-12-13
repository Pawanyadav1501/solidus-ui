angular.module('Solidus.Login').controller('SelectFactoryCtrl',
	function ($rootScope, $scope, CallRestApi, $localStorage, UtilsService, $location) {
		var selectFactoryForm = this;
		selectFactoryForm.factories = [];
		selectFactoryForm.factory = {}

		redirectApplication = function () {
			if (selectFactoryForm.factory.id) {
				$localStorage.logedInUser.factoryId = selectFactoryForm.factory.id;
				$localStorage.lastTokenGenrationTime = new Date().getTime();
				$rootScope.$broadcast('onCurrentUser', $localStorage.logedInUser);

				if (!UtilsService.checkForActions()) {
					$scope.closeThisDialog();
					$location.url('/dashbord');
				}
			}
		}

		CallRestApi.getRest('factories?start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
			selectFactoryForm.factories = response.data.data;
			if (selectFactoryForm.factories.length === 1) {
				selectFactoryForm.factory = selectFactoryForm.factories[0];
				redirectApplication();
			}
		}, 'selectFactoryForm');

		function getFactoryName(factoryId) {
			var factoryName = '';
			angular.forEach(selectFactoryForm.factories, function (value, index) {
				if (factoryId === value.id)
					factoryName = ' - ' + value.name;
			});
			return factoryName;
		}

		selectFactoryForm.save = function () {
			if (selectFactoryForm.factory.id) {
				CallRestApi.putRest('loginwithfactory/' + selectFactoryForm.factory.id, null, function (response) {
					$localStorage.logedInUser.authToken = response.data.token;
					$localStorage.logedInUser.expirationTime = response.data.expirationTime;
					$localStorage.logedInUser.factoryName = getFactoryName(selectFactoryForm.factory.id);
					redirectApplication();
				}, null, 'selectFactoryForm');
			}
		}

	});
