angular.module('Solidus.SamplingPlanIQC').controller('SamplingPlanIQCFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, UtilsService, ENVIRONMENT_TYPE) {

		var samplingPlanIQCForm = this;

		samplingPlanIQCForm.formData = {};

		if ($scope.samplingPlanId) {
			CallRestApi.getRest('samplingplansiqc/' + $scope.samplingPlanId, function (response) {
				samplingPlanIQCForm.formData = response.data;
			}, 'samplingPlanIQCForm');
		}
		
		samplingPlanIQCForm.submit = function () {
			if (samplingPlanIQCForm.formData.id) {
				CallRestApi.putRest('samplingplansiqc', samplingPlanIQCForm.formData, function (response) {
					ngDialog.close();
				}, null, 'samplingPlanIQCForm');
			} else {
				CallRestApi.postRest('samplingplansiqc', samplingPlanIQCForm.formData, function (response) {
					ngDialog.close();
				}, 'samplingPlanIQCForm');
			}
		}

		samplingPlanIQCForm.deleteValue = function (position) {
			bootbox.confirm({
				message:"Are you sure you want to delete ?",
				title:'Delete',
                callback: function(data) {
                	if(data)
                		samplingPlanIQCForm.formData.limits.splice(position, 1);
            	}
			});
		}

	});
