angular.module('Solidus.FaultIntimation').controller('FaultIntimationCloseFormCtrl',
	function($rootScope, $scope, CallRestApi, ngDialog, $route, UtilsService) {

		var faultIntimationCloseForm = this;
		faultIntimationCloseForm.faultIntimation = {};
		faultIntimationCloseForm.formData = {};

		if ($rootScope.faultIntimationAction)
			$rootScope.faultIntimationAction = null;

		if ($scope.faultIntimationId) {
			CallRestApi.getRest('faultintimations/' + $scope.faultIntimationId, function(response) {
				var status = response.data.status;
				response.data.status = status === 'OPEN' ? 'Open' : status === 'ACTION_REQUIRED' ? 'Action Required' : status === 'DECISION_REQUIRED' ? 'Decision Required' : status === 'INPROGRESS' ? 'Inprogress' : status === 'REJECTED' ? 'Rejected' : 'Closed';
				faultIntimationCloseForm.faultIntimation = response.data;
				faultIntimationCloseForm.formData.faultIntimation = { id: faultIntimationCloseForm.faultIntimation.id };
			}, 'faultIntimationCloseForm');
		}

		faultIntimationCloseForm.close = function() {
			CallRestApi.putRest('faultintimations?operation=close', faultIntimationCloseForm.formData, function(response) {
				ngDialog.close();
				$route.reload();
			}, null, 'faultIntimationCloseForm');
		}

		faultIntimationCloseForm.initialAction = function() {
			CallRestApi.putRest('faultintimations?operation=initialAction', faultIntimationCloseForm.formData, function(response) {
				ngDialog.close();
				$route.reload();
			}, null, 'faultIntimationCloseForm');
		}

		faultIntimationCloseForm.reject = function() {
			CallRestApi.putRest('faultintimations?operation=reject', faultIntimationCloseForm.formData, function(response) {
				ngDialog.close();
				$route.reload();
			}, null, 'faultIntimationCloseForm');
		}

		faultIntimationCloseForm.downloadFaultIntimationPdf = function() {
			$rootScope.errors = [];
			if (faultIntimationCloseForm.faultIntimation.id)
				UtilsService.downloadPdf('pdf?download=faultIntimationReport&faultIntimationId=' + faultIntimationCloseForm.faultIntimation.id);
		}

		faultIntimationCloseForm.viewAllDefectList = function(id) {
			$rootScope.errors = [];
			$scope.spotBuyId = faultIntimationCloseForm.faultIntimation.spotBuy.id;
			ngDialog.open({
				templateUrl: 'src/solidus/iqc/tmpl/all-defect-list.html',
				controller: 'IQCDefectListCtrl',
				controllerAs: 'iqcDefectList',
				scope: $scope,
				width: '100%'
			});
		}

	});
