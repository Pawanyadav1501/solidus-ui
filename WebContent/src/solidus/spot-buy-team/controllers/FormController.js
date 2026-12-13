angular.module('Solidus.SpotBuyTeam').controller('SpotBuyTeamFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog) {
	
		var spotBuyTeamForm = this;
		spotBuyTeamForm.formData = {};
		spotBuyTeamForm.appusers = [];
		spotBuyTeamForm.formData.members = [];
		spotBuyTeamForm.isUpdate = false;

        spotBuyTeamForm.types = [ {value: 'SPOT_BUY_TEAM', label: 'Spot Buy Team'}, {value: 'SPOT_BUY_REQUEST_TEAM', label: 'Spot Buy Request Team'} ];
        spotBuyTeamForm.levels = [];
		
		CallRestApi.getRest('appusers?getAllSupervisors&start=0&length=5000', function (response) {
			angular.forEach(response.data, function (value, index) {
				value.name = value.firstName + ' ' + value.lastName + '-' + value.userName;
				value.ticked = false;
				if (spotBuyTeamForm.formData) {
					if (spotBuyTeamForm.formData.members.length > 0) {
						angular.forEach(spotBuyTeamForm.formData.members, function (audience, index) {
							if (audience.id == value.id)
								value.ticked = true;
						});
					}
				}
			});
			spotBuyTeamForm.appusers = response.data;
		}, 'spotBuyTeamForm');

		if ($scope.spotBuyTeamId) {
			CallRestApi.getRest('spotbuyteams/' + $scope.spotBuyTeamId, function (response) {
				spotBuyTeamForm.formData = response.data;

				spotBuyTeamForm.onTypeChange();
				spotBuyTeamForm.isUpdate = true;
				
				angular.forEach(spotBuyTeamForm.appusers, function (value, index) {
					angular.forEach(spotBuyTeamForm.formData.members, function (audience, index) {
						if (audience.id == value.id)
							value.ticked = true;
					});
				});
			}, 'spotBuyTeamForm');
		}
		
		spotBuyTeamForm.onTypeChange = function() {
			spotBuyTeamForm.levels = [];
			if(spotBuyTeamForm.formData.type === 'SPOT_BUY_TEAM')
		        spotBuyTeamForm.levels = [ {value: 'LEVEL_1', label: 'Level 1'}, {value: 'LEVEL_2', label: 'Level 2'} ];
			else if(spotBuyTeamForm.formData.type === 'SPOT_BUY_REQUEST_TEAM')
		        spotBuyTeamForm.levels = [ {value: 'LEVEL_1', label: 'Level 1'}, {value: 'LEVEL_2', label: 'Level 2'},
		                                  {value: 'LEVEL_3', label: 'Level 3'}, {value: 'LEVEL_4', label: 'Level 4'}];
		}

		spotBuyTeamForm.submit = function () {
			if (spotBuyTeamForm.formData.id) {
				CallRestApi.putRest('spotbuyteams', spotBuyTeamForm.formData, function (response) {
					ngDialog.close();
				}, null, 'spotBuyTeamForm');
			} else {
				CallRestApi.postRest('spotbuyteams', spotBuyTeamForm.formData, function (response) {
					ngDialog.close();
				}, 'spotBuyTeamForm');
			}
		}

	});
