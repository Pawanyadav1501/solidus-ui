angular.module('Solidus.NonConformanceTeam')
    .controller('NonConformanceTeamFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	 var nonConformanceTeamForm=this;
    	 nonConformanceTeamForm.nonConformanceTeam={};
    	 nonConformanceTeamForm.appusers=[];
    	 nonConformanceTeamForm.nonConformanceTeam.members=[];
    	 nonConformanceTeamForm.departments=[];
    	 nonConformanceTeamForm.isUpdate = false;
    	 
    	 CallRestApi.getRest('appusers?get=allsupportgroupusers&start=0&length=8000',function(response){
    		 angular.forEach(response.data.data,function(value,index) {
    			 value['name']=value.firstName+' '+value.lastName+'-'+value.userName;
    			 value.ticked= false ; 
    			if(nonConformanceTeamForm.nonConformanceTeam){
    				 if(nonConformanceTeamForm.nonConformanceTeam.members.length>0){
        				 angular.forEach(nonConformanceTeamForm.nonConformanceTeam.members,function(audience,index) {
           					 if(audience.id == value.id){
           						 value.ticked= true ; 
           					 }
           				 });
        			 }
    			}
			 });
    		 nonConformanceTeamForm.appusers=response.data.data;
    	 },'nonConformanceTeamForm');
    	 
    	if($scope.nonConformanceTeamId){
    		CallRestApi.getRest('nonconformanceteams/'+$scope.nonConformanceTeamId,function(response){
    			nonConformanceTeamForm.nonConformanceTeam=response.data;
    			
    			angular.forEach(nonConformanceTeamForm.appusers,function(value,index) {
   				 angular.forEach(nonConformanceTeamForm.nonConformanceTeam.members,function(audience,index) {
   					 if(audience.id == value.id){
   						 value.ticked= true ; 
   					 }
   				 });
   			 });
	    	 nonConformanceTeamForm.departments.push(nonConformanceTeamForm.nonConformanceTeam.department);
	    	 },'nonConformanceTeamForm');
    	}else{
    		 CallRestApi.getRest('departments?columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc&start=0&length=100', function (response) {
 				nonConformanceTeamForm.departments = response.data.data;
    		 }, 'nonConformanceTeamForm');
    	}
    	
    	nonConformanceTeamForm.submit=function(){
    		if(nonConformanceTeamForm.nonConformanceTeam.id){
    			CallRestApi.putRest('nonconformanceteams',nonConformanceTeamForm.nonConformanceTeam,function(response){
    				ngDialog.close();
    			},null,'nonConformanceTeamForm');
    		}else{
    			CallRestApi.postRest('nonconformanceteams',nonConformanceTeamForm.nonConformanceTeam,function(response){
    				ngDialog.close();
    			},'nonConformanceTeamForm');
    		}
    	}
    	
    });
