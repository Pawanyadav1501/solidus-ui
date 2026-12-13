angular.module('Solidus.FaultIntimationTeam')
    .controller('FaultIntimationTeamFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	 var faultIntimationTeamForm=this;
    	 faultIntimationTeamForm.appusers=[];
    	 faultIntimationTeamForm.faultIntimationTeam={};
    	 faultIntimationTeamForm.faultIntimationTeam.members=[];
    	 
    	 CallRestApi.getRest('appusers?get=allsupportgroupusers&start=0&length=5000',function(response){
    		 angular.forEach(response.data.data,function(value,index) {
    			 value['name']=value.firstName+' '+value.lastName+'-'+value.userName;
    			 value.ticked= false ; 
    			if(faultIntimationTeamForm.faultIntimationTeam){
    				 if(faultIntimationTeamForm.faultIntimationTeam.members.length>0){
        				 angular.forEach(faultIntimationTeamForm.faultIntimationTeam.members,function(audience,index) {
           					 if(audience.id == value.id){
           						 value.ticked= true ; 
           					 }
           				 });
        			 }
    			}
			 });
    		 faultIntimationTeamForm.appusers=response.data.data;
    	 },'faultIntimationTeamForm');
    	
    	if($scope.faultIntimationTeamId){
    		CallRestApi.getRest('faultintimationteams/'+$scope.faultIntimationTeamId,function(response){
    			faultIntimationTeamForm.faultIntimationTeam=response.data;
    			
    			angular.forEach(faultIntimationTeamForm.appusers,function(value,index) {
      				 angular.forEach(faultIntimationTeamForm.faultIntimationTeam.members,function(audience,index) {
      					 if(audience.id == value.id){
      						 value.ticked= true ; 
      					 }
      				 });
      			 });
    		},'faultIntimationTeamForm');
    	}
    	
    	faultIntimationTeamForm.submit=function(){
    		if(faultIntimationTeamForm.faultIntimationTeam.id){
    			CallRestApi.putRest('faultintimationteams',faultIntimationTeamForm.faultIntimationTeam,function(response){
    				ngDialog.close();
    			},null,'faultIntimationTeamForm');
    		}else{
    			CallRestApi.postRest('faultintimationteams',faultIntimationTeamForm.faultIntimationTeam,function(response){
    				ngDialog.close();
    			},'faultIntimationTeamForm');
    		}
    	}
    	
    });
