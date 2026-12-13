angular.module('Solidus.Mytask').controller('PreInspectionChoiceFormCtrl',
	function ($scope, ngDialog, $rootScope, CallRestApi, $location, $window, $routeParams, $route) {

		var preInspectionChoiceForm = this;
		$rootScope.errors = [];
		preInspectionChoiceForm.assignAssembly = $scope.inspection;
		preInspectionChoiceForm.assignAssemblies = $scope.assignAssemblies;

		preInspectionChoiceForm.save = function () {
			CallRestApi.putRest('inspections?opertaion=updateServialAndModelNumberWithChoice', preInspectionChoiceForm.assignAssembly, function (response) {
				var assemblyInspectionRound = null;
				var inspectionRound = null;
				if (response.data.assignInspectionRound) {
					assemblyInspectionRound = response.data.assignInspectionRound.id;
					if (response.data.assignInspectionRound.assemblyInspectionRound) {
						inspectionRound = response.data.assignInspectionRound.assemblyInspectionRound.inspectionRound.name;
					}
				}
				var stageInspectionId = null;
				if (response.data.stageInspection) {
					stageInspectionId = response.data.stageInspection.id;
				}
				var assemblyId = null
				if (response.data.assembly) {
					if (response.data.assembly.id) {
						assemblyId = response.data.assembly.id;
					}
				}
				ngDialog.close();
				$route.reload();
				var url = "/mytask/" + response.data.checkListId + "/" + response.data.inspectionId + "/" + stageInspectionId + "/" + assemblyInspectionRound + "/" + assemblyId + "/" + inspectionRound;
				$location.path(url);
			}, null, 'preInspectionChoiceForm');
		}

	});
