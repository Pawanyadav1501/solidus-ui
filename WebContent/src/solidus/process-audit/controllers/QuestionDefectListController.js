angular.module('Solidus.ProcessAudit').controller('QuestionProcessAuditDefectListCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,$window,BASE_URL,$routeParams,$location,Lightbox,$filter) {
    	
    	var questionDefectList=this;
    	questionDefectList.defects={};
    	
    	if($scope.checkListId){
    		 CallRestApi.getRest('processauditanswers?start=0&length=10&getDefectBy=checkListAndQuestion&checkListId='+$scope.checkListId+"&questionId="+$scope.questionId,function(response){
    			 angular.forEach(response.data.data,function(value,index) {
					 value.imageUrl=BASE_URL+'files?start=0&length=100&fileKey='+value.path;
				 });
    			 questionDefectList.defects=response.data.data;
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


