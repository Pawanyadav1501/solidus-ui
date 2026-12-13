angular.module('Solidus.EscalationConfiguration').controller('EscalationConfigurationFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route) {
		var escalationConfigurationForm = this;
		escalationConfigurationForm.escalationConfiguration = {};
		escalationConfigurationForm.isUpdate = false;
		escalationConfigurationForm.departments=[];

		if ($scope.escalationConfigurationId) {
			CallRestApi.getRest('escalationconfigurations/' + $scope.escalationConfigurationId, function (response) {
				escalationConfigurationForm.escalationConfiguration = response.data;
				escalationConfigurationForm.departments.push(escalationConfigurationForm.escalationConfiguration.department);
				escalationConfigurationForm.isUpdate = true;
			}, 'escalationConfigurationForm');
		}else{
			CallRestApi.getRest('departments?columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc&start=0&length=100', function (response) {
				escalationConfigurationForm.departments = response.data.data;
    		 }, 'escalationConfigurationForm');
		}

		if ($scope.escalationType) {
			var escalationType = $scope.escalationType;
			escalationConfigurationForm.escalationConfiguration.escalationType = escalationType;
			var titleSuffix;
			if(escalationType === 'NON_CONFORMANCE_ESCALATION')
				titleSuffix = 'Non Conformance';
			else if(escalationType === 'DEFECT_ESCALATION')
				titleSuffix = 'Defect';
			escalationConfigurationForm.titleSuffix = titleSuffix;
		}
		
		escalationConfigurationForm.submit = function () {
			if ($scope.escalationConfigurationId) {
				CallRestApi.putRest('escalationconfigurations', escalationConfigurationForm.escalationConfiguration, function (response) {
					ngDialog.close();
				}, null, 'escalationConfigurationForm');
			} else {
				CallRestApi.postRest('escalationconfigurations', escalationConfigurationForm.escalationConfiguration, function (response) {
					ngDialog.close();
				}, 'escalationConfigurationForm');
			}
		}

	});
