angular.module('Solidus.Organization')
    .controller('OrganizationAdminListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,CallRestApi,$window,$route) {

    	 var organizationAdminList=this;
    	
    	 organizationAdminList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("firstName").withTitle('Name').renderWith(nameHtml),
            DTColumnBuilder.newColumn("email").withTitle('Email'),
            DTColumnBuilder.newColumn("mobile").withTitle('Mobile'),
            DTColumnBuilder.newColumn("organization").withTitle('Organization').renderWith(organizationHtml),
            DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml)
        ]
    	
    	 var order = [0, 'desc'];
    	 DatatableService.createOTable(this,'organizationadmins',organizationAdminList.dtColumns,DTOptionsBuilder,$rootScope, null, order);
    	
    	 organizationAdminList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             organizationAdminList.tableInstance = datatableObj;
    	 };
    	 organizationAdminList.nameSearchQuery='';
    	 organizationAdminList.emailSearchQuery='';
    	 organizationAdminList.mobileSearchQuery='';
    	 organizationAdminList.organizationSearchQuery='';
    	 
    	 organizationAdminList.nameSearchTable = function(){
    	        var query = organizationAdminList.nameSearchQuery;
    	        organizationAdminList.tableInstance.columns(1).search(query).draw();
    	 };
    	 organizationAdminList.emailSearchTable = function(){
 	        var query = organizationAdminList.emailSearchQuery;
 	        organizationAdminList.tableInstance.columns(2).search(query).draw();
    	 };
    	 organizationAdminList.mobileSearchTable = function(){
	        var query = organizationAdminList.mobileSearchQuery;
	        organizationAdminList.tableInstance.columns(3).search(query).draw();
    	 };
    	 organizationAdminList.organizationSearchTable = function(){
  	        var query = organizationAdminList.organizationSearchQuery;
  	        organizationAdminList.tableInstance.columns(4).search(query).draw();
     	 };
    	 
        function nameHtml(data, type, full, meta){
        	if(full.middleName && full.middleName != null)
        		return full.firstName + " " + full.middleName + " " + full.lastName;
        	else
        		return full.firstName + " " + full.lastName;
     	}
        function organizationHtml(data, type, full, meta){
        	if(data)
        		return data.name;
        	return '';
     	}
   	 	function actionHtml(data, type, full, meta){
	   	 	var html='<div class="dropdown drop">';
				html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
				html+='</button>';
				html+='<ul class="dropdown-menu">';
				html+='<li><a href="javascript:void(0)" ng-click="organizationAdminList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
				html+='<li><a title="Resend Crediental" href="javascript:void(0)" ng-click="organizationAdminList.resendCreandital('+data+')"><span class="fa fa-envelope-o green" aria-hidden="true"></span> Resend Crediental</a></li>';
				html+='<li><a title="Reset Crediental" href="javascript:void(0)" ng-click="organizationAdminList.viewCreandital('+data+')"><span class="icomoon-icon-key-2 yellow" aria-hidden="true"></span>Reset Crediental</a></li>';
				html+='<li><a href="javascript:void(0)" ng-click="organizationAdminList.deleteOrganizationAdmin('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
				html+='</ul>';
				html+='</div>';
			return html;
	    }
 	 
   	    organizationAdminList.dtOptions.withOption('fnRowCallback',function (nRow) {
 	        $compile(nRow)($scope);
 	    });
   	    
   	 organizationAdminList.deleteOrganizationAdmin=function(id){
		 if(id){
			 if ($window.confirm("Are you sure you want to delete ?")) {
    			 CallRestApi.deleteRest('appusers/'+id,function(response){
    					organizationAdminList.tableInstance.draw();
     			});
			 }
		 }
	 }
   	 
   	organizationAdminList.resendCreandital=function(id){
		 if(id){
			 if ($window.confirm("Are you sure do you want to resend password ?")) {
   			 CallRestApi.postRest('appusers/resendcredentials?appUserId='+id,null,function(response){
   				 	organizationAdminList.tableInstance.draw();
    			});
			 }
		 }
	 }
 	 
   	organizationAdminList.viewCreandital=function(id){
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
  	
   	 organizationAdminList.saveOrUpdate=function(id){
 		$scope.organizationAdminId=id;
 		$rootScope.errors =[];
   		 ngDialog.open({
   			templateUrl: 'src/solidus/organization/tmpl/admin-form.html',
   			controller:'OrganizationAdminFormCtrl',
   			controllerAs:'organizationAdminForm',
   			scope: $scope,
   			});
   	}
    	
		$scope.$on('ngDialog.closed', function (e, $dialog) {
			organizationAdminList.tableInstance.draw();
		});
		
   });
