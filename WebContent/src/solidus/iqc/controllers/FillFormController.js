angular.module('Solidus.IQC').controller('FillFormFormCtrl',
	function ($scope, ngDialog, $rootScope, CallRestApi, $location, $route) {
	
		var fillFormForm = this;
		fillFormForm.formData = { formId: $scope.formId, spotBuy : {id: $scope.spotBuyId} };
		fillFormForm.formData.fieldSubmissions = [];
        fillFormForm.confirmationOptions = [ {value: true, label: 'Yes'}, {value: false, label: 'No'} ]
        fillFormForm.minDates = [];
        fillFormForm.maxDates = [];

		$rootScope.errors = [];
		
		if ($scope.formId) {
			CallRestApi.getRest('forms/' + $scope.formId, function (response) {
				fillFormForm.data = response.data;
				angular.forEach(response.data.formFields, function (formField, index) {
					if(formField.field.type === 'DATE' && formField.field.dateRestriction) {
						var today = new Date();
						var dateRestriction = formField.field.dateRestriction;
						if(dateRestriction === 'GREATER_THAN_CURRENT')
							setMinMaxDates(today.setDate(today.getDate() + 1), null, index);
						else if(dateRestriction === 'GREATER_THAN_EQUALS_CURRENT')
							setMinMaxDates(today, null, index);
						else if(dateRestriction === 'LESS_THAN_CURRENT')
							setMinMaxDates(null, today.setDate(today.getDate() - 1), index);
						else if(dateRestriction === 'LESS_THAN_EQUALS_CURRENT')
							setMinMaxDates(null, today, index);
					} else
						setMinMaxDates(null, null, index);
					fillFormForm.formData.fieldSubmissions.push({formField: formField, field: formField.field, spotBuy : {id: $scope.spotBuyId},
							value: formField.field.defaultValue, valueNumeric: formField.field.defaultNumeric, valueBoolean: formField.field.defaultBoolean, valueDescription: formField.field.defaultDescription });
				});
			}, 'fillFormForm');
		}
		setMinMaxDates = function (minDate, maxDate, index) {
	        fillFormForm.minDates[index] = minDate;
	        fillFormForm.maxDates[index] = maxDate;
		}

		
		fillFormForm.save = function () {
			CallRestApi.putRest('iqcs/submitform', fillFormForm.formData, function (response) {
				ngDialog.close();
				var url = '';
				if($scope.checklistId) {
					url = '/iqcs/' + $scope.checklistId + '/' + $scope.spotBuyId;
	                if($scope.sampleInspectionId)
	                	url += '/' + $scope.sampleInspectionId;
				} else
					url = '/iqcdetails/' + $scope.spotBuyId;
				$location.path(url);
			}, null, 'fillFormForm');
		}

	});
