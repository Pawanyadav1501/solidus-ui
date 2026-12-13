angular.module('Solidus.ProcessAuditCategory').controller('ProcessAuditCategoryListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, $route, CallRestApi, $routeParams) {

    	 var processAuditCategoryList=this;
    	
    	 processAuditCategoryList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("name").withTitle('Name'),
            DTColumnBuilder.newColumn("auditArea").withTitle('Audit Area').renderWith(auditAreaHtml),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
        ]
    	 
    	 var order=[0, 'desc'];
		if ($routeParams.auditType) {
			processAuditCategoryList.auditType = $routeParams.auditType;
			DatatableService.createOTable(this, 'processauditcategories?getBy=auditType&auditType=' + processAuditCategoryList.auditType, processAuditCategoryList.dtColumns, DTOptionsBuilder, $rootScope, null, order);
		}
    	
    	 processAuditCategoryList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             processAuditCategoryList.tableInstance = datatableObj;
    	 };
    	 processAuditCategoryList.nameSearchQuery='';
    	 
    	 processAuditCategoryList.nameSearchTable = function(){
    	        var query = processAuditCategoryList.nameSearchQuery;
    	        processAuditCategoryList.tableInstance.columns(1).search(query).draw();
    	 };
    	 
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop2">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="processAuditCategoryList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="processAuditCategoryList.deleteProcessAuditCategory('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	 }
    	 function auditAreaHtml(data, type, full, meta){
    		 if(data){
    			 return data.name;
    		 }
    		 return "";
    	 }
    	 processAuditCategoryList.dtOptions.withOption('fnRowCallback',function (nRow) {
    	        $compile(nRow)($scope);
    	  });
    	 
    	 processAuditCategoryList.deleteProcessAuditCategory=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('processauditcategories/'+id,function(response){
	    		 			processAuditCategoryList.tableInstance.draw();
	     			});
    			 }
    		 }
    	 }
    	 
    	 processAuditCategoryList.saveOrUpdate=function(id){
    		$scope.processAuditCategoryId=id;
    		$rootScope.errors =[];
      		 ngDialog.open({
				templateUrl: 'src/solidus/process-audit-category/tmpl/form.html',
      			controller:'ProcessAuditCategoryFormCtrl',
      			controllerAs:'processAuditCategoryForm',
      			scope: $scope,
      			width: '35%'
      			});
      	}
    	
 		$scope.$on('ngDialog.closed', function (e, $dialog) {
 			processAuditCategoryList.tableInstance.draw();
		});
		
   });
