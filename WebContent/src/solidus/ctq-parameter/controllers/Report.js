angular.module('Solidus.CheckList').controller('CtqParameterReportCtrl',
	function ($scope, CallRestApi, $ngBootbox) {

		var ctqParameterReport = this;
		ctqParameterReport.ctqParamenter = {};
		ctqParameterReport.mode = [];

		if ($scope.ctqParamenterId) {
			CallRestApi.getRest('ctqparameters/' + $scope.ctqParamenterId, function (response) {
				ctqParameterReport.ctqParamenter = response.data;
				var parameterSize = 5;
				if (ctqParameterReport.ctqParamenter.processStage)
					parameterSize = ctqParameterReport.ctqParamenter.processStage.parameterSize ? ctqParameterReport.ctqParamenter.processStage.parameterSize : 5;
				ctqParameterReport.parameterSize = [];
				for (var i = 0; i < parameterSize; i++)
					ctqParameterReport.parameterSize.push(i);
				ctqParameterReport.mode = [];
				angular.forEach(ctqParameterReport.ctqParamenter.dateWaiseParameters, function (value, index) {
					ctqParameterReport.mode.push('view');
				});
			});
		}

		ctqParameterReport.updateValues = function (data, index) {
			CallRestApi.putRest('ctqparameters?opertaion=updateDateWiseParameter', data, function (response) {
				$ngBootbox.alert('Values successfully updated.');
				ctqParameterReport.mode[index] = 'view';
			}, null, 'ctqParameterReport');
		}

	});
