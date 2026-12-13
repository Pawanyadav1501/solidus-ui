angular.module('Solidus.SSCRule').controller('SSCRuleFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route) {
	
		var sscRuleForm = this;
		sscRuleForm.formData = { };
		sscRuleForm.materialGroups = [];
		sscRuleForm.isUpdate = false;
		
		if ($scope.sscRuleId) {
			CallRestApi.getRest('sscrules/' + $scope.sscRuleId, function (response) {
				sscRuleForm.formData = response.data;
				sscRuleForm.materialGroups.push(sscRuleForm.formData.materialGroup);
				sscRuleForm.isUpdate = true;
			}, 'sscRuleForm');
		} else {
			CallRestApi.getRest('materialgroups?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
				sscRuleForm.materialGroups = response.data.data;
				if(sscRuleForm.materialGroups.length === 1)
					sscRuleForm.formData.materialGroup = sscRuleForm.materialGroups[0];
			}, 'sscRuleForm');
		}
		
		sscRuleForm.submit = function () {
			if (sscRuleForm.formData.id) {
				CallRestApi.putRest('sscrules', sscRuleForm.formData, function (response) {
					ngDialog.close();
				}, null, 'sscRuleForm');
			} else {
				CallRestApi.postRest('sscrules', sscRuleForm.formData, function (response) {
					ngDialog.close();
				}, 'sscRuleForm');
			}
		}

	});
