angular.module('Solidus.Organization').controller('OrganizationDetailCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,$window,BASE_URL,$routeParams,$location,Lightbox,$filter) {
    	
    	var organizationDetail=this;
    	organizationDetail.organization={};
    	
    	if($scope.organizationId){
    		 CallRestApi.getRest('organizations/'+$scope.organizationId,function(response){
    			 organizationDetail.organization=response.data;
			 });
    	}
   });


