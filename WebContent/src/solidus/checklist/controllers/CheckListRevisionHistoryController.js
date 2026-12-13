angular.module('Solidus.CheckList').controller('CheckListRevisionHistoryCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,$window,BASE_URL,$routeParams,$location,Lightbox,$filter) {
    	
    	var checkListRevisionHistory=this;
    	checkListRevisionHistory.checkList={};
    	
    	if($scope.checkListId){
    		 CallRestApi.getRest('checklists?start=0&length=100&get=revisionHistory&checkListId='+$scope.checkListId,function(response){
    			 
    			  angular.forEach(response.data,function(value,index) {
					 value.revisionDate=$filter('date')(new Date(value.revisionDate), 'dd/MM/yyyy');
				 });
    			 checkListRevisionHistory.checkList.checkListRevisions=response.data;
			 });
    	}
   });


