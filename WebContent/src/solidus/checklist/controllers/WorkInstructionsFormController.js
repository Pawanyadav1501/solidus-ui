angular.module('Solidus.CheckList').controller('WorkInstructionsFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog) {

		var workInstructionsForm = this;
		workInstructionsForm.formData = {};
		workInstructionsForm.confirmationOptions = [{ value: true, label: 'Yes' }, { value: false, label: 'No' }];
		workInstructionsForm.imageIndex = 0;

		if ($scope.questionId) {
			CallRestApi.getRest('questions/' + $scope.questionId, function (response) {
				workInstructionsForm.formData = response.data;
			});
		}

		workInstructionsForm.addWorkInstruction = function () {
			workInstructionsForm.formData.workInstructions.push({ cleco: false });
		};

		workInstructionsForm.deleteWorkInstruction = function (position) {
			var workInstruction = workInstructionsForm.formData.workInstructions[position];
			bootbox.confirm({
				message:"Are you sure you want to delete ?",
				title:'Delete',
                callback: function(data) {
                	if(data) {
        				if (workInstruction.id) {
        					CallRestApi.deleteRest('questions/deleteworkinstruction/' + workInstruction.id, function (response) {
        						workInstructionsForm.formData.workInstructions.splice(position, 1);
        					});
        				} else
        					workInstructionsForm.formData.workInstructions.splice(position, 1);
                	}
            	}
			});
		}

		workInstructionsForm.onImageClick = function (index) {
			workInstructionsForm.imageIndex = index;
		}
		$scope.uploadImage = function () {
			var file = $scope.workInstructionImage;
			var fd = new FormData();
			fd.append('file', file);
			$rootScope.errors = [];
			CallRestApi.postRestFile('files', fd, function (response) {
				workInstructionsForm.formData.workInstructions[workInstructionsForm.imageIndex].path = response.data.filePath;
			}, 'questionForm');
		}


		workInstructionsForm.submit = function () {
			if (workInstructionsForm.formData.id) {
				CallRestApi.putRest('questions', workInstructionsForm.formData, function (response) {
					ngDialog.close();
				}, null, 'workInstructionsForm');
			}

		}

	});


