angular.module('Solidus.FaultIntimation').controller('FaultIntimationDecisionFormCtrl',
	function($rootScope, $scope, CallRestApi, ngDialog, $route) {

		var faultIntimationDecisionForm = this;
		faultIntimationDecisionForm.faultIntimation = {}
		faultIntimationDecisionForm.formData = {};

		faultIntimationDecisionForm.decisions = [{
			value: 'RA',
			label: 'RA(Rejection Advice) Note'
		}, {
			value: 'CONCESSION',
			label: 'Concession Note'
		}, {
			value: 'SEGREGATION',
			label: 'Segregation'
		}, {
			value: 'OTHER',
			label: 'Other'
		}]

		if ($scope.faultIntimationId) {
			CallRestApi.getRest('faultintimations/' + $scope.faultIntimationId, function(response) {
				var status = response.data.status;
				response.data.status = status === 'OPEN' ? 'Open' : status === 'ACTION_REQUIRED' ? 'Action Required' : status === 'DECISION_REQUIRED' ? 'Decision Required' : status === 'INPROGRESS' ? 'Inprogress' : status === 'REJECTED' ? 'Rejected' : 'Closed';
				faultIntimationDecisionForm.faultIntimation = response.data;
				faultIntimationDecisionForm.formData.decision = faultIntimationDecisionForm.faultIntimation.decision;
				faultIntimationDecisionForm.formData.faultIntimation = { id: faultIntimationDecisionForm.faultIntimation.id };
			}, 'faultIntimationDecisionForm');
		}

		faultIntimationDecisionForm.save = function() {
			CallRestApi.putRest('faultintimations?operation=decision', faultIntimationDecisionForm.formData, function() {
				ngDialog.close();
				$route.reload();
			}, null, 'faultIntimationDecisionForm');
		}

		faultIntimationDecisionForm.viewAllDefectList = function() {
			$rootScope.errors = [];
			$scope.spotBuyId = faultIntimationDecisionForm.faultIntimation.spotBuy.id;
			ngDialog.open({
				templateUrl: 'src/solidus/iqc/tmpl/all-defect-list.html',
				controller: 'IQCDefectListCtrl',
				controllerAs: 'iqcDefectList',
				scope: $scope,
				width: '100%'
			});
		}

	});
