angular.module('Solidus.DefectGroup')
    .controller('DefectGroupListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,$window,$route,CallRestApi) {

    	 var defectGroupList=this;
    	
    	 defectGroupList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("name").withTitle('Name'),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
        ]
    	 
    	 var order=[0, 'desc'];
    	 DatatableService.createOTable(this,'defectgroups',defectGroupList.dtColumns,DTOptionsBuilder,$rootScope,null,order);
    	
    	 defectGroupList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             defectGroupList.tableInstance = datatableObj;
    	 };
    	 defectGroupList.nameSearchQuery='';
    	 
    	 defectGroupList.nameSearchTable = function(){
    	        var query = defectGroupList.nameSearchQuery;
    	        defectGroupList.tableInstance.columns(1).search(query).draw();
    	 };
    	 
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop2">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="defectGroupList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="defectGroupList.deleteDefectGroup('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	 }
    	 
    	 defectGroupList.dtOptions.withOption('fnRowCallback',function (nRow) {
    	        $compile(nRow)($scope);
    	  });
    	 
    	 defectGroupList.deleteDefectGroup=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('defectgroups/'+id,function(response){
	    		  			defectGroupList.tableInstance.draw();
	     			});
    			 }
    		 }
    	 }
    	 
    	 defectGroupList.saveOrUpdate=function(id){
    		$scope.defectGroupId=id;
    		$rootScope.errors =[];
      		 ngDialog.open({
      			templateUrl: 'src/solidus/defect-group/tmpl/form.html?key=vvvvv',
      			controller:'DefectGroupFormCtrl',
      			controllerAs:'defectGroupForm',
      			scope: $scope,
      			width: '35%'
      			});
      	}
    	
  		$scope.$on('ngDialog.closed', function (e, $dialog) {
  			defectGroupList.tableInstance.draw();
		});
		
   });
