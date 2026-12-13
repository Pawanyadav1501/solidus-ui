angular.module('Solidus.Mytask').controller('AllDefectListCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,$window,BASE_URL,$routeParams,$location,Lightbox,$filter) {
    	
    	var allDefectList=this;
    	allDefectList.defects = [];
    	
    	if($scope.checkListId){
    		 CallRestApi.getRest('answers?start=0&length=10&getDefectBy=checkList&checkListId='+$scope.checkListId,function(response){
    			 angular.forEach(response.data.data,function(value,index) {
					 value.imageUrl=BASE_URL+'files?start=0&length=100&fileKey='+value.path;
				 });
    			 allDefectList.defects=response.data.data;
			 });
    	}
   	
    	allDefectList.openLightboxModal = function (url) {
		 if(url != ''){
			 $scope.images = [{
                   'url': url,
                 }]
			 Lightbox.openModal($scope.images, 0);
		 }
    	};
	
        	
   });


