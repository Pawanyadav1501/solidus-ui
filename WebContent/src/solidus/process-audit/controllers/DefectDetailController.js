angular.module('Solidus.ProcessAudit').controller('ProcessAuditDefectDetailCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,$window,BASE_URL,$routeParams,$location,Lightbox,$filter) {
    	
    	var defectDetail=this;
    	defectDetail.defect={};
    	
    	if($scope.answerId){
    		 CallRestApi.getRest('processauditanswers/'+$scope.answerId,function(response){
    			 response.data.imageUrl=BASE_URL+'files?start=0&length=100&fileKey='+response.data.path;
				 defectDetail.defect.defects=[];
				 defectDetail.defect.defects.push(response.data);
			 },'processAuditDefectDetail');
    	}
   	
    	defectDetail.openLightboxModal = function (url) {
		 if(url != ''){
			 $scope.images = [{
                   'url': url,
                 }]
			 Lightbox.openModal($scope.images, 0);
		 }
    	};
	
        	
   });


