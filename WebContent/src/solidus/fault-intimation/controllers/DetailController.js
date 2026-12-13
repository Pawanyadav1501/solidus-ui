angular.module('Solidus.FaultIntimation').controller('FaultIntimationDetailCtrl',
	function($rootScope, $scope, CallRestApi, ngDialog, UtilsService) {

		var faultIntimationDetail = this;
		faultIntimationDetail.faultIntimation = {};
		faultIntimationDetail.iqcFIN = false;
		faultIntimationDetail.isAttachment = false;

		if ($rootScope.faultIntimationAction)
			$rootScope.faultIntimationAction = null;

		if ($scope.faultIntimationId) {
			CallRestApi.getRest('faultintimations/' + $scope.faultIntimationId, function(response) {
				var status = response.data.status;
				response.data.status = status === 'OPEN' ? 'Open' : status === 'ACTION_REQUIRED' ? 'Action Required' : status === 'DECISION_REQUIRED' ? 'Decision Required' : status === 'INPROGRESS' ? 'Inprogress' : status === 'REJECTED' ? 'Rejected' : 'Closed';
				faultIntimationDetail.faultIntimation = response.data;
				if (faultIntimationDetail.faultIntimation.faultIntimationAttachments.length > 0)
					faultIntimationDetail.isAttachment = true;

				if (faultIntimationDetail.faultIntimation.spotBuy.type !== 'IQC_FIN')
					faultIntimationDetail.iqcFIN = true

			}, 'faultIntimationDetail');
		}

		faultIntimationDetail.viewAllDefectList = function(id) {
			$rootScope.errors = [];
			$scope.spotBuyId = faultIntimationDetail.faultIntimation.spotBuy.id;
			ngDialog.open({
				templateUrl: 'src/solidus/iqc/tmpl/all-defect-list.html',
				controller: 'IQCDefectListCtrl',
				controllerAs: 'iqcDefectList',
				scope: $scope,
				width: '100%'
			});
		}

		faultIntimationDetail.viewAttachment = function(id) {
			$rootScope.errors = [];
			$scope.faultIntimationId = $scope.faultIntimationId;
			ngDialog.open({
				templateUrl: 'src/solidus/iqc/tmpl/attachment-list.html',
				controller: 'AttachmentListCtrl',
				controllerAs: 'attachmentList',
				scope: $scope,
				width: '100%'
			});
		}

		faultIntimationDetail.viewAllFaultIntimationDefectList = function(id) {
			$rootScope.errors = [];
			$scope.faultIntimationId = $scope.faultIntimationId;
			ngDialog.open({
				templateUrl: 'src/solidus/iqc/tmpl/fault-intimation-defect-list.html',
				controller: 'IQCFaultIntimationDefectListCtrl',
				controllerAs: 'iqcFaultIntimationDefectList',
				scope: $scope,
				width: '100%'
			});
		}

		faultIntimationDetail.downloadFaultIntimationPdf = function() {
			$rootScope.errors = [];
			if (faultIntimationDetail.faultIntimation.id)
				UtilsService.downloadPdf('pdf?download=faultIntimationReport&faultIntimationId=' + faultIntimationDetail.faultIntimation.id);
		}

	});
