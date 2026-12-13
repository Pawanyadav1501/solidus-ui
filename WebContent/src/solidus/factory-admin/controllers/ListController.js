angular.module('Solidus.FactoryAdmin')
    .controller('FactoryAdminListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,CallRestApi,$window,$route) {

    	 var factoryAdminList=this;
    	
    	 factoryAdminList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("firstName").withTitle('Name').renderWith(nameHtml),
            DTColumnBuilder.newColumn("email").withTitle('Email'),
            DTColumnBuilder.newColumn("mobile").withTitle('Mobile'),
            DTColumnBuilder.newColumn("userName").withTitle('Employee User Name'),
            DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml)
        ]
    	
    	 DatatableService.createOTable(this,'factoryadmins',factoryAdminList.dtColumns,DTOptionsBuilder,$rootScope);
    	
    	 factoryAdminList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             factoryAdminList.tableInstance = datatableObj;
    	 };
    	 factoryAdminList.nameSearchQuery='';
    	 factoryAdminList.emailSearchQuery='';
    	 factoryAdminList.mobileSearchQuery='';
    	 factoryAdminList.employeeIdSearchQuery='';
    	 
    	 factoryAdminList.nameSearchTable = function(){
    	        var query = factoryAdminList.nameSearchQuery;
    	        factoryAdminList.tableInstance.columns(1).search(query).draw();
    	 };
    	 
    	 factoryAdminList.employeeIdSearchTable = function(){
 	        var query = factoryAdminList.employeeIdSearchQuery;
 	        factoryAdminList.tableInstance.columns(4).search(query).draw();
    	 };
    	 factoryAdminList.emailSearchTable = function(){
 	        var query = factoryAdminList.emailSearchQuery;
 	        factoryAdminList.tableInstance.columns(2).search(query).draw();
    	 };
    	 factoryAdminList.mobileSearchTable = function(){
	        var query = factoryAdminList.mobileSearchQuery;
	        factoryAdminList.tableInstance.columns(3).search(query).draw();
    	 };
    	 
        function nameHtml(data, type, full, meta){
     	        return full.firstName+" "+full.lastName;
     	}
   	 	function actionHtml(data, type, full, meta){
	   	 	var html='<div class="dropdown drop">';
				html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
				html+='</button>';
				html+='<ul class="dropdown-menu">';
				html+='<li><a href="javascript:void(0)" ng-click="factoryAdminList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
				html+='<li><a title="Resend Crediental" href="javascript:void(0)" ng-click="factoryAdminList.resendCreandital('+data+')"><span class="fa fa-envelope-o green" aria-hidden="true"></span> Resend Crediental</a></li>';
				html+='<li><a title="Reset Crediental" href="javascript:void(0)" ng-click="factoryAdminList.viewCreandital('+data+')"><span class="icomoon-icon-key-2 yellow" aria-hidden="true"></span>Reset Crediental</a></li>';
				html+='<li><a href="javascript:void(0)" ng-click="factoryAdminList.deleteFactoryAdmin('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
				html+='</ul>';
				html+='</div>';
			return html;
	    }
 	 
   	    factoryAdminList.dtOptions.withOption('fnRowCallback',function (nRow) {
 	        $compile(nRow)($scope);
 	    });
   	    
   	 factoryAdminList.deleteFactoryAdmin=function(id){
		 if(id){
			 if ($window.confirm("Are you sure you want to delete ?")) {
    			 CallRestApi.deleteRest('appusers/'+id,function(response){
    					factoryAdminList.tableInstance.draw();
     			});
			 }
		 }
	 }
   	 
   	factoryAdminList.resendCreandital=function(id){
		 if(id){
			 if ($window.confirm("Are you sure do you want to resend password ?")) {
   			 CallRestApi.postRest('appusers/resendcredentials?appUserId='+id,null,function(response){
   				 	factoryAdminList.tableInstance.draw();
    			});
			 }
		 }
	 }
 	 
   	factoryAdminList.viewCreandital=function(id){
		 if(id){
			 $scope.employeeId=id;
			 $rootScope.errors =[];
	   		 ngDialog.open({
	   			templateUrl: 'src/solidus/employee/tmpl/view-password.html',
	   			controller:'ViewPasswordFormCtrl',
	   			controllerAs:'viewPasswordForm',
	   			scope: $scope,
	   			width: '29%'
	   			});
		 }
	 }
	 
   	 factoryAdminList.saveOrUpdate=function(id){
 		$scope.factoryAdminId=id;
 		$rootScope.errors =[];
   		 ngDialog.open({
   			templateUrl: 'src/solidus/factory-admin/tmpl/form.html',
   			controller:'FactoryAdminFormCtrl',
   			controllerAs:'factoryAdminForm',
   			scope: $scope,
   			});
   	}
    	
		$scope.$on('ngDialog.closed', function (e, $dialog) {
			factoryAdminList.tableInstance.draw();
		});
		
   });
