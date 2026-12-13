angular.module('Solidus.Report').controller('ProductDefectReportCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,UtilsService,BASE_URL,$filter,$timeout,$routeParams,$location) {
    	 var productDefectReport=this;
    	 productDefectReport.product={};
    	 
    	 productDefectReport.labels=[];
    	 productDefectReport.data=[];
    	 
    	 $timeout(function () {
    		 productDefectReport.series = [''];
   		  }, 100);
    	 
    	 productDefectReport.onClick = function (points, evt) {
      		var url="/stagedefectreports/"+$routeParams.productId+"/"+$routeParams.factoryId;;
  	    		$location.path(url);
		  };
		  
		  if($routeParams.productId){
			  productDefectReport.product.name="Galaxy";
			  CallRestApi.getRest('reports?find=defectParetoByFactory&start=0&length=100&factoryId='+$routeParams.factoryId+"&productId="+$routeParams.productId,function(response){
		    		 productDefectReport.assemblies=response.data;
					 
		    		 productDefectReport.labels=[];
		    		 productDefectReport.data=[];
					 var itemValue=[];
					 var itemName=[];
			    		angular.forEach(response.data,function(value,index) {
			    			itemValue.push(value.value);
			    			itemName.push(value.name);
			    			});
			    		productDefectReport.labels = itemName;
			    		productDefectReport.data.push(itemValue);
		    	 });
		  }
    	 
		  productDefectReport.downloadProductDefectReport=function () {
    		 
   		   var canvas = $('#productDefectReport').find('canvas');
   		   var dataURL = canvas.get(0).toDataURL();
   		   UtilsService.download(dataURL,'ProductDefectReport');
    	 }
		  
		  productDefectReport.back = function () {
	     		var url="/factoryproductreports/"+$routeParams.factoryId;
	 	    		$location.path(url);
		  };
    });
