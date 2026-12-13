angular.module('Solidus.Satge').controller('StageFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, UtilsService, ENVIRONMENT_TYPE) {

	var stageForm = this;
		stageForm.stage = {};
		stageForm.stageCategories = [];
		stageForm.stage.inspectionRounds = [];
		stageForm.products = [];
		stageForm.assemblies = [];
		stageForm.isUpdate = false;
		stageForm.isStageOrderRequired = UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorTitan && UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorLuminous;
		stageForm.isStageCategory1Required = (UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorVertiv && UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorTitan && UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorLuminous && UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.swatiIndustries && UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.tefabo && UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorLegrand);

		stageForm.inspectionroundsettings = { enableSearch: true, scrollableHeight: "200px", scrollable: true, buttonDefaultText: 'Select Inspection Round' };

		CallRestApi.getRest('inspectionrounds?start=0&length=100&columns[1][data]=name&columns[1][name]=&columns[1][searchable]=true&columns[1][orderable]=true&columns[1][search][value]=&columns[1][search][regex]=false&order[0][column]=1&order[0][dir]=asc', function (response) {
			var inspectionrounds = [];
			angular.forEach(response.data.data, function (value, index) {
				inspectionrounds.push({ id: value.id, label: value.name });
			});
			stageForm.inspectionrounds = inspectionrounds;
		}, 'stageForm');

		CallRestApi.getRest('stagecategories?start=0&length=100&columns[0][data]=name&columns[0][name]=&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]=&columns[0][search][regex]=false&order[0][column]=0&order[0][dir]=asc', function (response) {
			stageForm.stageCategories = response.data.data;
		}, 'stageForm');

		if ($scope.stageId) {
			CallRestApi.getRest('stages/' + $scope.stageId, function (response) {
				if (response.data.inspectionRounds == null) {
					response.data.inspectionRounds = [];
				}
				stageForm.stage = response.data;
				stageForm.assemblies.push({ id: stageForm.stage.assembly.id, name: stageForm.stage.assembly.name });
				stageForm.isUpdate = true;
			}, 'stageForm');
		} else {
			CallRestApi.getRest('products?start=0&length=5000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
				angular.forEach(response.data.data, function (value, index) {
					value.name = value.name + ' - ' + value.drawingNumber;
				});
				stageForm.products = response.data.data;
			}, 'stageForm');
		}

		stageForm.submit = function () {
			if ($scope.stageId) {
				CallRestApi.putRest('stages', stageForm.stage, function (response) {
					ngDialog.close();
				}, null, 'stageForm');
			} else {
				CallRestApi.postRest('stages', stageForm.stage, function (response) {
					ngDialog.close();
				}, 'stageForm');
			}
		}

		stageForm.fClick = function (data) {
			stageForm.assemblies = [];
			if (data.id) {
				CallRestApi.getRest('assemblies?getAllParentsByProduct&productId=' + data.id + '&start=0&length=100', function (response) {
					stageForm.assemblies = response.data;
					angular.forEach(stageForm.assemblies, function (value, index) {
						value.name = value.drawingNumber + " (" + value.name + ")";
						value.ticked = false;
					});
				}, 'stageForm');
			}
		}

		stageForm.fReset = function () {
			stageForm.assemblies = [];
			angular.forEach(stageForm.products, function (value, index) {
				value.ticked = false;
			});
		}

	});
