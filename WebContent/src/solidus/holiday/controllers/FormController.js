angular.module('Solidus.Holiday').controller('HolidayFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route,$filter) {
		var holidayForm = this;
		holidayForm.holiday = {};
	
		if($scope.holidayId) {
			CallRestApi.getRest('holidays/' + $scope.holidayId, function(response) {
				holidayForm.holiday = response.data;
				holidayForm.holiday.date = new Date(response.data.date);
			}, 'holidayForm');
		}
		
		holidayForm.datePickerOptions = {
				singleDatePicker: true,
		        showDropdowns: true,
		        timePicker:false,
				locale: {
					format: 'DD-MM-YYYY',
					cancelLabel: 'Clear'
				}
			};
		
		holidayForm.submit = function() {
			if(holidayForm.holiday.date){
				holidayForm.holiday.date=$filter('date')(new Date(holidayForm.holiday.date), 'dd-MM-yyyy');
			}
			if($scope.holidayId) {
				CallRestApi.putRest('holidays', holidayForm.holiday, function(response) {
					ngDialog.close();
				}, null, 'holidayForm');
			} else {
				CallRestApi.postRest('holidays', holidayForm.holiday, function(response) {
					ngDialog.close();
				}, 'holidayForm');
			}
		}
	});
