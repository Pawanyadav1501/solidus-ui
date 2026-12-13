angular.module('Solidus.CheckList').controller('CheckListFormCtrl',
	function($scope, $rootScope, CallRestApi, $location, $route) {
		var checkListForm = this;

		$rootScope.errors = [];
		checkListForm.checkList = {};
		checkListForm.product = {};
		checkListForm.guidingimages = [];
		checkListForm.isVisiableProductAssembly = false;
		checkListForm.isVisiableStage = false;
		checkListForm.isAddMore = false;
		checkListForm.checkList.processAudit = false;

		checkListForm.maxDate = new Date();

		checkListForm.auditType = $rootScope.auditType;
		if(checkListForm.auditType) {
			checkListForm.checkList.processAudit = true;
			CallRestApi.getRest('auditareas?getBy=auditType&auditType=' + checkListForm.auditType + '&start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function(response) {
				checkListForm.auditareas = response.data.data;
			}, 'checkListForm');
		} else {
			CallRestApi.getRest('products?start=0&length=4000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function(response) {
				checkListForm.products = response.data.data;
				angular.forEach(checkListForm.products, function(value, index) {
					value.name = value.name + " - " + value.drawingNumber;
				});
			}, 'checkListForm');
		}
		
		checkListForm.changeAssembly = function() {
			checkListForm.numberOfStages = [];
			checkListForm.isAddMore = false;
			var isParent = false;
			if(checkListForm.checkList.assembly.id) {
				angular.forEach(checkListForm.assemblies, function(assembly, index) {
					if(assembly.id == checkListForm.checkList.assembly.id) {
						if(assembly.parent)
							isParent = true;
					}
				});
				
				if(isParent) {
					checkListForm.isVisiableStage = false;
					if(checkListForm.checkList.stage)
						checkListForm.checkList.stage.id = '';
					checkListForm.isAddMore = true;
	        			 
					CallRestApi.getRest('questions?getBy=assembly&assemblyId=' + checkListForm.checkList.assembly.id + '&start=0&length=1000', function(response) {
						checkListForm.questtionData = response.data.data;
						angular.forEach(checkListForm.questtionData, function(question, index) {
							question['questionText'] = parseInt(index) + 1 + ') ' + question.questionText;
						});
					}, 'checkListForm');
					CallRestApi.getRest('checklists?getBy=assembly&start=0&length=1000&assemblyId=' + checkListForm.checkList.assembly.id, function(response) {
						if(response.data) {
							checkListForm.checkList = response.data;
							checkListForm.checkList.processAudit = false;
							checkListForm.checkList.checkListQuestions = checkListForm.checkList.checkListQuestions.sort(function(a, b) { return a.questionNumber - b.questionNumber });
						} else {
							checkListForm.checkList.title='';
							checkListForm.checkList.number='';
							singleCheckListQuestion();
							delete checkListForm.checkList.id;
						}
					}, 'checkListForm');
				} else {
					checkListForm.checkList.checkListQuestions = [];
					checkListForm.checkList.id='';
					CallRestApi.getRest('stages?getBy=assembly&start=0&length=100&assemblyId=' + checkListForm.checkList.assembly.id, function(response) {
						checkListForm.numberOfStages = response.data.data;
						checkListForm.isVisiableStage = true;
					}, 'checkListForm'); 
				}
			}
		}

		checkListForm.changeStage = function() {
			if(checkListForm.checkList.stage.id) {
				checkListForm.isAddMore = true;
				CallRestApi.getRest('questions?getBy=assemblyAndStage&assemblyId=' + checkListForm.checkList.assembly.id + '&stageId=' + checkListForm.checkList.stage.id + '&start=0&length=1000', function(response) {
					checkListForm.questtionData = response.data.data;
					angular.forEach(checkListForm.questtionData, function(question, index) {
						question['questionText'] = parseInt(index) + 1 + ') ' + question.questionText;
					});
				}, 'checkListForm');
				CallRestApi.getRest('checklists?getBy=assemblyAndStage&start=0&length=1000&assemblyId=' + checkListForm.checkList.assembly.id + '&stageId=' + checkListForm.checkList.stage.id, function(response) {
					if(response.data) {
						checkListForm.checkList = response.data;
						checkListForm.checkList.processAudit = false;
						checkListForm.checkList.checkListQuestions=checkListForm.checkList.checkListQuestions.sort(function(a, b) { return a.questionNumber - b.questionNumber });
					} else {
						checkListForm.checkList.title = '';
						checkListForm.checkList.number = '';
						delete checkListForm.checkList.id;
						singleCheckListQuestion();
					}
				}, 'checkListForm');
			}
		}

		checkListForm.changeAuditArea = function() {
			if(checkListForm.checkList.auditArea.id) {
				checkListForm.isAddMore = true;
				CallRestApi.getRest('questions?getBy=auditarea&auditAreaId=' + checkListForm.checkList.auditArea.id + '&start=0&length=1000', function(response) {
					checkListForm.questtionData = response.data.data;
					angular.forEach(checkListForm.questtionData, function(question, index) {
						question['questionText'] = parseInt(index) + 1 + ') ' + question.questionText;
					});
				}, 'checkListForm');
				CallRestApi.getRest('checklists?getBy=auditarea&start=0&length=1000&auditAreaId=' + checkListForm.checkList.auditArea.id, function(response) {
					if(response.data) {
						checkListForm.checkList = response.data;
						checkListForm.checkList.processAudit = true;
						checkListForm.checkList.checkListQuestions = checkListForm.checkList.checkListQuestions.sort(function(a, b) { return a.questionNumber - b.questionNumber });
					} else {
						checkListForm.checkList.title = null;
						checkListForm.checkList.number = null;
						delete checkListForm.checkList.id;
						singleCheckListQuestion();
					}
				}, 'checkListForm');
			}
		}

 		checkListForm.addCheckListQuestion = function() {
			var checkListQuestion = {'question' : {}};
			checkListForm.checkList.checkListQuestions.push(checkListQuestion);
		};

		singleCheckListQuestion = function() {
			var checkListQuestions = [];
			var checkListQuestion = {'question' : {}};
			checkListQuestions.push(checkListQuestion);
			checkListForm.checkList.checkListQuestions = checkListQuestions;
		};

		checkListForm.deleteCheckListQuestion = function(position) {
			bootbox.confirm({
				message:"Are you sure you want to delete ?",
				title:'Delete',
                callback: function(data) {
                	if(data)
						checkListForm.checkList.checkListQuestions.splice(position, 1);
            	}
			});
		}

		checkListForm.save = function() {
			var data = checkListForm.checkList;
			if(checkListForm.checkList.id) {
				CallRestApi.putRest('checklists', data, function(response) {
					$route.reload();
				}, null, 'checkListForm');
			} else {
				CallRestApi.postRest('checklists', data, function(response) {
					$route.reload();
				}, 'checkListForm');
			}
		}

		checkListForm.cancel = function() {
			var url = checkListForm.auditType ? '/auditchecklists' : '/checklists';
			$location.path(url);
		}
    	 
	   	 checkListForm.fClick = function( data ) {
			 if(data.id) {
				checkListForm.checkList.checkListQuestions = [];
				checkListForm.questtionData = [];
				checkListForm.isVisiableProductAssembly = true;
				checkListForm.isVisiableStage = false;
				checkListForm.isAddMore = false;
				checkListForm.assemblies = [];
				CallRestApi.getRest('assemblies?getBy=product&start=0&length=100&productId=' + data.id + '&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function(response) {
					checkListForm.assemblies = response.data.data;
				}, 'checkListForm');
			 }
		}    
	
		 checkListForm.fReset = function() {
				checkListForm.checkList.checkListQuestions = [];
				checkListForm.questtionData = [];
				checkListForm.isVisiableProductAssembly = false;
				checkListForm.isVisiableStage = false;
				checkListForm.isAddMore = false;
				checkListForm.assemblies = [];
			 angular.forEach( checkListForm.products,function(value,index) {
				 value.ticked= false ; 
			 });
		 } 
		 
	});
