angular.module('Solidus.Inspection')
    .controller('ReviewInspectionCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,$window,BASE_URL) {
    	
    	var reviewInspectionForm=this;
    	reviewInspectionForm.stageInspection={} 
    	reviewInspectionForm.review={} 
    	reviewInspectionForm.checkboxes = [{
            name: 'Accepted',
            checked: false,
            id:0,
            status:'FINISHED'
          }, {
            name: 'Rejected',
            checked: false,
            id:1,
            status:'REJECTED'
          }
        ];
    	
    	reviewInspectionForm.isRemark=false;
    	
    	if($scope.inspectionId){
    		$scope.tabs = [];
        	CallRestApi.getRest('inspections/'+$scope.inspectionId,function(response){
        		var stageInspections=[];
        		angular.forEach(response.data.stageInspections,function(value,index) {
        			if(value.status ==='SUBMITTED'){
        				CallRestApi.getRest('answers?getBy=stageInspection&start=0&length=100&stageInspectionId='+value.id,function(response){
            				angular.forEach(response.data.data,function(value,index) {
            					if(value.path){
                					value['imgUrl']=BASE_URL+'files?start=0&length=100&fileKey='+value.path;
            					}
            				});
            				var stageName=value.stage.stageName ;
            				if(response.data.data)
            				{
            					$scope.tabs.push({ title:stageName, content:response.data.data,id:value.id });
            				}else{
            					$scope.tabs.push({ title:stageName, content:null });
            				}
            			},'reviewInspectionForm');
        			}
   			 });
        		reviewInspectionForm.review=response.data;
        		var date = new Date(reviewInspectionForm.review.time);
        		date.setMilliseconds(date.getMilliseconds()-19800000);
        		reviewInspectionForm.review['time']=timeFormat(date,"HH:MM:SS");
        		reviewInspectionForm.review['number']=padDigits(response.data.id,7);
        		//reviewInspectionForm.review['assemblyNumber']=padDigits(reviewInspectionForm.review.batch.assembly.id,7);
        	},'reviewInspectionForm');
        }

   	    $scope.model = {name: 'Tabs'};
   	    
   	 $scope.currentTabClick = function(title) {
   			angular.forEach($scope.tabs,function(value,index) {
   				if(value.title===title){
   					reviewInspectionForm.stageInspection.id=value.id;
   				}
   			});
   			
   			/*angular.forEach(reviewInspectionForm.checkboxes, function(checkbox, index) {
   	        	  checkbox.checked = false;
   	        });*/
   			/*reviewInspectionForm.isRemark=false;
   			reviewInspectionForm.status="";
   			reviewInspectionForm.remark="";*/
   	  };
   	  
   	reviewInspectionForm.updateSelection = function(position) {
        angular.forEach(reviewInspectionForm.checkboxes, function(checkbox, index) {
          if (position != index) {
        	  checkbox.checked = false;
          }else{
        	  console.log("Review Status ---> "+reviewInspectionForm.selected);
        	  reviewInspectionForm.status=reviewInspectionForm.selected;
          }
        });
        
        if(reviewInspectionForm.status === "REJECTED"){
        	reviewInspectionForm.isRemark=true;
        }else{
        	reviewInspectionForm.isRemark=false;
        }
      }
   	    
   	 function padDigits(number, digits) {
		    return Array(Math.max(digits - String(number).length + 1, 0)).join(0) + number;
	 }
        	
    	reviewInspectionForm.save=function()
    	{
    		var inspection;
    		if(reviewInspectionForm.status === "REJECTED"){
    			inspection={'id':$scope.inspectionId,'status':reviewInspectionForm.status,'remark':reviewInspectionForm.remark}
            }else if(reviewInspectionForm.status === "FINISHED"){
            	inspection={'id':$scope.inspectionId,'status':reviewInspectionForm.status}
            }else{
            	inspection={'id':$scope.inspectionId}
            }
    		
    		 CallRestApi.putRest('inspections?operation=review',inspection,function(response){
    			 ngDialog.close();
        	 },null,'reviewInspectionForm');
         }
    	function timeFormat(date, format) {
    	    // Calculate time parts and replace instances in format string accordingly
    	    format = format.replace("HH", (date.getHours() < 10 ? '0' : '') + date.getHours() );
    	    format = format.replace("MM", (date.getMinutes() < 10 ? '0' : '') + date.getMinutes());
    	    format = format.replace("SS", (date.getSeconds() < 10 ? '0' : '') + date.getSeconds());
    	    return format;
    	} 
   });


