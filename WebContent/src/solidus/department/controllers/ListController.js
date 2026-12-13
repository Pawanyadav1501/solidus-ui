angular.module('Solidus.Department')
    .controller('DepartmentListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,$window,$route,CallRestApi) {

    	 var departmentList=this;
    	
    	 departmentList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("name").withTitle('Name'),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
        ]
    	 
    	 var order=[0, 'desc'];
    	 DatatableService.createOTable(this,'departments',departmentList.dtColumns,DTOptionsBuilder,$rootScope,null,order);
    	
    	 departmentList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             departmentList.tableInstance = datatableObj;
    	 };
    	 departmentList.nameSearchQuery='';
    	 
    	 departmentList.nameSearchTable = function(){
    	        var query = departmentList.nameSearchQuery;
    	        departmentList.tableInstance.columns(1).search(query).draw();
    	 };
    	 
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop2">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="departmentList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="departmentList.deleteDepartment('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	 }
    	 
    	 departmentList.dtOptions.withOption('fnRowCallback',function (nRow) {
    	        $compile(nRow)($scope);
    	  });
    	 
    	 departmentList.deleteDepartment=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('departments/'+id,function(response){
	    		   			departmentList.tableInstance.draw();
	     			});
    			 }
    		 }
    	 }
    	 
    	 departmentList.saveOrUpdate=function(id){
    		$scope.departmentId=id;
    		$rootScope.errors =[];
      		 ngDialog.open({
      			templateUrl: 'src/solidus/department/tmpl/form.html?key=vvvvv',
      			controller:'DepartmentFormCtrl',
      			controllerAs:'departmentForm',
      			scope: $scope,
      			width: '35%'
      			});
      	}
    	 
   		$scope.$on('ngDialog.closed', function (e, $dialog) {
   			departmentList.tableInstance.draw();
		});
    	
   });
