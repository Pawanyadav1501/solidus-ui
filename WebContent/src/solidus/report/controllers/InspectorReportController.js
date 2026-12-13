angular.module('Solidus.Report')
    .controller('InspectorReportCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,UtilsService,BASE_URL,$filter,$timeout) {
    	 var inspectorReport=this;
    	 
    	 $timeout(function () {
    		 inspectorReport.series = ['Total Inspection', 'Finished Inspection', 'Panding Inspection','Rejected Inspection'];
   		  }, 100);
    	 
    	 inspectorReport.onClick = function (points, evt) {
		  };
    	 
    	 CallRestApi.getRest('reports?find=inspectorwisereports&start=0&length=100',function(response){
			 inspectorReport.assemblies=response.data;
			 
			 inspectorReport.labels=[];
			 inspectorReport.data=[];
			 var itemValue=[];
			 var itemValue2=[];
			 var itemValue3=[];
			 var itemValue4=[];
			 var itemName=[];
	    		angular.forEach(response.data,function(value,index) {
	    			itemValue.push(value.totalInspection);
	    			itemValue2.push(value.totalFinishedInspection);
	    			itemValue3.push(value.totalPandingInspection);
	    			itemValue4.push(value.totalRejectedInspection);
	    			itemName.push(value.inspectorName);
	    			 });
	    		inspectorReport.labels = itemName;
	    		inspectorReport.data.push(itemValue);
	    		inspectorReport.data.push(itemValue2);
	    		inspectorReport.data.push(itemValue3);
	    		inspectorReport.data.push(itemValue4);
    	 });
    	 
    	 inspectorReport.downloadInspectorReport=function () {
    		 
   		   var canvas = $('#inspectorReport').find('canvas');
   		   var dataURL = canvas.get(0).toDataURL();
   		   UtilsService.download(dataURL,'InspectorReport');
    	 }
    });
