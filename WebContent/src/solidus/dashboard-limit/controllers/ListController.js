angular.module('Solidus.DashboardLimit')
    .controller('DashboardLimitListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,CallRestApi,$window,$route) {

    	 var dashboardLimitList=this;
    	
    	 dashboardLimitList.dtColumns = [
               DTColumnBuilder.newColumn("id").withTitle('ID').renderWith(detailHtml),
               DTColumnBuilder.newColumn("limitCategory").withTitle('Limit Category').renderWith(limitHtml),
               DTColumnBuilder.newColumn("stageCategory").withTitle('Stage Category').renderWith(nameHtml),
               DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml),
        ]
    	
    	 DatatableService.createOTable(this,'dashboardlimits',dashboardLimitList.dtColumns,DTOptionsBuilder,$rootScope);
    	
    	 dashboardLimitList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             dashboardLimitList.tableInstance = datatableObj;
    	 };
    	 dashboardLimitList.nameSearchQuery='';
    	 
    	 dashboardLimitList.nameSearchTable = function(){
    	        var query = dashboardLimitList.nameSearchQuery;
    	        dashboardLimitList.tableInstance.columns(2).search(query).draw();
    	 };
    	 
         function detailHtml(data, type, full, meta){
         	return html ='<a title="View Details" href="javascript:void(0)" ng-click="dashboardLimitList.viewDetail('+data+')">'+data+'</a>';
         }
         
         function limitHtml(data, type, full, meta){
        	 var value = '';
         	if(data) {
         		if(data === 'PPM_TRENDS')
         			value = 'Mfg defect PPM';
         		else if(data === 'INSPECTION_DEFECTS')
         			value = 'Total No of defects';
         		else if(data === 'PROCESS_AUDIT_TRENDS')
         			value = 'Process audit compliance';
         		else if(data === 'PROCESS_AUDIT_NCS')
         			value = 'Total No of NCs';
         		else if(data === 'SPC_Z_VALUE')
         			value = 'Z Value';
         		else if(data === 'SPC_CPK')
         			value = 'Cpk';
         	}
         	return value;
      	}
         function nameHtml(data, type, full, meta){
         	if(data)
      	        return data.name;
         	return '';
      	}
   	 	function actionHtml(data, type, full, meta){
	   	 	var html='<div class="dropdown drop">';
				html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
				html+='</button>';
				html+='<ul class="dropdown-menu">';
				html+='<li><a href="javascript:void(0)" ng-click="dashboardLimitList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
				html+='<li><a href="javascript:void(0)" ng-click="dashboardLimitList.deleteDashboardLimit('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
				html+='</ul>';
				html+='</div>';
			return html;
	    }
 	 
   	    dashboardLimitList.dtOptions.withOption('fnRowCallback',function (nRow) {
 	        $compile(nRow)($scope);
 	    });
   	    
   	 dashboardLimitList.deleteDashboardLimit=function(id){
		 if(id){
			 if ($window.confirm("Are you sure you want to delete?")) {
    			 CallRestApi.deleteRest('dashboardlimits/'+id,function(response){
    					dashboardLimitList.tableInstance.draw();
     			});
			 }
		 }
	 }
   	 
   	 dashboardLimitList.saveOrUpdate=function(id){
  		$scope.dashboardLimitId=id;
  		$rootScope.errors =[];
    		 ngDialog.open({
    			templateUrl: 'src/solidus/dashboard-limit/tmpl/form.html',
    			controller:'DashboardLimitFormCtrl',
    			controllerAs:'dashboardLimitForm',
    			scope: $scope,
    			width: '40%',
    			});
    	}
     	
   	 dashboardLimitList.viewDetail=function(id){
  		$scope.dashboardLimitId=id;
  		$rootScope.errors =[];
    		 ngDialog.open({
    			templateUrl: 'src/solidus/dashboard-limit/tmpl/detail.html',
    			controller:'DashboardLimitDetailCtrl',
    			controllerAs:'dashboardLimitDetail',
    			scope: $scope,
    			width: '35%',
    			});
    	}
     	
		$scope.$on('ngDialog.closed', function (e, $dialog) {
			dashboardLimitList.tableInstance.draw();
		});
		
   });
