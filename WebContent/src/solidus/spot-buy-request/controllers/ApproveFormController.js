angular.module('Solidus.SpotBuyRequest').controller('SpotBuyRequestApproveFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $routeParams) {

		var spotBuyRequestApproveForm = this;
		spotBuyRequestApproveForm.isAuthorisedDistributor = false;
		
		if($rootScope.spotBuyRequestAction)
			$rootScope.spotBuyRequestAction = null;
		
		var url = '';
		if ($routeParams.level) {
			var level = $routeParams.level;
			url = 'spotbuyrequests/' + $routeParams.level;
			if (level === 'level3')
				spotBuyRequestApproveForm.isAuthorisedDistributor = true;
		}

		spotBuyRequestApproveForm.formData = { spotBuyRequest: { id: $scope.spotBuyRequestId } };
		spotBuyRequestApproveForm.teamMembers = [];
		spotBuyRequestApproveForm.isResponsiblePerson = false;

		if($scope.spotBuyRequestTeamUrl) {
			spotBuyRequestApproveForm.isResponsiblePerson = true;
			CallRestApi.getRest($scope.spotBuyRequestTeamUrl, function (response) {
				spotBuyRequestApproveForm.teamMembers = response.data.members;
				angular.forEach(spotBuyRequestApproveForm.teamMembers, function (member, index) {
					member.name = member.firstName + ' ' + member.lastName + ' (' + member.userName + ')';
				});
			}, 'spotBuyRequestApproveForm');
		}
		
		spotBuyRequestApproveForm.submit = function () {
			if (spotBuyRequestApproveForm.formData.spotBuyRequest.id && $scope.spotBuyRequestApprovalUrl) {
				CallRestApi.putRest($scope.spotBuyRequestApprovalUrl, spotBuyRequestApproveForm.formData, function (response) {
					ngDialog.close();
				}, null, 'spotBuyRequestApproveForm');
			}
		}

	});
