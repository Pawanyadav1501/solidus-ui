angular.module('Solidus.CheckList').controller('CheckListForm2Ctrl',
	function($scope, $rootScope, CallRestApi, $location, $window, $routeParams, $route, ngDialog) {
		var checkListForm2 = this;

		$rootScope.errors = [];
		checkListForm2.checkList = {};
		checkListForm2.product = {};
		checkListForm2.guidingimages = [];
		checkListForm2.isVisiableAssembly = true;
		checkListForm2.isVisiableProductAssembly = false;
		checkListForm2.isVisiableStage = false;
		checkListForm2.isAddMore = false;
		checkListForm2.checkList.processAudit = false;

		checkListForm2.maxDate = new Date();

		CallRestApi.getRest('products?start=0&length=3000&columns[2][data]=name&columns[2][name]=&columns[2][searchable]=true&columns[2][orderable]=true&columns[2][search][value]=&columns[2][search][regex]=false&order[0][column]=2&order[0][dir]=asc', function(response) {
			checkListForm2.products = response.data.data;
			angular.forEach(checkListForm2.products, function(value, index) {
				value.name = value.name + " - " + value.drawingNumber;
			});
		}, 'checkListForm2');

		CallRestApi.getRest('auditareas?start=0&length=1000&columns[2][data]=name&columns[2][name]=&columns[2][searchable]=true&columns[2][orderable]=true&columns[2][search][value]=&columns[2][search][regex]=false&order[0][column]=2&order[0][dir]=asc', function(response) {
			checkListForm2.auditareas = response.data.data;
		}, 'checkListForm2');

		checkListForm2.changeProduct = function() {
			checkListForm2.checkList.checkListQuestions = [];
			checkListForm2.questtionData = [];
			checkListForm2.isVisiableProductAssembly = true;
			checkListForm2.isVisiableStage = false;
			checkListForm2.isAddMore = false;
			checkListForm2.assemblies = [];
			CallRestApi.getRest('assemblies?getBy=product&start=0&length=100&productId=' + checkListForm2.product.id, function(response) {
				checkListForm2.assemblies = response.data.data;
			}, 'checkListForm2');
		}

		checkListForm2.changeAssembly = function() {
			checkListForm2.numberOfStages = [];
			checkListForm2.isAddMore = false;
			var isParent = false;
			if(checkListForm2.checkList.assembly.id) {
				angular.forEach(checkListForm2.assemblies, function(assembly, index) {
					if(assembly.id == checkListForm2.checkList.assembly.id) {
						if(assembly.parent)
							isParent = true;
					}
				});
				
				if(isParent) {
					checkListForm2.isVisiableStage = false;
					if(checkListForm2.checkList.stage)
						checkListForm2.checkList.stage.id = '';
					checkListForm2.isAddMore = true;
	        			 
					CallRestApi.getRest('questions?getBy=assembly&assemblyId=' + checkListForm2.checkList.assembly.id + '&start=0&length=1000', function(response) {
						checkListForm2.questtionData = response.data.data;
						angular.forEach(checkListForm2.questtionData, function(question, index) {
							question['questionText'] = parseInt(index) + 1 + ') ' + question.questionText;
						});
					}, 'checkListForm2');
					CallRestApi.getRest('checklists?getBy=assembly&start=0&length=1000&assemblyId=' + checkListForm2.checkList.assembly.id, function(response) {
						if(response.data) {
							checkListForm2.checkList = response.data;
							checkListForm2.checkList.processAudit = false;
							checkListForm2.checkList.checkListQuestions = checkListForm2.checkList.checkListQuestions.sort(function(a, b) { return a.questionNumber - b.questionNumber });
						} else {
							checkListForm2.checkList.title='';
							checkListForm2.checkList.number='';
							singleCheckListQuestion();
							delete checkListForm2.checkList.id;
						}
					}, 'checkListForm2');
				} else {
					checkListForm2.checkList.checkListQuestions = [];
					checkListForm2.checkList.id='';
					CallRestApi.getRest('stages?getBy=assembly&start=0&length=100&assemblyId=' + checkListForm2.checkList.assembly.id, function(response) {
						checkListForm2.numberOfStages = response.data.data;
						checkListForm2.isVisiableStage = true;
					}, 'checkListForm2'); 
				}
			}
		}

		checkListForm2.changeStage = function() {
			if(checkListForm2.checkList.stage.id) {
				checkListForm2.isAddMore = true;
				CallRestApi.getRest('questions?getBy=assemblyAndStage&assemblyId=' + checkListForm2.checkList.assembly.id + '&stageId=' + checkListForm2.checkList.stage.id + '&start=0&length=1000', function(response) {
					checkListForm2.questtionData = response.data.data;
					angular.forEach(checkListForm2.questtionData, function(question, index) {
						question['questionText'] = parseInt(index) + 1 + ') ' + question.questionText;
					});
				}, 'checkListForm2');
				CallRestApi.getRest('checklists?getBy=assemblyAndStage&start=0&length=1000&assemblyId=' + checkListForm2.checkList.assembly.id + '&stageId=' + checkListForm2.checkList.stage.id, function(response) {
					if(response.data) {
						checkListForm2.checkList = response.data;
						checkListForm2.checkList.processAudit = false;
						checkListForm2.checkList.checkListQuestions=checkListForm2.checkList.checkListQuestions.sort(function(a, b) { return a.questionNumber - b.questionNumber });
					} else {
						checkListForm2.checkList.title = '';
						checkListForm2.checkList.number = '';
						delete checkListForm2.checkList.id;
						singleCheckListQuestion();
					}
				}, 'checkListForm2');
			}
		}

		checkListForm2.changeAuditArea = function() {
			if(checkListForm2.checkList.auditArea.id) {
				checkListForm2.isAddMore = true;
				CallRestApi.getRest('questions?getBy=auditarea&auditAreaId=' + checkListForm2.checkList.auditArea.id + '&start=0&length=1000', function(response) {
					checkListForm2.questtionData = response.data.data;
					angular.forEach(checkListForm2.questtionData, function(question, index) {
						question['questionText'] = parseInt(index) + 1 + ') ' + question.questionText;
					});
				}, 'checkListForm2');
				CallRestApi.getRest('checklists?getBy=auditarea&start=0&length=1000&auditAreaId=' + checkListForm2.checkList.auditArea.id, function(response) {
					if(response.data) {
						checkListForm2.checkList = response.data;
						checkListForm2.checkList.processAudit = true;
						checkListForm2.checkList.checkListQuestions = checkListForm2.checkList.checkListQuestions.sort(function(a, b) { return a.questionNumber - b.questionNumber });
					} else {
						checkListForm2.checkList.title = '';
						checkListForm2.checkList.number = '';
						delete checkListForm2.checkList.id;
						singleCheckListQuestion();
					}
				}, 'checkListForm2');
			}
		}

 		checkListForm2.addCheckListQuestion = function() {
			var checkListQuestion = {'question' : {}};
			checkListForm2.checkList.checkListQuestions.push(checkListQuestion);
		};

		singleCheckListQuestion = function() {
			var checkListQuestions = [];
			var checkListQuestion = {'question' : {}};
			checkListQuestions.push(checkListQuestion);
			checkListForm2.checkList.checkListQuestions = checkListQuestions;
		};

		checkListForm2.deleteCheckListQuestion = function(position) {
			var checkListQuestion = checkListForm2.checkList.checkListQuestions[position];
			if ($window.confirm("Are you sure you want to delete ?")) {
				if(checkListQuestion.id) {
					CallRestApi.deleteRest('checklists/deletechecklistquestion/' +checkListQuestion.id, function(response) {
						checkListForm2.checkList.checkListQuestions.splice(position, 1);
					});
				} else
					checkListForm2.checkList.checkListQuestions.splice(position, 1);
			}
		}

		checkListForm2.workInstructions = function(position) {
			var checkListQuestion = checkListForm2.checkList.checkListQuestions[position];
			if(checkListQuestion.question.id) {
				$scope.questionId = checkListQuestion.question.id;
				$rootScope.errors =[];
		 		ngDialog.open({
		 			templateUrl: 'src/solidus/checklist/tmpl/work-instruction-form.html',
		 			controller:'WorkInstructionsFormCtrl',
		 			controllerAs:'workInstructionsForm',
		 			scope: $scope,
		 			width: '200%'
	 			});
			}
		}

		checkListForm2.updateProcessAuditSelection = function(value) {
			checkListForm2.isVisiableAssembly = !value;
			checkListForm2.isAddMore = false;
			delete checkListForm2.checkList.id;
			checkListForm2.questtionData = [];
			checkListForm2.checkList.checkListQuestions = [];
			if(value === false) {
				checkListForm2.product.id = '';
				checkListForm2.isVisiableProductAssembly = false;
				checkListForm2.isVisiableStage = false;
			} else {
				if(checkListForm2.checkList.auditArea) {
					checkListForm2.checkList.auditArea.id = '';
				}
			}
		};
       	 
		checkListForm2.save = function() {
			var data = checkListForm2.checkList;
			if(checkListForm2.checkList.id) {
				CallRestApi.putRest('checklists', data, function(response) {
					$route.reload();
				}, null, 'checkListForm2');
			} else {
				CallRestApi.postRest('checklists', data, function(response) {
					$route.reload();
				}, 'checkListForm2');
			}
		}

		checkListForm2.cancel = function() {
			var url = "/checklists";
			$location.path(url);
		}
    	 
	});
