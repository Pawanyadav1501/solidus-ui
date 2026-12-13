angular.module('Solidus.FaultIntimation').controller('FaultIntimationResolveFormCtrl',
	function($rootScope, $scope, CallRestApi, ngDialog, $route) {

		var faultIntimationResolveForm = this;
		faultIntimationResolveForm.faultIntimation = {}
		faultIntimationResolveForm.formData = {};

		if ($scope.faultIntimationId) {
			CallRestApi.getRest('faultintimations/' + $scope.faultIntimationId, function(response) {
				var status = response.data.status;
				response.data.status = status === 'OPEN' ? 'Open' : status === 'ACTION_REQUIRED' ? 'Action Required' : status === 'DECISION_REQUIRED' ? 'Decision Required' : status === 'INPROGRESS' ? 'Inprogress' : status === 'REJECTED' ? 'Rejected' : 'Closed';
				faultIntimationResolveForm.faultIntimation = response.data;
				faultIntimationResolveForm.formData.containmentAction = faultIntimationResolveForm.faultIntimation.containmentAction;
				faultIntimationResolveForm.formData.rootCause = faultIntimationResolveForm.faultIntimation.rootCause;
				faultIntimationResolveForm.formData.correctiveAction = faultIntimationResolveForm.faultIntimation.correctiveAction;
				faultIntimationResolveForm.formData.preventiveAction = faultIntimationResolveForm.faultIntimation.preventiveAction;
				faultIntimationResolveForm.formData.faultIntimation = { id: faultIntimationResolveForm.faultIntimation.id };
			}, 'faultIntimationResolveForm');
		}

		faultIntimationResolveForm.save = function() {
			CallRestApi.putRest('faultintimations?operation=resolve', faultIntimationResolveForm.formData, function(response) {
				ngDialog.close();
				$route.reload();
			}, null, 'faultIntimationResolveForm');
		}

		faultIntimationResolveForm.viewAllDefectList = function(id) {
			$rootScope.errors = [];
			$scope.spotBuyId = faultIntimationResolveForm.faultIntimation.spotBuy.id;
			ngDialog.open({
				templateUrl: 'src/solidus/iqc/tmpl/all-defect-list.html',
				controller: 'IQCDefectListCtrl',
				controllerAs: 'iqcDefectList',
				scope: $scope,
				width: '100%'
			});
		}

	});
