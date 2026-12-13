angular.module('Solidus.EscalationEmailTemplate').controller('EscalationEmailTemplateFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route) {
		var escalationEmailTemplateForm = this;
		escalationEmailTemplateForm.escalationEmailTemplate = {};
		escalationEmailTemplateForm.appusers = [];
		escalationEmailTemplateForm.escalationEmailTemplate.audiences = [];
		escalationEmailTemplateForm.escalationconfigurations = [];
		escalationEmailTemplateForm.isUpdate = false;
		escalationEmailTemplateForm.departments=[];

		if ($scope.escalationType) {
			var escalationType = $scope.escalationType;
			var titleSuffix;
			if(escalationType === 'NON_CONFORMANCE_ESCALATION')
				titleSuffix = 'Non Conformance';
			else if(escalationType === 'DEFECT_ESCALATION')
				titleSuffix = 'Defect';
			escalationEmailTemplateForm.titleSuffix = titleSuffix;
		}
		
		CallRestApi.getRest('appusers?get=allsupportgroupusers&start=0&length=8000', function (response) {
			angular.forEach(response.data.data, function (value, index) {
				value['name'] = value.firstName + ' ' + value.lastName + '-' + value.userName;
				value.ticked = false;

				if (escalationEmailTemplateForm.escalationEmailTemplate.audiences.length > 0) {
					angular.forEach(escalationEmailTemplateForm.escalationEmailTemplate.audiences, function (audience, index) {
						if (audience.id == value.id) {
							value.ticked = true;
						}
					});
				}
			});
			escalationEmailTemplateForm.appusers = response.data.data;
		}, 'escalationEmailTemplateForm');

		if ($scope.escalationEmailTemplateId) {
			CallRestApi.getRest('escalationemailtemplates/' + $scope.escalationEmailTemplateId, function (response) {
				escalationEmailTemplateForm.escalationEmailTemplate = response.data;

				angular.forEach(escalationEmailTemplateForm.appusers, function (value, index) {
					angular.forEach(escalationEmailTemplateForm.escalationEmailTemplate.audiences, function (audience, index) {
						if (audience.id == value.id) {
							value.ticked = true;
						}
					});
				});
				var name = '';
				if(escalationEmailTemplateForm.escalationEmailTemplate.escalationConfiguration.department)
					name += escalationEmailTemplateForm.escalationEmailTemplate.escalationConfiguration.department.name + ' - ';
				name += escalationEmailTemplateForm.escalationEmailTemplate.escalationConfiguration.level;
				escalationEmailTemplateForm.escalationconfigurations.push({
					id: escalationEmailTemplateForm.escalationEmailTemplate.escalationConfiguration.id, name: name });
				escalationEmailTemplateForm.isUpdate = true;
			}, 'escalationEmailTemplateForm');
		}else{
			CallRestApi.getRest('escalationconfigurations?getBy=escalationType&start=0&length=1000&escalationType=' + $scope.escalationType, function (response) {
				angular.forEach(response.data, function (value, index) {
					if(value.department)
						value.name = value.department.name + ' - ' + value.level;
					else if(value.category)
						value.name = value.category + ' - ' + value.level;
					else
						value.name = value.level;
				});
				escalationEmailTemplateForm.escalationconfigurations = response.data;
			}, 'escalationEmailTemplateForm');
		}

		escalationEmailTemplateForm.submit = function () {
			if ($scope.escalationEmailTemplateId) {
				CallRestApi.putRest('escalationemailtemplates', escalationEmailTemplateForm.escalationEmailTemplate, function (response) {
					ngDialog.close();
				}, null, 'escalationEmailTemplateForm');
			} else {
				CallRestApi.postRest('escalationemailtemplates', escalationEmailTemplateForm.escalationEmailTemplate, function (response) {
					ngDialog.close();
				}, 'escalationEmailTemplateForm');
			}
		}

	});
