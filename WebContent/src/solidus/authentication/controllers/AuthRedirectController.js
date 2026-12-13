angular.module('Solidus.Authentication').controller('AuthRedirectCtrl',
	function ($scope, $rootScope, $routeParams, $location, CallRestApi, $localStorage, UtilsService,
			USER_ROLE, ngDialog, ENVIRONMENT_TYPE, LoginService) {

		var authRedirect = this;
		authRedirect.error = null;

		var sesaid = null;
		if ($routeParams.sesaid)
			sesaid = $routeParams.sesaid;

		var ssotoken = null;
		if ($routeParams.ssotoken)
			ssotoken = $routeParams.ssotoken;

		var code = null;
		if ($routeParams.code)
			code = $routeParams.code;

		if (!sesaid || !ssotoken || !code || sesaid != atob(code)) {
			authRedirect.error = 'Invalid Login, Please try again!!';
			$('div#logocontainer').hide();
			$('div#invalid').show();
		} else {
			CallRestApi.loginPostRest('sesaidlogin', { userName: sesaid, ssoToken: ssotoken }, function (response) {
				$localStorage.logedInUser = response.data;
				$localStorage.lastTokenGenrationTime = new Date().getTime();
				$localStorage.supervisorLevels = getLevels();
	        	$localStorage.mobileApp = LoginService.getMobileApp();
				$rootScope.$broadcast('onCurrentUser', $localStorage.logedInUser);

				var role = UtilsService.getCurrentUserRole();
				if (role === USER_ROLE.superadmin)
					$location.url('/dashbord');
				else if (role === USER_ROLE.organizationadmin)
					$location.url('/orgadmindashbord');
				else {
					if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.itbu) {
						ngDialog.open({
							templateUrl: 'src/solidus/login/tmpl/factory-form.html',
							controller: 'SelectFactoryCtrl',
							controllerAs: 'selectFactoryForm',
							scope: $scope,
							closeByDocument: false,
							appendClassName: 'model-dark-background'
						});
					} else
						$location.url('/dashbord');
				}
			}, function (response) {
				$('div#logocontainer').hide();
				$('div#invalid').show();
				angular.forEach(response.data, function (value, index) {
					authRedirect.error = value.message;
				});
			});
		}

		getLevels = function () {
			var levels = [];
			var isSupervisor = false;
			angular.forEach($localStorage.logedInUser.roles, function (role, index) {
				if (role.name === USER_ROLE.supervisor)
					isSupervisor = true;
			});
			if (isSupervisor) {
				CallRestApi.getRest('spotbuyteams?getMyTeamsByType&type=SPOT_BUY_REQUEST_TEAM&start=0&length=100', function (response) {
					angular.forEach(response.data, function (value, index) {
						levels.push(value.level);
					});
				}, null);
			}
			return levels;
		}

		authRedirect.backButton = function () {
			$location.url('/');
		}

	});
