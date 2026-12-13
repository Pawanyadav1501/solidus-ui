angular.module('Solidus.Shifts')
    .controller('ShiftFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,$filter) {
    	
    	var shiftForm=this;
    	shiftForm.shift={};
    	
    	var startTime=new Date();
    	startTime.setHours(9);
    	startTime.setMinutes(0);
    	shiftForm.startTime=startTime;
    	shiftForm.endTime=new Date(shiftForm.startTime).setHours(shiftForm.startTime.getHours()+8);
    	shiftForm.ismeridian=true;
    	
    	if($scope.shiftsId){
    		CallRestApi.getRest('shifts/'+$scope.shiftsId,function(response){
    			shiftForm.shift.id=response.data.id;
    			shiftForm.shift.name=response.data.name;
    			shiftForm.startTime=new Date(response.data.startTime);
    			shiftForm.startTime.setHours(shiftForm.startTime.getHours() - 5); 
    			shiftForm.startTime.setMinutes(shiftForm.startTime.getMinutes() - 30);
    			shiftForm.endTime=new Date(response.data.endTime);
    			shiftForm.endTime.setHours(shiftForm.endTime.getHours() - 5); 
    			shiftForm.endTime.setMinutes(shiftForm.endTime.getMinutes() - 30);
    		},'shiftForm');
    	}
    	
    	shiftForm.submit=function(){
    		shiftForm.shift.startTime= $filter('date')(new Date(shiftForm.startTime), 'HH:mm:00');
    		shiftForm.shift.endTime=$filter('date')(new Date(shiftForm.endTime), 'HH:mm:59');
    		
    		if($scope.shiftsId){
    			CallRestApi.putRest('shifts',shiftForm.shift,function(response){
    				ngDialog.close();
    			},null,'shiftForm');
    		}else{
    			CallRestApi.postRest('shifts',shiftForm.shift,function(response){
    				ngDialog.close();
    			},'shiftForm');
    		}
    	}
    	
    });
