angular.module('Solidus.Report').controller('StageDefectReportCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,UtilsService,BASE_URL,$filter,$timeout,$routeParams,$location) {
    	 var stageDefectReport=this;
    	 stageDefectReport.product={};
    	 
    	 stageDefectReport.labels=[];
    	 stageDefectReport.data=[];
    	 
    	 var data=[5000,7000,15000,25000];
    	 //stageDefectReport.data.push(data);
    	 

    	 
    	 $timeout(function () {
    		 stageDefectReport.series =["Missing Parts","Broken Parts","Process Skip","Wire Interchange"];
   		  }, 100);
    	 
    	 stageDefectReport.options = {
    			    tooltipEvents: [],
    			    showTooltips: true,
    			    tooltipCaretSize: 0,
    			    onAnimationComplete: function () {
    			        this.showTooltip(this.segments, true);
    			    },
    			};
    	 
    	 stageDefectReport.onClick = function (points, evt) {
		  };
		  
		  if($routeParams.productId){
			  stageDefectReport.product.name="Galaxy";
			  
			  CallRestApi.getRest('reports?find=stageWaiseDefectByFactory&start=0&length=100&factoryId='+$routeParams.factoryId+"&productId="+$routeParams.productId,function(response){
		    		 stageDefectReport.defectReports=response.data;
		    		 stageDefectReport.labels=[];
		    		 stageDefectReport.data=[];
					 var itemValue=[];
					 var itemName=[];
			    		angular.forEach(response.data,function(value,index) {
			    			itemValue.push(value.value);
			    			itemName.push(value.name);
			    			});
			    		stageDefectReport.labels = itemName;
			    		stageDefectReport.data=itemValue;
		    	 });
		  }
    	 
		  stageDefectReport.downloadStageDefectReport=function () {
    		 
   		   var canvas = $('#stageDefectReport').find('canvas');
   		   var dataURL = canvas.get(0).toDataURL();
   		   UtilsService.download(dataURL,'StageDefectReport');
    	 }
		  
		  stageDefectReport.back = function () {
	     		var url="/productdefectreports/"+$routeParams.productId+"/"+$routeParams.factoryId;
	 	    		$location.path(url);
		  };
    });
