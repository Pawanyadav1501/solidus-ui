angular.module('Solidus.LogisticForm').controller('LogisticFormDetailCtrl',
	function ($rootScope, $scope, CallRestApi, BASE_URL, Lightbox, $filter) {

		var logisticFormDetail = this;
		logisticFormDetail.data = {};

		if ($scope.formId) {
			CallRestApi.getRest('forms/' + $scope.formId, function (response) {
				if (response.data) {
					response.data.formFields = $filter('orderBy')(response.data.formFields, 'ordering', false)
				}
				response.data.formFields = response.data.formFields.sort(function (a, b) { return a.ordering - b.ordering });
				logisticFormDetail.data = response.data;
				angular.forEach(logisticFormDetail.data.formFields, function(value, index) {
					var type = value.field.type;
					value.field.type = type === 'TEXTBOX' ? 'Textbox / Normal' : type === 'TEXTAREA' ? 'Textarea / Descriptive' : type === 'NUMERIC' ? 'Numeric'
							: type === 'DATE' ? 'Date' : type === 'SELECTOR' ? 'Selector' : type === 'YES_NO' ? 'Yes / No' : '';
				});
			});
		}

	});


