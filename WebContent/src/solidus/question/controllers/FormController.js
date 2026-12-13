angular.module('Solidus.Question').controller('QuestionFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, UtilsService, ENVIRONMENT_TYPE) {

		var questionForm = this;
		questionForm.question = { processAudit: false };
		questionForm.question.path = '';
		questionForm.assemblies = [];
		questionForm.stages = [];
		questionForm.isExpectedValue = false;
		questionForm.question.choice = true;
		questionForm.isVisiableStage = false;
		questionForm.selectedAssemblies = [];
		questionForm.question.assembly = {};
		questionForm.isUpdate = false;

		if ($scope.auditType) {
			questionForm.question.processAudit = true;
			CallRestApi.getRest('auditareas?getBy=auditType&auditType=' + $scope.auditType + '&start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
				questionForm.auditareas = response.data.data;
			}, 'questionForm');
		} else {
			if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
				questionForm.question.dynamicSamples = false;
			CallRestApi.getRest('assemblies?start=0&length=8000&columns[1][data]=name&columns[1][name]=&columns[1][searchable]=true&columns[1][orderable]=true&columns[1][search][value]=&columns[1][search][regex]=false&order[0][column]=1&order[0][dir]=asc', function (response) {
				angular.forEach(response.data.data, function (value, index) {
					value.name = value.drawingNumber + " (" + value.name + ")"
					value.ticked = false;
					if (questionForm.question.assembly) {
						if (questionForm.question.assembly.id) {
							if (value.id == questionForm.question.assembly.id) {
								value.ticked = true;
							}
						}
					}
				});

				questionForm.assemblies = response.data.data;
			}, 'questionForm');
		}

		questionForm.changeAuditArea = function () {
			if (questionForm.question.auditArea.id) {
				$rootScope.errors = [];
				CallRestApi.getRest('processauditcategories?start=0&length=1000&getBy=auditArea&auditAreaId=' + questionForm.question.auditArea.id, function (response) {
					questionForm.processauditcategories = response.data;
				}, 'questionForm');
			}
		}

		questionForm.changeAssembly = function () {
			var isParent = false;
			angular.forEach(questionForm.assemblies, function (assembly, index) {
				if (assembly.id == questionForm.question.assembly.id) {
					if (assembly.parent) {
						isParent = true;
					}
				}
			});
			if (isParent) {
				questionForm.isVisiableStage = false;
				if (questionForm.question.stage) {
					questionForm.question.stage.id = '';
				}

			} else {
				CallRestApi.getRest('stages?getBy=assembly&start=0&length=100&assemblyId=' + questionForm.question.assembly.id, function (response) {
					questionForm.stages = response.data.data;
					questionForm.isVisiableStage = true;
				}, 'questionForm');
			}
		}

		questionForm.updateObservation = function () {
			if (questionForm.question.choice == false) {
				questionForm.isExpectedValue = true;
			} else {
				questionForm.isExpectedValue = false;
			}
		}

		$scope.uploadImage = function () {
			var file = $scope.guideImage;
			var fd = new FormData();
			fd.append('file', file);
			$rootScope.errors = [];
			CallRestApi.postRestFile('files', fd, function (response) {
				questionForm.question.path = response.data.filePath;
			}, 'questionForm');
		}

		if ($scope.questionId) {
			CallRestApi.getRest('questions/' + $scope.questionId, function (response) {
				var isParent = false;
				if (!response.data.auditArea) {
					angular.forEach(questionForm.assemblies, function (assembly, index) {
						if (assembly.id == response.data.assembly.id) {
							if (assembly.parent) {
								isParent = true;
							}
						}
					});
					if (isParent) {
						questionForm.isVisiableStage = false;
						if (questionForm.question.stage) {
							questionForm.question.stage.id = '';
						}
					} else {
						CallRestApi.getRest('stages?getBy=assembly&start=0&length=100&assemblyId=' + response.data.assembly.id, function (response) {
							questionForm.stages = response.data.data;
							questionForm.isVisiableStage = true;
						}, 'questionForm');
					}
				} else {
					CallRestApi.getRest('processauditcategories?start=0&length=1000&getBy=auditArea&auditAreaId=' + response.data.auditArea.id, function (response) {
						questionForm.processauditcategories = response.data;
					}, 'questionForm');
				}

				questionForm.question = response.data;
				if ((UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) && questionForm.question.dynamicSamples === null)
					questionForm.question.dynamicSamples = false;

				if (!response.data.auditArea)
					questionForm.question.processAudit = false;
				else
					questionForm.question.processAudit = true;

				if (questionForm.question.choice == false) {
					questionForm.isExpectedValue = true;
				}
				angular.forEach(questionForm.assemblies, function (value, index) {
					if (value.id == questionForm.question.assembly.id) {
						value.ticked = true;
					}
				});

				questionForm.selectedAssemblies.push(questionForm.question.assembly);
				questionForm.isUpdate = true;
			}, 'questionForm');
		}

		questionForm.submit = function () {
			$rootScope.errors = [];
			if ($scope.questionId) {
				CallRestApi.putRest('questions', questionForm.question, function (response) {
					ngDialog.close();
				}, null, 'questionForm');
			} else {
				CallRestApi.postRest('questions', questionForm.question, function (response) {
					ngDialog.close();
				}, 'questionForm');
			}
		}

		questionForm.fClick = function (data) {
			if (data.id) {
				questionForm.question.assembly['id'] = data.id;
				var isParent = false;
				angular.forEach(questionForm.assemblies, function (assembly, index) {
					if (assembly.id == questionForm.question.assembly.id) {
						if (assembly.parent) {
							isParent = true;
						}
					}
				});
				if (isParent) {
					questionForm.isVisiableStage = false;
					if (questionForm.question.stage) {
						questionForm.question.stage.id = '';
					}

				} else {
					CallRestApi.getRest('stages?getBy=assembly&start=0&length=100&assemblyId=' + questionForm.question.assembly.id, function (response) {
						questionForm.stages = response.data.data;
						questionForm.isVisiableStage = true;
					}, 'questionForm');
				}
			}

		}

		questionForm.fSelectNone = function () {
			questionForm.isVisiableStage = false;
			if (questionForm.question.stage) {
				questionForm.question.stage.id = '';
			}
			questionForm.question.assembly.id = '';
			angular.forEach(questionForm.assemblies, function (value, index) {
				value.ticked = false;
			});
		}

		questionForm.fReset = function () {
			questionForm.isVisiableStage = false;
			if (questionForm.question.stage) {
				questionForm.question.stage.id = '';
			}
			questionForm.question.assembly.id = '';
			questionForm.selectedAssemblies = [];

			angular.forEach(questionForm.assemblies, function (value, index) {
				value.ticked = false;
			});
		}
	});
