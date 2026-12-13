angular.module('Solidus.SpotBuyQuestion').controller('SpotBuyQuestionFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, UtilsService, ENVIRONMENT_TYPE) {

		var spotBuyQuestionForm = this;
		
		spotBuyQuestionForm.formData = { path: null, choice: true, spotBuy: true, unit: null };
		spotBuyQuestionForm.spotBuySubCategories = [];
		spotBuyQuestionForm.isUpdate = false;
		spotBuyQuestionForm.units = [{value: null, label: 'Select One'}, {value: 'A', label: 'A'}, {value: 'BTU', label: 'BTU'}, {value: 'Celsius', label: 'Celsius'}, {value: 'cm', label: 'cm'}, {value: 'Cm3', label: 'Cm3'}, {value: 'Deg', label: 'Deg'}, {value: 'dm', label: 'dm'}, {value: 'eV', label: 'eV'}, {value: 'Fahrenheit', label: 'Fahrenheit'}, {value: 'Farad', label: 'Farad'}, {value: 'Ft/min', label: 'Ft/min'}, {value: 'Ft/s', label: 'Ft/s'}, {value: 'Ft-lbf', label: 'Ft-lbf'}, {value: 'g', label: 'g'}, {value: 'gF', label: 'gF'}, {value: 'Hp', label: 'Hp'}, {value: 'Hrs', label: 'Hrs'}, {value: 'Hz', label: 'Hz'}, {value: 'In-lbf', label: 'In-lbf'}, {value: 'J', label: 'J'}, {value: 'KA', label: 'KA'}, {value: 'Kcal', label: 'Kcal'}, {value: 'Kelvin', label: 'Kelvin'}, {value: 'Kg', label: 'Kg'}, {value: 'kgF', label: 'kgF'}, {value: 'KHz', label: 'KHz'}, {value: 'Kilo ohms', label: 'Kilo ohms'}, {value: 'KJ', label: 'KJ'}, {value: 'Km', label: 'Km'}, {value: 'Km/h', label: 'Km/h'}, {value: 'kPa', label: 'kPa'}, {value: 'KV', label: 'KV'}, {value: 'KW', label: 'KW'}, {value: 'kWh', label: 'kWh'}, {value: 'L', label: 'L'}, {value: 'lbF', label: 'lbF'}, {value: 'Lbs', label: 'Lbs'}, {value: 'm', label: 'm'}, {value: 'm/s', label: 'm/s'}, {value: 'M3', label: 'M3'}, {value: 'mA', label: 'mA'}, {value: 'mg', label: 'mg'}, {value: 'Mi/h', label: 'Mi/h'}, {value: 'Milli ohms', label: 'Milli ohms'}, {value: 'Millisec', label: 'Millisec'}, {value: 'Min', label: 'Min'}, {value: 'm-kg', label: 'm-kg'}, {value: 'Ml', label: 'Ml'}, {value: 'mm', label: 'mm'}, {value: 'Mm2', label: 'Mm2'}, {value: 'mmHg', label: 'mmHg'}, {value: 'Mohms', label: 'Mohms'}, {value: 'mPa', label: 'mPa'}, {value: 'mV', label: 'mV'}, {value: 'mW', label: 'mW'}, {value: 'MW', label: 'MW'}, {value: 'N', label: 'N'}, {value: 'N/m2', label: 'N/m2'}, {value: 'N-cm', label: 'N-cm'}, {value: 'nm', label: 'nm'}, {value: 'N-m', label: 'N-m'}, {value: 'Ohms', label: 'Ohms'}, {value: 'Oz', label: 'Oz'}, {value: 'ozF', label: 'ozF'}, {value: 'Pa', label: 'Pa'}, {value: 'Psf', label: 'Psf'}, {value: 'Psi', label: 'Psi'}, {value: 'Rad', label: 'Rad'}, {value: 'Rankine', label: 'Rankine'}, {value: 'Sec', label: 'Sec'}, {value: 'T', label: 'T'}, {value: 'uA', label: 'uA'}, {value: 'uF', label: 'uF'}, {value: 'um', label: 'um'}, {value: 'V', label: 'V'}, {value: 'W', label: 'W'}, {value: 'Wh', label: 'Wh'}, {value: 'Inch', label: 'Inch'}, {value: 'Feet', label: 'Feet'}, {value: 'gm/mm', label: 'gm/mm'},
		                             {value: 'Minutes', label: 'Minutes'}, {value: 'Ohm', label: 'Ohm'}, {value: '%', label: '%'}, {value: 'nf', label: 'nf'}, {value: 'pf', label: 'pf'}];
		spotBuyQuestionForm.materialGroups = [];
		spotBuyQuestionForm.materials = [];
		spotBuyQuestionForm.formData.dynamicSamples = false;

		if ($scope.questionId) {
			spotBuyQuestionForm.isUpdate = true;
			CallRestApi.getRest('questions/' + $scope.questionId, function (response) {
				spotBuyQuestionForm.formData = response.data;
				spotBuyQuestionForm.formData.spotBuy = true;
				if (spotBuyQuestionForm.formData.spotBuySubCategory.material) {
					spotBuyQuestionForm.materials.push(spotBuyQuestionForm.formData.spotBuySubCategory.material);
					spotBuyQuestionForm.material = spotBuyQuestionForm.formData.spotBuySubCategory.material;
					spotBuyQuestionForm.materialGroups.push(spotBuyQuestionForm.formData.spotBuySubCategory.material.materialGroup);
					spotBuyQuestionForm.materialGroup = spotBuyQuestionForm.formData.spotBuySubCategory.material.materialGroup;
				}
				if (spotBuyQuestionForm.formData.spotBuySubCategory.materialGroup) {
					spotBuyQuestionForm.materialGroups.push(spotBuyQuestionForm.formData.spotBuySubCategory.materialGroup);
					spotBuyQuestionForm.materialGroup = spotBuyQuestionForm.formData.spotBuySubCategory.materialGroup;
				}
				spotBuyQuestionForm.spotBuySubCategories.push(spotBuyQuestionForm.formData.spotBuySubCategory);
				angular.forEach(spotBuyQuestionForm.spotBuySubCategories, function(value, index){
					if (value.modelNumber)
						value.name += ' - ' + value.modelNumber;
						value.ticked = true;
						spotBuyQuestionForm.formData.spotBuySubCategory = {id: value.id};
				});
				spotBuyQuestionForm.isUpdate = true;
				if ((UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) && spotBuyQuestionForm.formData.dynamicSamples === null)
					spotBuyQuestionForm.formData.dynamicSamples = false;
			}, 'spotBuyQuestionForm');
		} else if($scope.spotBuyType) {
			if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan || ($scope.spotBuyType === 'IQC' && UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous)) {
				spotBuyQuestionForm.formData.dynamicSamples = false;
				CallRestApi.getRest('materialgroups?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
					spotBuyQuestionForm.materialGroups = response.data.data;
					if(spotBuyQuestionForm.materialGroups.length === 1) {
						spotBuyQuestionForm.materialGroup = spotBuyQuestionForm.materialGroups[0];
						spotBuyQuestionForm.onMaterialGroupChange();
					}
				}, 'spotBuyQuestionForm');
			} else {
				if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
					spotBuyQuestionForm.formData.dynamicSamples = false;
				CallRestApi.getRest('spotbuysubcategories?type=' + $scope.spotBuyType + '&start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
					spotBuyQuestionForm.spotBuySubCategories = response.data.data;
					angular.forEach(spotBuyQuestionForm.spotBuySubCategories, function(value, index){
						if (value.modelNumber)
							value.name += ' - ' + value.modelNumber;
					});
					if(spotBuyQuestionForm.spotBuySubCategories.length === 1)
						spotBuyQuestionForm.formData.spotBuySubCategory = spotBuyQuestionForm.spotBuySubCategories[0];
				}, 'spotBuyQuestionForm');
			}
		}
		
		spotBuyQuestionForm.spotBuySubCategoryClick = function (data) {
			if (data.id) {
				angular.forEach(spotBuyQuestionForm.spotBuySubCategories, function (value, index) {
					if(value.id === data.id)
						value.ticked = true;
					else
						value.ticked = false;
				});
				spotBuyQuestionForm.formData.spotBuySubCategory = {id: data.id};
			}
		}
		
		spotBuyQuestionForm.spotBuySubCategoryReset = function () {
			spotBuyQuestionForm.formData.spotBuySubCategory = null;
		}

		spotBuyQuestionForm.onMaterialGroupChange = function() {
			if (spotBuyQuestionForm.materialGroup) {
				if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous) {
					CallRestApi.getRest('spotbuysubcategories?type=' + $scope.spotBuyType + '&getByMaterialGroup&start=0&length=1000&materialGroupId=' + spotBuyQuestionForm.materialGroup.id, function (response) {
						spotBuyQuestionForm.spotBuySubCategories = response.data;
						spotBuyQuestionForm.formData.spotBuySubCategory = null;
						if(spotBuyQuestionForm.spotBuySubCategories.length === 1)
							spotBuyQuestionForm.formData.spotBuySubCategory = spotBuyQuestionForm.spotBuySubCategories[0];
					}, 'spotBuyQuestionForm');
				} else {
					CallRestApi.getRest('materials?getByMaterialGroup&start=0&length=1000&materialGroupId=' + spotBuyQuestionForm.materialGroup.id, function (response) {
						spotBuyQuestionForm.materials = response.data;
						spotBuyQuestionForm.material = null;
						spotBuyQuestionForm.formData.spotBuySubCategory = null
						spotBuyQuestionForm.spotBuySubCategories = [];
						if(spotBuyQuestionForm.materials.length === 1) {
							spotBuyQuestionForm.material = spotBuyQuestionForm.materials[0];
							spotBuyQuestionForm.onMaterialChange();
						}
					}, 'spotBuyQuestionForm');
				}
			}
		}

		spotBuyQuestionForm.onMaterialChange = function() {
			if (spotBuyQuestionForm.material) {
				CallRestApi.getRest('spotbuysubcategories?type=' + $scope.spotBuyType + '&getByMaterial&start=0&length=1000&materialId=' + spotBuyQuestionForm.material.id, function (response) {
					spotBuyQuestionForm.spotBuySubCategories = response.data;
					spotBuyQuestionForm.formData.spotBuySubCategory = null;
					if(spotBuyQuestionForm.spotBuySubCategories.length === 1)
						spotBuyQuestionForm.formData.spotBuySubCategory = spotBuyQuestionForm.spotBuySubCategories[0];
				}, 'spotBuyQuestionForm');
			}
		}

		$scope.uploadImage = function () {
			var file = $scope.guideImage;
			var fd = new FormData();
			fd.append('file', file);
			$rootScope.errors = [];
			CallRestApi.postRestFile('files', fd, function (response) {
				spotBuyQuestionForm.formData.path = response.data.filePath;
			}, 'spotBuyQuestionForm');
		}

		spotBuyQuestionForm.submit = function () {
			if ($scope.questionId) {
				CallRestApi.putRest('questions', spotBuyQuestionForm.formData, function (response) {
					ngDialog.close();
				}, null, 'spotBuyQuestionForm');
			} else {
				CallRestApi.postRest('questions', spotBuyQuestionForm.formData, function (response) {
					ngDialog.close();
				}, 'spotBuyQuestionForm');
			}
		}
		
		spotBuyQuestionForm.deleteImage = function() {
			spotBuyQuestionForm.formData.path = null;
		}

	});
