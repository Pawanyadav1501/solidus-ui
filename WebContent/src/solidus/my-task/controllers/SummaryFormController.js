angular.module('Solidus.Mytask').controller('InspectionSummaryFormCtrl',
	function ($scope, CallRestApi, ngDialog, $location) {

		var inspectionSummaryForm = this;
		inspectionSummaryForm.formData = { id: $scope.inspectionId };
		inspectionSummaryForm.actionTypes = [{ value: 'ACCEPTED_SAMPLING', label: 'Accepted on Sampling' }, { value: 'ACCEPTED_DEVIATION', label: 'Accepted on Deviation' },
							{ value: 'ACCEPTED_SCREENING', label: 'Accepted after Screening' }, { value: 'ACCEPTED_REWORK', label: 'Accepted after Rework' }, { value: 'REJECTED', label: 'Rejected' }];

		inspectionSummaryForm.submit = function () {
			if (inspectionSummaryForm.formData.id) {
				CallRestApi.putRest('inspections?operation=submit', inspectionSummaryForm.formData, function (response) {
					ngDialog.close();
					$location.path('/premytasks');
				}, null, 'inspectionSummaryForm');
			}
		}

	});
