angular.module('Solidus.Mytask').controller('WorkInstructionCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog) {

		var workInstruction = this;
		
		workInstruction.workInstructions = $scope.workInstructions;
		workInstruction.currentWorkInstructionNo = 1;
		workInstruction.totalWorkInstructions = $scope.workInstructions.length;
		workInstruction.isClecoRequestRunning = false;

		workInstruction.currentWorkInstruction = $scope.workInstructions[0];
		angular.forEach($scope.workInstructions, function (workInstruction, index) {
			if (workInstruction.designTime)
				workInstruction.designTime *= 1000;
		});
		if(!workInstruction.currentWorkInstruction.cleco) {
			$rootScope.$broadcast('timer-start');
			$rootScope.$broadcast('set-starttime', 0);
		}
		
		$rootScope.$on('timer-tick', function (event, data) {
			if(!workInstruction.currentWorkInstruction.cleco) {
				if(data.millis > workInstruction.currentWorkInstruction.designTime) {
					if(workInstruction.currentWorkInstructionNo < workInstruction.totalWorkInstructions) {
						workInstruction.currentWorkInstruction = $scope.workInstructions[workInstruction.currentWorkInstructionNo];
						workInstruction.currentWorkInstructionNo++;
						if(!workInstruction.currentWorkInstruction.cleco)
							$rootScope.$broadcast('set-starttime', 0);
						else
							$rootScope.$broadcast('timer-stop');
					} else {
						$rootScope.$broadcast('timer-stop');
						clearInterval(workInstruction.interval);
						$scope.closeThisDialog();
					}
				}
			}
			
			return;
		});
		
		workInstruction.interval = setInterval(function(){
	    	
			if(workInstruction.currentWorkInstruction.cleco && !workInstruction.isClecoRequestRunning) {
				workInstruction.isClecoRequestRunning = true;
	    		CallRestApi.getRestSync('modelvinbatches?getOne&start=0&length=100&modelNumber=' + $scope.modelNumber +
	    				'&serialNumber=' + $scope.serialNumber + '&stageId=' + workInstruction.currentWorkInstruction.stageId, function (response) {
	    			if(response != null) {
	    				if(!response.result) {
	    					workInstruction.currentWorkInstruction.operations -= 1;
	    					if(workInstruction.currentWorkInstruction.operations == 0) {
	    						if(workInstruction.currentWorkInstructionNo < workInstruction.totalWorkInstructions) {
	    							workInstruction.currentWorkInstruction = $scope.workInstructions[workInstruction.currentWorkInstructionNo];
	    							workInstruction.currentWorkInstructionNo++;
	    							if(!workInstruction.currentWorkInstruction.cleco) {
	    								$rootScope.$broadcast('timer-start');
	    								$rootScope.$broadcast('set-starttime', 0);
	    							}
	    						} else {
	    							$rootScope.$broadcast('timer-stop');
	    							clearInterval(workInstruction.interval);
	    							$scope.closeThisDialog();
	    						}
	    					}
	    				}
	    			}
					workInstruction.isClecoRequestRunning = false;
	    		});
			}
	    }, 300);
	    
	});


