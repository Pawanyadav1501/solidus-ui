angular.module('Solidus.SpotBuyChecklist').controller('UploadDrawingCtrl',
			function($rootScope, $scope, CallRestApi) {

    	var uploadDrawingForm = this;
    	uploadDrawingForm.formData = { drawingPath: '' };

    	 $scope.uploadImage = function() {
    		 var file = $scope.drawingFile;
    		 var fd = new FormData();
    		 fd.append('file', file);
    		 CallRestApi.postRestFile('files', fd, function(response) {
    			 uploadDrawingForm.formData.drawingPath = response.data.filePath;
        	 },'uploadDrawingForm');
    	 }

    	 uploadDrawingForm.submit = function() {
    		if($scope.checklistId) {
    			uploadDrawingForm.formData.id = $scope.checklistId;
    			CallRestApi.putRest('checklists?operation=uploadDrawing', uploadDrawingForm.formData, function(response) {
    				$scope.closeThisDialog();
    			}, null, 'uploadDrawingForm');
    		}
    	}

    });
