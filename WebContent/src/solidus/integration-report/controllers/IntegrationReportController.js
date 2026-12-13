angular.module('Solidus.IntegrationReport').controller('IntegrationReportCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,$window,BASE_URL,$routeParams,$location,Lightbox,ngTreetableParams) {
    	
    	var integrationReport=this;
    	integrationReport.report={};
    	integrationReport.request={};
    	
    	integrationReport.report.data=[];
    	integrationReport.report.showDetail=false;
   	
    	integrationReport.dynamic_params = new ngTreetableParams({
            getNodes: function(parent) {
                return parent ? parent.childrens : integrationReport.report.data;
            },
            getTemplate: function(node) {
                return 'tree_node';
            },
            options: {
                onNodeExpand: function() {
                   // console.log('A node was expanded!');
                }
            }
        });

    	integrationReport.expanded_params = new ngTreetableParams({
            getNodes: function(parent) {
                return parent ? parent.childrens : integrationReport.report.data;
            },
            getTemplate: function(node) {
                return 'tree_node';
            },
            options: {
                initialState: 'expanded'
            }
        });
   	  
   	integrationReport.submit = function (url) {
   		$rootScope.errors =[];
   		CallRestApi.postRest('reports/integrationreports',integrationReport.request,function(response){
   			integrationReport.report=response.data;
   			angular.forEach(integrationReport.report.assemblyReports,function(assemblyReport,index) {
   				assemblyReport['type']='folder';
   				angular.forEach(assemblyReport.childrens,function(children,index) {
   					children['type']='file';
   	   			});
   			});
   			integrationReport.report.data=integrationReport.report.assemblyReports;
   			
   			integrationReport.dynamic_params.refresh();
   			if(response.data)
   			{
   				integrationReport.report.showDetail=true;
   			}else{
   				integrationReport.report.showDetail=false;
   			}
   		},'integrationReport');
   	}
   	
   	integrationReport.openLightboxModal = function (url) {
		 if(url != ''){
			 $scope.images = [{
                   'url': url,
                 }]
			 Lightbox.openModal($scope.images, 0);
		 }
	};
	
	$scope.report=function(id){
 		$scope.inspectionId=id;
		$rootScope.errors =[];
 		ngDialog.open({
 			templateUrl: 'src/solidus/inspection/tmpl/report.html',
 			controller:'ReportInspectionCtrl',
 			controllerAs:'reportInspectionForm',
 			scope: $scope,
 			width: '200%'
 			});
 	}
    	

   });


