angular.module('Solidus.Client')
    .controller('ClientListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,CallRestApi,$window,$route) {

    	 var clientList=this;
    	
    	 clientList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("name").withTitle('Name'),
            DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml)
        ]
    	
    	 DatatableService.createOTable(this,'clients',clientList.dtColumns,DTOptionsBuilder,$rootScope);
    	
    	 clientList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             clientList.tableInstance = datatableObj;
    	 };
    	 
    	 clientList.nameSearchQuery='';
    	 
    	 clientList.nameSearchTable = function(){
    	        var query = clientList.nameSearchQuery;
    	        clientList.tableInstance.columns(1).search(query).draw();
    	 };
    	 
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop3">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="clientList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="clientList.deleteClient('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
  	     }
    	 
    	 clientList.dtOptions.withOption('fnRowCallback',function (nRow) {
    	        $compile(nRow)($scope);
    	  });
    	 
    	 clientList.deleteClient=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('clients/'+id,function(response){
	    	    			clientList.tableInstance.draw();
	     			});
    			 }
    		 }
    	 }
    	 
    	 clientList.saveOrUpdate=function(id){
    		$scope.clientId=id;
    		$rootScope.errors =[];
      		 ngDialog.open({
      			templateUrl: 'src/solidus/client/tmpl/form.html',
      			controller:'ClientFormCtrl',
      			controllerAs:'clientForm',
      			scope: $scope,
      			width: '35%'
      			});
      	}
    	
     	 
    		$scope.$on('ngDialog.closed', function (e, $dialog) {
    			clientList.tableInstance.draw();
    		});
    		
   });
