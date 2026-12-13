angular.module('Solidus.CTQParamenter').controller('CTQParamenterFormCtrl',
	function ($rootScope, $scope, CallRestApi, $location, BASE_URL, ngDialog, $routeParams, Lightbox, $filter) {

		var ctqParameterForm = this;

		ctqParameterForm.ctqParamenter = {};
		ctqParameterForm.ctqParamenter.parameterValues = [];
		ctqParameterForm.isUpdate = false;

		if (parseInt($routeParams.ctqParameterId)) {
			ctqParameterForm.ctqParamenter = { 'id': parseInt($routeParams.ctqParameterId) };
			CallRestApi.getRest('ctqparameters/' + parseInt($routeParams.ctqParameterId), function (response) {
				ctqParameterForm.ctqParamenter = response.data;
				delete ctqParameterForm.ctqParamenter.dateWaiseParameters;
				ctqParameterForm.isUpdate = true;
				if (ctqParameterForm.ctqParamenter.parameterValues == null) {
					ctqParameterForm.ctqParamenter.parameterValues = [];
					if (ctqParameterForm.ctqParamenter.processStage) {
						var parameterSize = ctqParameterForm.ctqParamenter.processStage.parameterSize ? ctqParameterForm.ctqParamenter.processStage.parameterSize : 5;
						for (var i = 0; i < parameterSize; i++) {
							ctqParameterForm.ctqParamenter.parameterValues.push({ 'value': '' });
						}
					}
				}
			}, 'ctqParameterForm');
		} else {
			ctqParameterForm.ctqParamenter.processStage = {};
			if (parseInt($routeParams.processStageId)) {
				CallRestApi.getRest('processstages/' + parseInt($routeParams.processStageId), function (response) {
					if (response.data) {
						ctqParameterForm.ctqParamenter.processStage = response.data;
						var parameterSize = response.data.parameterSize ? response.data.parameterSize : 5;
						for (var i = 0; i < parameterSize; i++) {
							ctqParameterForm.ctqParamenter.parameterValues.push({ 'value': '' });
						}
					}
				}, 'ctqParameterForm');
			}
		}

		ctqParameterForm.submitt = function () {
			if (ctqParameterForm.ctqParamenter.id) {
				CallRestApi.putRest('ctqparameters', ctqParameterForm.ctqParamenter, function (response) {
					var url = "/ctqparameters/" + ctqParameterForm.ctqParamenter.id;
					$location.path(url);
				}, null, 'ctqParameterForm');
			} else {
				CallRestApi.postRest('ctqparameters', ctqParameterForm.ctqParamenter, function (response) {
					var url = "/prectqparameters";
					$location.path(url);
				}, 'ctqParameterForm');
			}
		}
	});
