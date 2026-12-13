angular.module('Solidus.AssignAuditArea')
    .controller('AssignAuditAreaListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,$window,CallRestApi,$route) {

    	 var assignAuditAreaList=this;
 		assignAuditAreaList.auditType = 'PROCESS_AUDIT';
    	
    	 assignAuditAreaList.dtColumns = [
    	    DTColumnBuilder.newColumn("id").withTitle('Id'),
            DTColumnBuilder.newColumn("auditArea").withTitle('Audit Area').renderWith(auditAreaHtml),
            DTColumnBuilder.newColumn("inspectors").withTitle('Inspectors').notSortable().renderWith(inspectorHtml),
            DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml),
        ]
    	
 		var order = [0, 'desc'];
    	 DatatableService.createOTable(this,'assignauditareas',assignAuditAreaList.dtColumns,DTOptionsBuilder,$rootScope, null, order);
    	
    	 assignAuditAreaList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             assignAuditAreaList.tableInstance = datatableObj;
    	 };
    	 
    	 assignAuditAreaList.searchTable = function(index, query) {
    	        assignAuditAreaList.tableInstance.columns(index).search(query).draw();
    	 };
    	 
 		assignAuditAreaList.updateProcessAuditSelection = function (value) {
			assignAuditAreaList.auditType = value;
			assignAuditAreaList.searchTable(0, value);
		};

    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="assignAuditAreaList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="assignAuditAreaList.deleteAssignAuditArea('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	 }
    	
    	 function auditAreaHtml(data, type, full, meta){
         		if(data){
         			return data.name;
         		}
         		return '';
         }
    	 
    	 function inspectorHtml(data, type, full, meta){
    		 var inspector='';
    		 if(data.length>0){
    			 angular.forEach(data,function(value,index) {
    				 if(data.length-1 === index){
    					 inspector = inspector +" "+ value.firstName+" "+value.lastName;
    				 }else{
    					 inspector = inspector +" "+ value.firstName+" "+value.lastName+" , ";
    				 }
    				 
    			 });
      		}
      		return inspector;
    	 }
    	 
    	 assignAuditAreaList.dtOptions.withOption('fnRowCallback',function (nRow) {
 	        $compile(nRow)($scope);
    	 });
    	 
    	 assignAuditAreaList.deleteAssignAuditArea=function(id){
       		 if(id){
       			 if ($window.confirm("Are you sure you want to delete ?")) {
           			 CallRestApi.deleteRest('assignauditareas/'+id,function(response){
           	 			assignAuditAreaList.tableInstance.draw();
            			});
       			 }
       		 }
       	 }
    	 
    	 assignAuditAreaList.saveOrUpdate=function(id){
     		$scope.assignAuditAreaId=id;
			$scope.auditType = assignAuditAreaList.auditType;
     		$rootScope.errors =[];
       		 ngDialog.open({
       			templateUrl: 'src/solidus/assign-audit-area/tmpl/form.html',
       			controller:'AssignAuditAreaFormCtrl',
       			controllerAs:'assignAuditAreaForm',
       			scope: $scope,
	   			width: '31%'
       			});
       	}
    	
 		$scope.$on('ngDialog.closed', function (e, $dialog) {
 			assignAuditAreaList.tableInstance.draw();
		});
		
   });
