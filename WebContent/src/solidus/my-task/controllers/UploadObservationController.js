angular.module('Solidus.Mytask').controller('UploadObservation',
	function ($rootScope, $scope, $filter) {

		var uploadObservation = this;
		uploadObservation.ticksArray = [];

		getPrecision = function (question) {
			var precision = 2;
			if (question.expectedValue.countDecimals() > precision)
				precision = question.expectedValue.countDecimals();
			if (question.negativeLimit.countDecimals() > precision)
				precision = question.negativeLimit.countDecimals();
			if (question.positiveLimit.countDecimals() > precision)
				precision = question.positiveLimit.countDecimals();
			return precision;
		}
		getTicksArray = function(question, precision) {
			var ticksArray = [parseFloat($filter('customNumber')(question.expectedValue - question.negativeLimit, precision))];
			var tickInterval = ((question.expectedValue + question.positiveLimit) - (question.expectedValue - question.negativeLimit)) / 35;
			for (var i = 1; i < 35; i++)
				ticksArray.push(parseFloat($filter('customNumber')((question.expectedValue - question.negativeLimit) + (tickInterval * i), precision)));
			ticksArray.push(parseFloat($filter('customNumber')(question.expectedValue + question.positiveLimit, precision)));
			return ticksArray;
		}

		function unique(value, index, self) {
			return self.indexOf(value) === index;
		}

		var question = $scope.answers[$scope.answerIndex].question;
		if(question) {
			var precision = getPrecision(question);
			uploadObservation.ticksArray = getTicksArray(question, precision).filter(unique);
		}

		uploadObservation.fillObservation = function (value) {
			if (value) {
				$scope.answers[$scope.answerIndex].observations[$scope.observationIndex].observation = value;
				$scope.closeThisDialog();
			}
		}

		uploadObservation.cancel = function () {
			$scope.closeThisDialog();
		}

	});
