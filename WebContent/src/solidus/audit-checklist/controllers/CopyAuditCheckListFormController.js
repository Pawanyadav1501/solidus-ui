angular.module('Solidus.CheckList').controller('CopyAuditCheckListFormCtrl',
	function ($scope, ngDialog, $rootScope, CallRestApi, $location, $window, $routeParams, $route) {
		var copyAuditCheckListForm = this;

		$rootScope.errors = [];
		copyAuditCheckListForm.checkList = {}

		copyAuditCheckListForm.checkList.checkListId = $scope.checkListId;

		CallRestApi.getRest('auditareas?getForCopyCheckList&start=0&length=100', function (response) {
			copyAuditCheckListForm.auditAreas = response.data;
		}, 'copyAuditCheckListForm');

		copyAuditCheckListForm.save = function () {
			$rootScope.errors = [];
			var data = copyAuditCheckListForm.checkList;
			CallRestApi.postRest('checklists?operation=copyAuditChecklist', data, function (response) {
				ngDialog.close();
			}, 'copyAuditCheckListForm');
		}
		
	});
