angular.module('Solidus.MobileApp').controller('MobileAppFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog) {

		var mobileAppForm = this;
		mobileAppForm.formData = {};
		mobileAppForm.organizations = [];
		mobileAppForm.currentVersion = null;
		mobileAppForm.nextVersion = null;
		mobileAppForm.readOnlyReleaseType = false;

		CallRestApi.getRest('organizations?start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
			mobileAppForm.organizations = response.data.data;
		}, 'mobileAppForm');

		mobileAppForm.onOrganizationChange = function () {
			if (mobileAppForm.formData.organization.id) {
				CallRestApi.getRest('mobileapps/organization/' + mobileAppForm.formData.organization.id, function (response) {
					if (response.data) {
						mobileAppForm.currentVersion = response.data.version;
						mobileAppForm.calculateNextVersion();
						mobileAppForm.readOnlyReleaseType = false;
					} else {
						mobileAppForm.currentVersion = null;
						mobileAppForm.nextVersion = "1.0.0";
						mobileAppForm.formData.releaseType = 'Major';
						mobileAppForm.readOnlyReleaseType = true;
					}
				}, 'mobileAppForm');
			}
		}
		mobileAppForm.calculateNextVersion = function() {
			var currentVersion = mobileAppForm.currentVersion;
			var releaseType = mobileAppForm.formData.releaseType;
			if (currentVersion && releaseType) {
				var currentVersionArray = currentVersion.split('.');
				var currentMajor = parseInt(currentVersionArray[0]);
				var currentMinor = parseInt(currentVersionArray[1]);
				var currentPatch = parseInt(currentVersionArray[2]);
				var nextVersion = "";
				if (releaseType === 'Major') {
					nextVersion += currentMajor + 1;
					nextVersion += ".0.0";
				} else if (releaseType === 'Minor') {
					nextVersion += currentMajor + ".";
					nextVersion += currentMinor + 1;
					nextVersion += ".0";
				} else {
					nextVersion += currentMajor + ".";
					nextVersion += currentMinor + ".";
					nextVersion += currentPatch + 1;
				}
				mobileAppForm.nextVersion = nextVersion;
			}
		}

		mobileAppForm.submit = function () {
			CallRestApi.postRest('mobileapps', mobileAppForm.formData, function (response) {
				ngDialog.close();
			}, 'mobileAppForm');
		}

		$scope.uploadImage = function () {
			var file = $scope.appPath;
			var fd = new FormData();
			fd.append('file', file);
			$rootScope.errors = [];
			CallRestApi.postRestFile('files/uploadApp', fd, function (response) {
				mobileAppForm.formData.path = response.data.filePath;
			}, 'mobileAppForm');
		}

	});
