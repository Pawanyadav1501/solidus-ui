angular.module('Solidus.CTQParamenter').controller('CTQParamenterSampleFormCtrl',
	function ($rootScope, $scope, CallRestApi, $location, BASE_URL, ngDialog, $routeParams, Lightbox, $filter) {

		var ctqParameterSampleForm = this;

		ctqParameterSampleForm.ctqParamenter = {};
		ctqParameterSampleForm.ctqParamenter.parameterSampleValues = [];
		ctqParameterSampleForm.ctqParamenter.processStage = {};

		if (parseInt($routeParams.processStageId)) {
			CallRestApi.getRest('processstages/' + parseInt($routeParams.processStageId), function (response) {
				if (response.data) {
					ctqParameterSampleForm.ctqParamenter.processStage = response.data;
					var sampleSize = response.data.parameterSize ? 6 * response.data.parameterSize : 6 * 5;
					for (var i = 0; i < sampleSize; i++) {
						ctqParameterSampleForm.ctqParamenter.parameterSampleValues.push({ 'value': '' });
					}
				}
			}, 'ctqParameterSampleForm');
		}

		ctqParameterSampleForm.submitt = function () {
			CallRestApi.postRest('ctqparameters', ctqParameterSampleForm.ctqParamenter, function (response) {
				var url = "/prectqparameters";
				$location.path(url);
			}, 'ctqParameterSampleForm');
		}
	});
