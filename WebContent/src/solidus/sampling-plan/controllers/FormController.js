angular.module('Solidus.SamplingPlan').controller('SamplingPlanFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, UtilsService, ENVIRONMENT_TYPE) {

		var samplingPlanForm = this;

		samplingPlanForm.formData = {};
		samplingPlanForm.subCategories = [];
		if (UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorVertiv && UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.swatiIndustries && UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.tefabo && UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorLuminous)
			samplingPlanForm.formData.limits = [{}];
		if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo) {
	        CallRestApi.getRest('spotbuysubcategories?type=IQC&start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
				samplingPlanForm.subCategories = response.data.data;
				if (samplingPlanForm.subCategories.length === 1)
					samplingPlanForm.formData.spotBuySubCategory = samplingPlanForm.subCategories[0];
			}, 'samplingPlanForm');
		}

		samplingPlanForm.levels = [{value: 'S1', label: 'S1'}, {value: 'S2', label: 'S2'}, {value: 'S3', label: 'S3'},
            {value: 'S4', label: 'S4'}, {value: 'I', label: 'I'}, {value: 'II', label: 'II'}, {value: 'III', label: 'III'}];
		samplingPlanForm.aqls = [{value: 'AQL 0.15', label: 'AQL 0.15'}, {value: 'AQL 0.25', label: 'AQL 0.25'}, {value: 'AQL 0.40', label: 'AQL 0.40'}, {value: 'AQL 0.65', label: 'AQL 0.65'}, {value: 'AQL 1.0', label: 'AQL 1.0'},
		                           {value: 'AQL 1.5', label: 'AQL 1.5'}, {value: 'AQL 2.5', label: 'AQL 2.5'}, {value: 'AQL 4.0', label: 'AQL 4.0'}, {value: 'AQL 6.5', label: 'AQL 6.5'}];

		if ($scope.samplingPlanId) {
			CallRestApi.getRest('samplingplans/' + $scope.samplingPlanId, function (response) {
				samplingPlanForm.formData = response.data;
			}, 'samplingPlanForm');
		}
		
		samplingPlanForm.submit = function () {
			if (samplingPlanForm.formData.id) {
				CallRestApi.putRest('samplingplans', samplingPlanForm.formData, function (response) {
					ngDialog.close();
				}, null, 'samplingPlanForm');
			} else {
				CallRestApi.postRest('samplingplans', samplingPlanForm.formData, function (response) {
					ngDialog.close();
				}, 'samplingPlanForm');
			}
		}

		samplingPlanForm.addValue = function () {
			samplingPlanForm.formData.limits.push({});
		};

		samplingPlanForm.deleteValue = function (position) {
			bootbox.confirm({
				message:"Are you sure you want to delete ?",
				title:'Delete',
                callback: function(data) {
                	if(data)
                		samplingPlanForm.formData.limits.splice(position, 1);
            	}
			});
		}

	});
