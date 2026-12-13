angular.module('Solidus.Mytask').controller('QuestionDefectListCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,$window,BASE_URL,$routeParams,$location,Lightbox,$filter) {
    	
    	var questionDefectList=this;
    	questionDefectList.defects={};
    	questionDefectList.isChoice = true;
    	
    	if($scope.checkListId){
    		 CallRestApi.getRest('answers?start=0&length=10&getDefectBy=checkListAndQuestion&checkListId='+$scope.checkListId+"&questionId="+$scope.questionId,function(response){
    			 angular.forEach(response.data.data,function(value,index) {
    				 if(value.path)
    					 value.imageUrl=BASE_URL+'files?start=0&length=100&fileKey='+value.path;
				 });
    			 questionDefectList.defects=response.data.data;
    			 if(questionDefectList.defects.length > 0)
    				 questionDefectList.isChoice = questionDefectList.defects[0].question.choice;
			 });
    	}
   	
    	questionDefectList.openLightboxModal = function (url) {
		 if(url != ''){
			 $scope.images = [{
                   'url': url,
                 }]
			 Lightbox.openModal($scope.images, 0);
		 }
    	};
   });


