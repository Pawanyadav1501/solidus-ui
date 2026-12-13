angular.module('Solidus.Common').service('LoginService',
	function($rootScope, CallRestApi) {

		var service = this;

			service.getMobileApp = function () {
				var mobileApp = {};
				CallRestApi.getRest('mobileapps/scan?start=0&length=1', function (response) {
					if (response.data) {
						mobileApp.id = response.data.id;
						mobileApp.version = response.data.version;
						mobileApp.updateAvailable = response.data.updateAvailable;
						mobileApp.releaseNote = "What's new? \n" + response.data.releaseNote;
					}
				}, null);
				return mobileApp;
			}

	});
