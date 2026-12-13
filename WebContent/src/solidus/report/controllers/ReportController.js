angular.module('Solidus.Report')
    .controller('ReportCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,UtilsService,BASE_URL,$filter) {
    	 var report=this;
    	 report.showReportDetails=false;
    
    	 CallRestApi.getRest('products?start=0&length=100&columns[2][data]=name&columns[2][name]=&columns[2][searchable]=true&columns[2][orderable]=true&columns[2][search][value]=&columns[2][search][regex]=false&order[0][column]=2&order[0][dir]=asc',function(response){
    		 report.products=response.data.data;
    	 }, 'report');
    	 
    	 report.changeProduct=function(){
    		 report.showReportDetails=false;
    		 CallRestApi.getRest('assemblies?getBy=product&start=0&length=100&productId='+report.product.id,function(response){
    			 report.assemblies=response.data.data;
        	 }, 'report');
    	 }
    	 report.changeAssembly=function(){
    		 report.showReportDetails=false;
    		 if(report.assembly.id){
    			 CallRestApi.getRest('batches?Find=ByAssemblyForReport&start=0&length=100&assembly='+report.assembly.id,function(response){
        			 report.batches=response.data;
            	 }, 'report');
    		 }
    	 }
    	 report.changeBatch=function(){
    		 if(report.batch.id){
    			 CallRestApi.getRest('batches/'+report.batch.id+'/reports?start=0&length=100',function(response){
        			 report.batchReport=response.data;
        			 var duration=report.batchReport.inspectionDuration/3600;
        			 report.batchReport.duration=duration;
        			 report.batchReport.reportDate = $filter('date')(new Date(report.batchReport.reportDate), "dd-MM-yyyy");
        			 if(report.batchReport.revisionDate){
        				 report.batchReport.revisionDate = $filter('date')(new Date(report.batchReport.revisionDate), "dd-MM-yyyy");
        			 }
        			 report.showReportDetails=true;
        			 angular.forEach(report.batchReport.reportLineItems,function(reportLineItem,index) {
        				 angular.forEach(reportLineItem.measuredValues,function(measuredValue,index) {
        					if(measuredValue.value === 'Yes')
             				{
             					measuredValue.value='Ok';
             				}else if(measuredValue.value === 'No')
             				{
             					measuredValue.value='Not Ok';
             				}
            			 });
        			 });
            	 }, 'report');
    		 }else{
    			 report.showReportDetails=false;
    		 }
    	 }
    	 
    	 report.downloadAsPdf=function(){
    		 if(report.batch.id){
    				var authToken= UtilsService.getAuthenticateToken();
    	    		var url=BASE_URL+ "pdf/report/"+report.batch.id+"?X-QDISC-AUTHTOKEN="+authToken+"&inlineFlag=false";
    	   			window.open(url, '_self');
    		 }
    	 }
    	
    });
