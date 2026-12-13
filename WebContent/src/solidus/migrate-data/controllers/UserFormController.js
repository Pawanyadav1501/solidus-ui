angular.module('Solidus.MigrateData').controller('MigrateUserFormCtrl',function ($rootScope,$scope,CallRestApi,$location,BASE_URL,ngDialog,$routeParams,$route) {
     var migrateUserForm=this;
     migrateUserForm.migrateUser={};
     migrateUserForm.migrateUser.appUser={};
     migrateUserForm.selectedAppusers=[];
     migrateUserForm.appusers=[];
     
     CallRestApi.getRest('factories?start=0&length=1000',function(response){
    	 migrateUserForm.factories=response.data.data;
     },'migrateUserForm');
     
     CallRestApi.getRest('dataappusers?start=0&length=1000',function(response){
    	 migrateUserForm.appusers=response.data.data;
    	 angular.forEach(migrateUserForm.appusers,function(value,index) {
    		 value['name']=value.firstName+' '+value.lastName +"( "+value.userName+" )";
    		 value.ticked= false ;
		 });
     },'migrateUserForm');
     
     migrateUserForm.submitt=function(){
        CallRestApi.postRest('migrateappusers',migrateUserForm.migrateUser,function(response){
        	$route.reload();
        },'migrateUserForm');
     }
     
     
     migrateUserForm.fClick = function( data ) {           
		 if(data.id)
		 {
			 migrateUserForm.migrateUser.appUser['id']=data.id;
		 }
   	
	}    

     migrateUserForm.fSelectNone = function() {
		 migrateUserForm.migrateUser.appUser.id='';
		 angular.forEach( migrateUserForm.appusers,function(value,index) {
			 value.ticked= false ; 
		 });
	}

     migrateUserForm.fReset = function() {
    	 migrateUserForm.migrateUser.appUser.id='';
		 questionForm.selectedAppusers=[];
		 
		 angular.forEach( migrateUserForm.appusers,function(value,index) {
			 value.ticked= false ; 
		 });
	} 
    	 
});
