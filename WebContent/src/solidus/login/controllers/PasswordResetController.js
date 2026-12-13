angular.module('Solidus.Login').controller('PasswordResetCtrl',
	function ($scope, $rootScope, $location, CallRestApi, $localStorage, UtilsService,
			USER_ROLE, ngDialog, $routeParams, LoginService) {
		var passwordReset = this;
		passwordReset.user = {};

		passwordReset.resetPasswordSubmit = function () {
			passwordReset.user['token'] = $routeParams.token;
			CallRestApi.loginPostRest('passwordreset', passwordReset.user, function (response) {
				$localStorage.logedInUser = response.data;
            	$localStorage.supervisorLevels = getLevels();
            	$localStorage.mobileApp = LoginService.getMobileApp();
				$localStorage.lastTokenGenrationTime = new Date();
				$rootScope.$broadcast('onCurrentUser', $localStorage.logedInUser);

				var role = UtilsService.getCurrentUserRole();
	    		if(role === USER_ROLE.superadmin)
	    			$location.url('/dashbord');
	    		else if (role === USER_ROLE.organizationadmin)
					$location.url('/orgadmindashbord');
				else {
        			if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.itbu) {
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
				passwordReset.errors = []
				angular.forEach(response.data, function (value, index) {
					passwordReset.form.$setValidity('server', false)
					passwordReset.errors[index] = value.message
				});
			});
		}
		
        getLevels = function () {
        	var levels = [];
        	var isSupervisor = false;
			angular.forEach($localStorage.logedInUser.roles, function(role, index) {
				if(role.name === USER_ROLE.supervisor)
					isSupervisor = true;
			});
			if(isSupervisor) {
				CallRestApi.getRest('spotbuyteams?getMyTeamsByType&type=SPOT_BUY_REQUEST_TEAM&start=0&length=100', function (response) {
					angular.forEach(response.data, function(value, index) {
						levels.push(value.level);
					});
				}, null);
			}
        	return levels;
        }
        
	});
