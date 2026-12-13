angular.module('Solidus.DashboardLimit').controller('DashboardLimitDetailCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,$window,BASE_URL,$routeParams,$location,Lightbox,$filter) {
    	
    	var dashboardLimitDetail=this;
    	dashboardLimitDetail.dashboardLimit = {};
    	
    	if($scope.dashboardLimitId){
    		 CallRestApi.getRest('dashboardlimits/'+$scope.dashboardLimitId,function(response){
				 dashboardLimitDetail.dashboardLimit = response.data;
	        	 var limitCategory = dashboardLimitDetail.dashboardLimit.limitCategory;
	          	if(limitCategory) {
		        	 var value = '';
	          		if(limitCategory === 'PPM_TRENDS')
	          			value = 'Mfg defect PPM';
	          		else if(limitCategory === 'INSPECTION_DEFECTS')
	          			value = 'Total No of defects';
	          		else if(limitCategory === 'PROCESS_AUDIT_TRENDS')
	          			value = 'Process audit compliance';
	          		else if(limitCategory === 'PROCESS_AUDIT_NCS')
	          			value = 'Total No of NCs';
	          		else if(limitCategory === 'SPC_Z_VALUE')
	          			value = 'Z Value';
	          		else if(limitCategory === 'SPC_CPK')
	          			value = 'Cpk';
	          		dashboardLimitDetail.dashboardLimit.limitCategory = value;
	          	}
//				 response.data.checkListQuestions=response.data.checkListQuestions.sort(function(a, b){return a.questionNumber-b.questionNumber});
	          	dashboardLimitDetail.dashboardLimit.dashboardLimitValues = dashboardLimitDetail.dashboardLimit.dashboardLimitValues
	          		.sort(function(a, b){return a.factory.id - b.factory.id});

			 }, 'dashboardLimitDetail');
    	}
        	
   });


