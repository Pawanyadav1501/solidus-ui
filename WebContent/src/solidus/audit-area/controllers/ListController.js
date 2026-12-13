angular.module('Solidus.AuditArea').controller('AuditAreaListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, $route, CallRestApi, $routeParams) {

    	 var auditAreaList=this;
    	
    	 auditAreaList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("name").withTitle('Name'),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
        ]
    	 
    	 var order=[0, 'desc'];
		if ($routeParams.auditType) {
			auditAreaList.auditType = $routeParams.auditType;
			DatatableService.createOTable(this, 'auditareas?getBy=auditType&auditType=' + auditAreaList.auditType, auditAreaList.dtColumns, DTOptionsBuilder, $rootScope, null, order);
		}
    	
    	 auditAreaList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             auditAreaList.tableInstance = datatableObj;
    	 };
    	 auditAreaList.nameSearchQuery='';
    	 
    	 auditAreaList.nameSearchTable = function(){
    	        var query = auditAreaList.nameSearchQuery;
    	        auditAreaList.tableInstance.columns(1).search(query).draw();
    	 };
    	 
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop2">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="auditAreaList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="auditAreaList.deleteAuditArea('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	 }
    	 
    	 auditAreaList.dtOptions.withOption('fnRowCallback',function (nRow) {
    	        $compile(nRow)($scope);
    	  });
    	 
    	 auditAreaList.deleteAuditArea=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('auditareas/'+id,function(response){
	    	    			auditAreaList.tableInstance.draw();
	     			});
    			 }
    		 }
    	 }
    	 
    	 auditAreaList.saveOrUpdate=function(id){
    		$scope.auditAreaId=id;
    		$rootScope.errors =[];
      		 ngDialog.open({
				templateUrl: 'src/solidus/audit-area/tmpl/form.html',
      			controller:'AuditAreaFormCtrl',
      			controllerAs:'auditAreaForm',
      			scope: $scope,
      			width: '35%'
      			});
      	}
    	
    		$scope.$on('ngDialog.closed', function (e, $dialog) {
    			auditAreaList.tableInstance.draw();
    		});
        	
   });
