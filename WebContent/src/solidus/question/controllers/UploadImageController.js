angular.module('Solidus.Question').controller('UploadImageCtrl',function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	
    	var uploadImageForm=this;
    	uploadImageForm.question={};
    	uploadImageForm.question.path='';
    	
    	 $scope.uploadImage=function(){
    		 var file = $scope.questionImage;
    		 var fd = new FormData();
    		 fd.append('file', file);
    		 CallRestApi.postRestFile('files',fd,function(response){
    			 uploadImageForm.question.path=response.data.filePath;
        	 },'uploadImageForm');
    	 }
    	
    	
    	 uploadImageForm.submit=function(){
    		if($scope.questionId){
    			uploadImageForm.question['id']=$scope.questionId;
    			CallRestApi.putRest('questions?operation=imageUpload',uploadImageForm.question,function(response){
    				$scope.closeThisDialog();
    			},null,'uploadImageForm');
    		}
    	}
    	 
    });
