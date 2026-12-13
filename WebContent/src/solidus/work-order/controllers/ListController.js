angular.module('Solidus.WorkOrders')
    .controller('WorkOrdersListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,$timeout,$filter,CallRestApi,$window,$route) {

    	 var workOredersList=this;
    	
    	 workOredersList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("name").withTitle('Name'),
            DTColumnBuilder.newColumn('quantity').withTitle('Quantity'),
            DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml)
        ]
    	
    	 DatatableService.createOTable(this,'workorders',workOredersList.dtColumns,DTOptionsBuilder,$rootScope);
    	
    	 workOredersList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             workOredersList.tableInstance = datatableObj;
    	 };
    	 workOredersList.nameSearchQuery='';
    	 
    	 workOredersList.nameSearchTable = function(){
    	        var query = workOredersList.nameSearchQuery;
    	        workOredersList.tableInstance.columns(1).search(query).draw();
    	 };
    	
    	 
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop2">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="workOredersList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="workOredersList.deleteWorkOrder('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	  }
     	 
    	 workOredersList.dtOptions.withOption('fnRowCallback',function (nRow) {
  	        $compile(nRow)($scope);
     	 });
    	 
    	 workOredersList.deleteWorkOrder=function(id){
    		 if(id){
    			 $timeout(function () {
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('workorders/'+id,function(response){
	    	    			workOredersList.tableInstance.draw();
	     			});
    			 }
    			 });
    		 }
    	 }
     	 
    	 workOredersList.saveOrUpdate=function(id){
      		$scope.workOrderId=id;
      		$rootScope.errors =[];
        		 ngDialog.open({
        			templateUrl: 'src/solidus/work-order/tmpl/form.html',
        			controller:'WorkOrderFormCtrl',
        			controllerAs:'workOrderForm',
        			scope: $scope
        			});
        	}
     	 
    		$scope.$on('ngDialog.closed', function (e, $dialog) {
    			workOredersList.tableInstance.draw();
    		});
    	
   });
