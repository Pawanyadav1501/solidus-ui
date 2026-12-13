var solidusCommon = angular.module('Solidus.Common').controller('MainCtrl',
		MainCtrl);

function MainCtrl($location, $scope, $rootScope, $localStorage, UtilsService,
		USER_ROLE, ngDialog, CallRestApi, $filter, $timeout, BASE_URL,
		ENVIRONMENT_TYPE) {

	var main = this;

	main.isLoggedIn = null;
	main.userRole = null;
	main.loginDateAndTime = null;
	main.userRoles = [];
	main.environment = {};

	$scope.$on('onCurrentUser', function(event, args) {
		main.isLoggedIn = UtilsService.getCurrentUser();
		main.userRole = UtilsService.getCurrentUserRole();
		main.userRoles = UtilsService.getCurrentUserRoles();
		main.loginDateAndTime = UtilsService.getLoginDateAndTime();
		main.environment = UtilsService.getEnvironmentValues();
		main.supervisorLevels = UtilsService.getSupervisorLevels();
		main.mobileApp = UtilsService.getMobileApp();
	});

	/*
	 * var config = { apiKey: "AIzaSyAyqdh3TC1NJYm7YKEi1WG_rlr_b3_KT00",
	 * authDomain: "ready-reckoner-a8b9a.firebaseapp.com", databaseURL:
	 * "https://ready-reckoner-a8b9a.firebaseio.com", projectId:
	 * "ready-reckoner-a8b9a", storageBucket:
	 * "ready-reckoner-a8b9a.appspot.com", messagingSenderId: "956724393868" };
	 * firebase.initializeApp(config);
	 * 
	 * navigator.serviceWorker.register("firebase-messaging-sw.js", {scope:
	 * "firebase-cloud-messaging-push-scope"}).then(function (registration) {
	 * const messaging = firebase.messaging();
	 * messaging.useServiceWorker(registration);
	 * 
	 * messaging.requestPermission() .then(function() { //
	 * console.log('token'+messaging.requestPermission());
	 * console.log('Notification permission granted.'); return
	 * messaging.getToken(); }).then(function(token) { console.log( token);
	 * }).catch(function(err) { console.log('Unable to get permission to
	 * notify.', err); });
	 * 
	 * messaging.onMessage(function(playload) {
	 * console.log('onMessage',playload); getAllNotification(); });
	 * 
	 * console.log('service worker registered with scope: ',
	 * registration.scope); }).catch(function (err) { alert('error');
	 * console.log('ServiceWorker registration failed: ', err); });
	 * 
	 * 
	 * 
	 * function getAllNotification() { if(main.isLoggedIn){
	 * if(!$rootScope.notificationDialogDetail){ var url = BASE_URL +
	 * "uinotifications?&start=0&length=100&maxResults=10"; callRestGet(url,
	 * function(result){ var uiNotification =
	 * jQuery.parseJSON(result.responseText); if(uiNotification){
	 * angular.forEach(uiNotification.uiNotifications,function(value,index) {
	 * value['notifiedOn']=$filter('date')(new Date(value.notifiedOn),
	 * 'dd/MM/yyyy hh:mm a'); }); } main.notifications=uiNotification;
	 * if(main.notifications.totalResult>0){ ngDialog.close();
	 * $scope.notifications=main.notifications.uiNotifications;
	 * $rootScope.errors =[];
	 * $rootScope.notificationDialogDetail=ngDialog.open({ templateUrl:
	 * 'src/solidus/notification/tmpl/notification-alert.html',
	 * controller:'NotificationAlertCtrl', controllerAs:'notificationAlert',
	 * scope: $scope }); } }); } } }
	 */
	$rootScope.notificationDialogDetail = null;
	/*
	 * setInterval(function(){ if(main.isLoggedIn){
	 * if(!$rootScope.notificationDialogDetail){ var url = BASE_URL +
	 * "uinotifications?&start=0&length=100&maxResults=10"; callRestGet(url,
	 * function(result){ var uiNotification =
	 * jQuery.parseJSON(result.responseText); if(uiNotification){
	 * angular.forEach(uiNotification.uiNotifications,function(value,index) {
	 * value['notifiedOn']=$filter('date')(new Date(value.notifiedOn),
	 * 'dd/MM/yyyy hh:mm a'); }); } main.notifications=uiNotification;
	 * if(main.notifications.totalResult>0){ ngDialog.close();
	 * $scope.notifications=main.notifications.uiNotifications;
	 * $rootScope.errors =[];
	 * $rootScope.notificationDialogDetail=ngDialog.open({ templateUrl:
	 * 'src/solidus/notification/tmpl/notification-alert.html',
	 * controller:'NotificationAlertCtrl', controllerAs:'notificationAlert',
	 * scope: $scope }); } }); } } }, 100000);
	 */

	function isEmpty(value) {
		return (value == null || value.length === 0);
	}

	function callRestGet(url, callbackFunctionSuccess, callbackFunctionFailure,
			asynch) {
		if (isEmpty(asynch)) {
			asynch = true;
		}

		$.ajax({
			type : 'GET',
			url : url,
			contentType : 'application/json; charset=utf-8',
			headers : getCustomHeaders(),
			dataType : 'json',
			async : asynch,
			complete : function(result, textStatus) {
				if (result.status === 200) {
					if (callbackFunctionSuccess != null) {
						callbackFunctionSuccess(result);
					}
				}
			}
		});
	}

	function getCustomHeaders() {
		if (!$localStorage.logedInUser.id) {
			return null;
		}
		var headers = {
			'X-QDISC-USERID' : $localStorage.logedInUser.id,
			'X-QDISC-AUTHTOKEN' : $localStorage.logedInUser.authToken
		}
		return headers;
	}

	main.logout = function() {
		UtilsService.logout();
		main.isLoggedIn = null;
	}

	main.homePage = function() {
		var role = UtilsService.getCurrentUserRole();
		if (role != null) {
			if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous)
				$location.path('/lmnsdashbord');
			else if (role === USER_ROLE.organizationadmin)
				$location.path('/orgadmindashbord');
			else if (role === USER_ROLE.admin || role === USER_ROLE.supervisor)
				$location.path('/factorydashboard');
			else
				$location.path('/dashbord');
		}
	}

	main.markSeenNotification = function() {
		if (main.notifications) {
			main.notifications.totalResult = 0;
			CallRestApi.putRest('uinotifications', null, function(response) {
			});
		}
	}

	main.bulkUpload = function() {
		$rootScope.errors = [];
		ngDialog.open({
			templateUrl : 'src/solidus/admin/tmpl/bulk-upload.html?key=sdsh',
			controller : 'BulkUploadCtrl',
			controllerAs : 'bulkUploadForm',
			scope : $scope
		});
	}

	main.downloadApp = function() {
		var downloadLink = document.createElement('a');
		downloadLink.href = BASE_URL
				+ 'mobileapps/download?start=0&length=1&X-QDISC-AUTHTOKEN='
				+ UtilsService.getAuthenticateToken();
		downloadLink.download = 'qdisc.apk';
		// downloadLink.target = '_blank';
		downloadLink.click();
		main.mobileApp.updateAvailable = false;
	}
};

solidusCommon.filter('customNumber', function($filter) {
	return function(value, fraction) {
		if (value.toString().split('.').length > 1)
			return $filter('number')(value, fraction);
		else
			return value;
	};
});

solidusCommon.filter('range', function() {
	return function(array, length) {
		length = parseInt(length);
		for (var i = 0; i < length; i++)
			array.push(i);
		return array;
	};
});
