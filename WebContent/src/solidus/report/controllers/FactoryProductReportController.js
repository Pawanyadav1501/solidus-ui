angular.module('Solidus.Report').controller('FactoryProductReportCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,UtilsService,BASE_URL,$filter,$timeout,$routeParams,$location) {
    	 var factoryProductReport=this;
    	 factoryProductReport.factory={};
    	 
    	 factoryProductReport.labels=[];
    	 factoryProductReport.data=[];
    	 
    	 
    	 $timeout(function () {
    		 factoryProductReport.series = [];
   		  }, 100);
    	 
    	 factoryProductReport.onClick = function (points, evt) {
 	    		
 	    		var productId=0;
 	    		angular.forEach(points,function(value,index) {
 	      			angular.forEach(factoryProductReport.products,function(product,index) {
 	        			if(product.productName === value.label){
 	        				productId=product.productId;
 	        			}
 	        			});
 	      		});
 	    		if(productId>0){
 	    			var url="/productdefectreports/"+productId+"/"+$routeParams.factoryId;
 	    	    	$location.path(url);
 	    		}
    		 
		  };
		  
		  if($routeParams.factoryId){
				 CallRestApi.getRest('factories/'+$routeParams.factoryId,function(response){
					 factoryProductReport.factory=response.data;
				 },'factoryProductReport');
				 
				 CallRestApi.getRest('reports?find=productTrandsByFactory&start=0&length=100&factoryId='+$routeParams.factoryId,function(response){
		    		 factoryProductReport.products=response.data;
					 
		    		 factoryProductReport.labels=[];
		    		 factoryProductReport.data=[];
					 var itemValue=[];
					 var itemName=[];
			    		angular.forEach(response.data,function(value,index) {
			    			itemValue.push(value.value);
			    			itemName.push(value.productName);
			    			});
			    		factoryProductReport.labels = itemName;
			    		factoryProductReport.data.push(itemValue);
		    	 });
		  }
    	 
    	 
		  factoryProductReport.downloadFactoryProductReport=function () {
    		 
   		   var canvas = $('#factoryProductReport').find('canvas');
   		   var dataURL = canvas.get(0).toDataURL();
   		   UtilsService.download(dataURL,'FactoryProductReport');
    	 }
		  
		 factoryProductReport.back = function () {
	     		var url="/orgadmindashbord";
	 	    		$location.path(url);
		};
    });
