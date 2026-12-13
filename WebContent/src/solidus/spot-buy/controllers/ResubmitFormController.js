angular.module('Solidus.SpotBuy').controller('ResubmitFormCtrl',
	function ($scope, CallRestApi, ngDialog) {

		var resubmitForm = this;

		resubmitForm.formData = { id: $scope.spotBuyId };

		resubmitForm.submit = function () {
			if (resubmitForm.formData.id) {
				CallRestApi.putRest('spotbuys?operation=resubmit', resubmitForm.formData, function (response) {
					ngDialog.close();
				}, null, 'resubmitForm');
			}
		}

	});
