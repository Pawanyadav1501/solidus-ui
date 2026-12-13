angular.module('Solidus.Login').controller('FirstLoginCtrl',
    function ($scope, $rootScope, $location, CallRestApi, $localStorage, UtilsService,
    		USER_ROLE, ngDialog, ENVIRONMENT_TYPE, LoginService) {
	
        var firstLogin =this;
        firstLogin.user={};
        
        firstLogin.changePassword = function() {
        	CallRestApi.changePasswordPutRest('credentials', firstLogin.user, function(response) {
        		$localStorage.logedInUser = $localStorage.logedInTempData;
            	$localStorage.supervisorLevels = getLevels();
            	$localStorage.mobileApp = LoginService.getMobileApp();
        		$rootScope.$broadcast('onCurrentUser', $localStorage.logedInUser); 
        		$localStorage.logedInTempData = null;
        		
        		var role = UtilsService.getCurrentUserRole();
        		if(role === USER_ROLE.superadmin)
        			$location.url('/dashbord');
        		else if(role === USER_ROLE.organizationadmin)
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
        			} else if (!UtilsService.checkForActions())
            			$location.url('/dashbord');
        		}
        		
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