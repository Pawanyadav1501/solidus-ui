angular.module('Solidus.DefectTeam').controller('DefectTeamFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route) {
		var defectTeamForm = this;
		defectTeamForm.defectTeam = {};
		defectTeamForm.appusers = [];
		defectTeamForm.defectTeam.members = [];

		CallRestApi.getRest('appusers?get=allsupportgroupusers&start=0&length=8000', function (response) {
			angular.forEach(response.data.data, function (value, index) {
				value['name'] = value.firstName + ' ' + value.lastName + '-' + value.userName;
				value.ticked = false;
				if (defectTeamForm.defectTeam) {
					if (defectTeamForm.defectTeam.members.length > 0) {
						angular.forEach(defectTeamForm.defectTeam.members, function (audience, index) {
							if (audience.id == value.id) {
								value.ticked = true;
							}
						});
					}
				}
			});
			defectTeamForm.appusers = response.data.data;
		}, 'defectTeamForm');

		if ($scope.defectTeamId) {
			CallRestApi.getRest('defectteams/' + $scope.defectTeamId, function (response) {
				defectTeamForm.defectTeam = response.data;

				angular.forEach(defectTeamForm.appusers, function (value, index) {
					angular.forEach(defectTeamForm.defectTeam.members, function (audience, index) {
						if (audience.id == value.id) {
							value.ticked = true;
						}
					});
				});
			}, 'defectTeamForm');
		} else {
			CallRestApi.getRest('defectteams?find=existingOne&start=0&length=1000', function (response) {
				if(response.data) {
					defectTeamForm.defectTeam = response.data;
	
					angular.forEach(defectTeamForm.appusers, function (value, index) {
						angular.forEach(defectTeamForm.defectTeam.members, function (audience, index) {
							if (audience.id == value.id) {
								value.ticked = true;
							}
						});
					});
				}
			}, 'defectTeamForm');
		}

		defectTeamForm.submit = function () {
			if (defectTeamForm.defectTeam.id) {
				CallRestApi.putRest('defectteams', defectTeamForm.defectTeam, function (response) {
					ngDialog.close();
				}, null, 'defectTeamForm');
			} else {
				CallRestApi.postRest('defectteams', defectTeamForm.defectTeam, function (response) {
					ngDialog.close();
				}, 'defectTeamForm');
			}
		}

	});
