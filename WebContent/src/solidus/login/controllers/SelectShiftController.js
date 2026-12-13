angular.module('Solidus.Login').controller('SelectShiftCtrl',
    function ($rootScope, $scope, CallRestApi, ngDialog, $localStorage, UtilsService, $location) {
    	 var selectShiftForm=this;
    	 selectShiftForm.shift={} 
    	
    	 CallRestApi.getRest('shifts?start=0&length=100&columns[2][data]=startTime&columns[2][name]=&columns[2][searchable]=true&columns[2][orderable]=true&columns[2][search][value]=&columns[2][search][regex]=false&order[0][column]=2&order[0][dir]=asc',function(response){
    		 var shifts=[{"id":'','name':'SelectOne'}];
    		 if(response.data.data){
    			 angular.forEach(response.data.data,function(value,index) {
    				 var shiftName= value.name+' ('+getTimeWithAmPm(value.startTime) +' - '+ getTimeWithAmPm(value.endTime)+')';
        			 value.name=shiftName;
    				 shifts.push(value);
    			 });
    		 }
    		 
    		 selectShiftForm.shifts=shifts;
    	 },'selectShiftForm');
    	 
    	 function getTimeWithAmPm(time){
				var date = new Date(time);
				date.setHours(date.getHours()); 
	    		date.setMinutes(date.getMinutes());
				var minutes=date.getMinutes();
				if(date.getMinutes()<10){
					minutes = '0'+date.getMinutes();
				}
				
				if(date.getHours() < 12 &&  date.getHours() > 0){
					return date.getHours()+':'+minutes+' AM';
				}else if(date.getHours() == 0){
					return '12:'+minutes+'  AM';
				}else if(date.getHours() == 12){
					return date.getHours()+':'+minutes+'  PM';
				}
				return '0'+date.getHours()-12+':'+minutes+' PM';
			}
    	 
    	 selectShiftForm.save=function(){
    		 if(selectShiftForm.shift.id){
    			 $localStorage.shiftId=selectShiftForm.shift.id;
    			 var role=UtilsService.getCurrentUserRole();
     			ngDialog.close();
     			$location.path('/dashbord');
    		 }
    	 }
    	 
   });
