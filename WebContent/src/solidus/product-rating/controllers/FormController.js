angular.module('Solidus.ProductRating').controller('ProductRatingFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog) {
	
		var productRatingForm = this;
		
		productRatingForm.formData = {};

		if ($scope.productRatingId) {
			CallRestApi.getRest('productratings/' + $scope.productRatingId, function (response) {
				productRatingForm.formData = response.data;
			}, 'productRatingForm');
		}

		productRatingForm.submit = function () {
			if ($scope.productRatingId) {
				CallRestApi.putRest('productratings', productRatingForm.formData, function (response) {
					ngDialog.close();
				}, null, 'productRatingForm');
			} else {
				CallRestApi.postRest('productratings', productRatingForm.formData, function (response) {
					ngDialog.close();
				}, 'productRatingForm');
			}
		}
	});
