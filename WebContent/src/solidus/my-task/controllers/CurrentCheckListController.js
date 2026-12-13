angular.module('Solidus.Mytask').controller('CurrentCheckListCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,$window,BASE_URL,$routeParams,$location,Lightbox,$filter) {
    	
    	var currentCheckList=this;
    	currentCheckList.checkList={};
    	
    	if($scope.checkListId){
    		 CallRestApi.getRest('checklists/inspectionchecklists/'+$scope.checkListId,function(response){
				 if(response.data){
					 response.data.checkListQuestions=$filter('orderBy')(response.data.checkListQuestions, 'questionNumber', false) 
				 }
				 angular.forEach(response.data.checkListQuestions,function(value,index) {
					 value.imageUrl=BASE_URL+'files?start=0&length=100&fileKey='+value.question.path;
				 });
				 currentCheckList.checkList=response.data;
			 });
    	}
   	
    	currentCheckList.openLightboxModal = function (url) {
		 if(url != ''){
			 $scope.images = [{
                   'url': url,
                 }]
			 Lightbox.openModal($scope.images, 0);
		 }
    	};
	
        	
   });


