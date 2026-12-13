angular.module('Solidus.CheckList').controller('CheckListDetailCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,$window,BASE_URL,$routeParams,$location,Lightbox,$filter) {
    	
    	var checkDetail=this;
    	checkDetail.checkList={};
    	
    	if($scope.checkListId){
    		 CallRestApi.getRest('checklists/inspectionchecklists/'+$scope.checkListId,function(response){
				 if(response.data){
					 response.data.checkListQuestions=$filter('orderBy')(response.data.checkListQuestions, 'questionNumber', false) 
				 }
				 angular.forEach(response.data.checkListQuestions,function(value,index) {
					 value.imageUrl=BASE_URL+'files?start=0&length=100&fileKey='+value.question.path;
				 });
				 response.data.checkListQuestions=response.data.checkListQuestions.sort(function(a, b){return a.questionNumber-b.questionNumber});
				 checkDetail.checkList=response.data;
			 });
    	}
   	
    	checkDetail.openLightboxModal = function (url) {
		 if(url != ''){
			 $scope.images = [{
                   'url': url,
                 }]
			 Lightbox.openModal($scope.images, 0);
		 }
    	};
	
    	checkDetail.uploadImage = function(id) {
			$scope.questionId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/question/tmpl/upload-image.html',
				controller: 'UploadImageCtrl',
				controllerAs: 'uploadImageForm',
				scope: $scope,
				width: '29%'
			});
		}
   	
		$scope.$on('ngDialog.closed', function (e, $dialog) {
	    	checkDetail.checkList={};
	   		 CallRestApi.getRest('checklists/inspectionchecklists/'+$scope.checkListId,function(response){
				 if(response.data){
					 response.data.checkListQuestions=$filter('orderBy')(response.data.checkListQuestions, 'questionNumber', false) 
				 }
				 angular.forEach(response.data.checkListQuestions,function(value,index) {
					 value.imageUrl=BASE_URL+'files?start=0&length=100&fileKey='+value.question.path;
				 });
				 response.data.checkListQuestions=response.data.checkListQuestions.sort(function(a, b){return a.questionNumber-b.questionNumber});
				 checkDetail.checkList=response.data;
			 });
		});
		
   });


