angular.module('Solidus.Factory')
    .controller('FactoryListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,CallRestApi,$window,$route) {

    	 var factoryList=this;
    	
    	 factoryList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("name").withTitle('Name').renderWith(nameHtml),
            DTColumnBuilder.newColumn("email").withTitle('Email'),
            DTColumnBuilder.newColumn("mobile").withTitle('Mobile'),
            DTColumnBuilder.newColumn("contactPersonName").withTitle('Contact Person Name'),
            DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml)
        ]
    	
    	 DatatableService.createOTable(this,'factories',factoryList.dtColumns,DTOptionsBuilder,$rootScope);
    	
    	 factoryList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             factoryList.tableInstance = datatableObj;
    	 };
    	 factoryList.nameSearchQuery='';
    	 factoryList.emailSearchQuery='';
    	 factoryList.mobileSearchQuery='';
    	 factoryList.contactPersonNameSearchQuery='';
    	 
    	 factoryList.nameSearchTable = function(){
    	        var query = factoryList.nameSearchQuery;
    	        factoryList.tableInstance.columns(1).search(query).draw();
    	 };
    	 
    	 factoryList.contactPersonNameSearchTable = function(){
 	        var query = factoryList.contactPersonNameSearchQuery;
 	        factoryList.tableInstance.columns(4).search(query).draw();
    	 };
    	 factoryList.emailSearchTable = function(){
 	        var query = factoryList.emailSearchQuery;
 	        factoryList.tableInstance.columns(2).search(query).draw();
    	 };
    	 factoryList.mobileSearchTable = function(){
	        var query = factoryList.mobileSearchQuery;
	        factoryList.tableInstance.columns(3).search(query).draw();
    	 };
    	 
        function nameHtml(data, type, full, meta){
     	        return '<a href="javascript:void(0)" ng-click="factoryList.viewDetail('+full.id+')">'+data+'</a>';
     	}
   	 	function actionHtml(data, type, full, meta){
	   	 	var html='<div class="dropdown drop">';
				html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
				html+='</button>';
				html+='<ul class="dropdown-menu">';
				html+='<li><a href="javascript:void(0)" ng-click="factoryList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
				html+='<li><a href="javascript:void(0)" ng-click="factoryList.deleteFactory('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
				html+='</ul>';
				html+='</div>';
			return html;
	    }
 	 
   	    factoryList.dtOptions.withOption('fnRowCallback',function (nRow) {
 	        $compile(nRow)($scope);
 	    });
   	    
   	 factoryList.deleteFactory=function(id){
		 if(id){
			 if ($window.confirm("Are you sure you want to delete ?")) {
    			 CallRestApi.deleteRest('factories/'+id,function(response){
    					factoryList.tableInstance.draw();
     			});
			 }
		 }
	 }
   	 
   	factoryList.viewDetail=function(id){
		 if(id){
			 $scope.factoryId=id;
			 $rootScope.errors =[];
	   		 ngDialog.open({
	   			templateUrl: 'src/solidus/factory/tmpl/detail.html',
	   			controller:'FactoryDetailCtrl',
	   			controllerAs:'factoryDetail',
	   			scope: $scope
	   			});
		 }
	 }
 	 
   	 factoryList.saveOrUpdate=function(id){
 		$scope.factoryId=id;
 		$rootScope.errors =[];
   		 ngDialog.open({
   			templateUrl: 'src/solidus/factory/tmpl/form.html',
   			controller:'FactoryFormCtrl',
   			controllerAs:'factoryForm',
   			scope: $scope,
   			});
   	}
    	
		$scope.$on('ngDialog.closed', function (e, $dialog) {
			factoryList.tableInstance.draw();
		});
		
   });
