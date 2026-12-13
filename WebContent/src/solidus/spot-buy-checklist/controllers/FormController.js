angular.module('Solidus.SpotBuyChecklist').controller('SpotBuyChecklistFormCtrl',
	function ($scope, $rootScope, CallRestApi, $location, $route, UtilsService, ENVIRONMENT_TYPE) {
	
		var spotBuyChecklistForm = this;

		$rootScope.errors = [];
		spotBuyChecklistForm.checklist = { spotBuy: true };
		spotBuyChecklistForm.checklist.checkListQuestions = [];
		spotBuyChecklistForm.questtionData = [];
		spotBuyChecklistForm.spotBuySubCategories = [];
		spotBuyChecklistForm.isAddMore = false;
		spotBuyChecklistForm.maxDate = new Date();
		spotBuyChecklistForm.type = $rootScope.spotBuyType;
		spotBuyChecklistForm.materialGroups = [];
		spotBuyChecklistForm.materials = [];

		if(spotBuyChecklistForm.type) {
			if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan || ($scope.spotBuyType === 'IQC' && UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous)) {
				CallRestApi.getRest('materialgroups?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
					spotBuyChecklistForm.materialGroups = response.data.data;
					if(spotBuyChecklistForm.materialGroups.length === 1) {
						spotBuyChecklistForm.materialGroup = spotBuyChecklistForm.materialGroups[0];
						spotBuyChecklistForm.onMaterialGroupChange();
					}
				}, 'spotBuyChecklistForm');
			} else {
				CallRestApi.getRest('spotbuysubcategories?type=' + spotBuyChecklistForm.type + '&start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
					spotBuyChecklistForm.spotBuySubCategories = response.data.data;
					angular.forEach(spotBuyChecklistForm.spotBuySubCategories, function(value, index){
						if (value.modelNumber)
							value.name += ' - ' + value.modelNumber;
					});
					if(spotBuyChecklistForm.spotBuySubCategories.length === 1) {
						spotBuyChecklistForm.checklist.spotBuySubCategory = spotBuyChecklistForm.spotBuySubCategories[0];
						spotBuyChecklistForm.changeSpotBuySubCategory();
					}
				}, 'spotBuyChecklistForm');
			}
		}
		
		spotBuyChecklistForm.spotBuySubCategoryClick = function (data) {
			if (data.id) {
				angular.forEach(spotBuyChecklistForm.spotBuySubCategories, function (value, index) {
					if(value.id === data.id)
						value.ticked = true;
					else
						value.ticked = false;
				});
				spotBuyChecklistForm.checklist.spotBuySubCategory = {id: data.id};
				spotBuyChecklistForm.changeSpotBuySubCategory();
			}
		}
		
		spotBuyChecklistForm.spotBuySubCategoryReset = function () {
			spotBuyChecklistForm.checklist.spotBuySubCategory = null;
		}

		spotBuyChecklistForm.onMaterialGroupChange = function() {
			if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous) {
				if (spotBuyChecklistForm.materialGroup) {
					spotBuyChecklistForm.isAddMore = false;
					spotBuyChecklistForm.checklist.checkListQuestions = [];
					CallRestApi.getRest('spotbuysubcategories?type=' + $scope.spotBuyType + '&getByMaterialGroup&start=0&length=1000&materialGroupId=' + spotBuyChecklistForm.materialGroup.id, function (response) {
						spotBuyChecklistForm.spotBuySubCategories = response.data;
						spotBuyChecklistForm.checklist.spotBuySubCategory = null;
					}, 'spotBuyChecklistForm');
				}
			} else {
				if (spotBuyChecklistForm.materialGroup) {
					spotBuyChecklistForm.isAddMore = false;
					spotBuyChecklistForm.checklist.checkListQuestions = [];
					CallRestApi.getRest('materials?getByMaterialGroup&start=0&length=1000&materialGroupId=' + spotBuyChecklistForm.materialGroup.id, function (response) {
						spotBuyChecklistForm.materials = response.data;
						spotBuyChecklistForm.material = null;
						spotBuyChecklistForm.checklist.spotBuySubCategory = null
						spotBuyChecklistForm.spotBuySubCategories = [];
						if(spotBuyChecklistForm.materials.length === 1) {
							spotBuyChecklistForm.material = spotBuyChecklistForm.materials[0];
							spotBuyChecklistForm.onMaterialChange();
						}
					}, 'spotBuyChecklistForm');
				}
			}
		}

		spotBuyChecklistForm.onMaterialChange = function() {
			if (spotBuyChecklistForm.material) {
				spotBuyChecklistForm.isAddMore = false;
				spotBuyChecklistForm.checklist.checkListQuestions = [];
				CallRestApi.getRest('spotbuysubcategories?type=' + $scope.spotBuyType + '&getByMaterial&start=0&length=1000&materialId=' + spotBuyChecklistForm.material.id, function (response) {
					spotBuyChecklistForm.spotBuySubCategories = response.data;
					spotBuyChecklistForm.checklist.spotBuySubCategory = null;
					if(spotBuyChecklistForm.spotBuySubCategories.length === 1) {
						spotBuyChecklistForm.checklist.spotBuySubCategory = spotBuyChecklistForm.spotBuySubCategories[0];
						spotBuyChecklistForm.changeSpotBuySubCategory();
					}
				}, 'spotBuyChecklistForm');
			}
		}

		spotBuyChecklistForm.changeSpotBuySubCategory = function () {
			if (spotBuyChecklistForm.checklist.spotBuySubCategory.id) {
				spotBuyChecklistForm.isAddMore = true;
				CallRestApi.getRest('questions?getBySpotBuySubCategory&spotBuySubCategoryId=' + spotBuyChecklistForm.checklist.spotBuySubCategory.id + '&start=0&length=1000', function (response) {
					spotBuyChecklistForm.questtionData = response.data.data;
					angular.forEach(spotBuyChecklistForm.questtionData, function (question, index) {
						question.questionText = parseInt(index) + 1 + ') ' + (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand ? question.questionText : question.sampleAttribute);
					});
				}, 'spotBuyChecklistForm');
				CallRestApi.getRest('checklists?getBySpotBuySubCategory&start=0&length=1000&spotBuySubCategoryId=' + spotBuyChecklistForm.checklist.spotBuySubCategory.id, function (response) {
					if (response.data) {
						spotBuyChecklistForm.checklist = response.data;
						spotBuyChecklistForm.checklist.spotBuy = true;
						spotBuyChecklistForm.checklist.checkListQuestions = spotBuyChecklistForm.checklist.checkListQuestions.sort(function (a, b) { return a.questionNumber - b.questionNumber });
					} else {
						spotBuyChecklistForm.checklist.title = null;
						spotBuyChecklistForm.checklist.number = null;
						delete spotBuyChecklistForm.checklist.id;
						singleChecklistQuestion();
					}
				}, 'spotBuyChecklistForm');
			}
		}

		spotBuyChecklistForm.addChecklistQuestion = function () {
			var checklistQuestion = { question: {} };
			spotBuyChecklistForm.checklist.checkListQuestions.push(checklistQuestion);
		};

		singleChecklistQuestion = function () {
			var checkListQuestions = [];
			var checkListQuestion = { question: {} };
			checkListQuestions.push(checkListQuestion);
			spotBuyChecklistForm.checklist.checkListQuestions = checkListQuestions;
		};

		spotBuyChecklistForm.deleteChecklistQuestion = function (position) {
			bootbox.confirm({
				message:"Are you sure you want to delete ?",
				title:'Delete',
                callback: function(data) {
                	if(data)
						spotBuyChecklistForm.checklist.checkListQuestions.splice(position, 1);
            	}
			});
		}

		spotBuyChecklistForm.save = function () {
			var data = spotBuyChecklistForm.checklist;
			if (spotBuyChecklistForm.checklist.id) {
				CallRestApi.putRest('checklists', data, function (response) {
					$route.reload();
				}, null, 'spotBuyChecklistForm');
			} else {
				CallRestApi.postRest('checklists', data, function (response) {
					$route.reload();
				}, 'spotBuyChecklistForm');
			}
		}

		spotBuyChecklistForm.cancel = function () {
			var url = spotBuyChecklistForm.type === 'IQC' ? '/iqcchecklists' : spotBuyChecklistForm.type === 'PDI' ? '/pdichecklists' : '/spotbuychecklists';
			$location.path(url);
		}

	});
