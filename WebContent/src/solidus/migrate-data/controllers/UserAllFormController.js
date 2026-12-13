angular.module('Solidus.MigrateData').controller('MigrateAllUserFormCtrl',function ($rootScope,$scope,CallRestApi,$location,BASE_URL,ngDialog,$routeParams,$route) {
     var migrateAllUserForm=this;
     migrateAllUserForm.migrateUser={};
     migrateAllUserForm.migrateUser.appUser={};
     migrateAllUserForm.selectedAppusers=[];
     migrateAllUserForm.appusers=[];
     
     CallRestApi.getRest('factories?start=0&length=1000',function(response){
    	 migrateAllUserForm.factories=response.data.data;
     },'migrateAllUserForm');
     
     CallRestApi.getRest('allappusers?start=0&length=1000',function(response){
    	 migrateAllUserForm.appusers=response.data.data;
    	 angular.forEach(migrateAllUserForm.appusers,function(value,index) {
    		 value['name']=value.firstName+' '+value.lastName +"( "+value.userName+" )";
    		 value.ticked= false ;
		 });
     },'migrateAllUserForm');
     
     migrateAllUserForm.submitt=function(){
        CallRestApi.postRest('migrateappusers',migrateAllUserForm.migrateUser,function(response){
        	$route.reload();
        },'migrateAllUserForm');
     }
     
     
     migrateAllUserForm.fClick = function( data ) {           
		 if(data.id)
		 {
			 migrateAllUserForm.migrateUser.appUser['id']=data.id;
		 }
   	
	}    

     migrateAllUserForm.fSelectNone = function() {
		 migrateAllUserForm.migrateUser.appUser.id='';
		 angular.forEach( migrateAllUserForm.appusers,function(value,index) {
			 value.ticked= false ; 
		 });
	}

     migrateAllUserForm.fReset = function() {
    	 migrateAllUserForm.migrateUser.appUser.id='';
		 questionForm.selectedAppusers=[];
		 
		 angular.forEach( migrateAllUserForm.appusers,function(value,index) {
			 value.ticked= false ; 
		 });
	} 
    	 
});
