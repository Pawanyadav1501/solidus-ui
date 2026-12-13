angular.module('Solidus.CodeGroup')
    .controller('CodeGroupListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,$window,$route,CallRestApi) {

    	 var codeGroupList=this;
    	 
    	 codeGroupList.types = [ {value: '', label: 'Type'}, {value: 'UD_CODE', label: 'UD Code'}, {value: 'DEFECT_CODE', label: 'Defect Code'} ];
    	
    	 codeGroupList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("name").withTitle('Name'),
            DTColumnBuilder.newColumn("type").withTitle('Type').renderWith(typeHtml),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
        ]
    	 
    	 var order=[0, 'desc'];
    	 DatatableService.createOTable(this,'codegroups',codeGroupList.dtColumns,DTOptionsBuilder,$rootScope,null,order);
    	
    	 codeGroupList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             codeGroupList.tableInstance = datatableObj;
    	 };
    	 codeGroupList.typeSearchQuery='';
    	 codeGroupList.searchTable = function(index, query){
    		 $rootScope.errors = [];
    	     codeGroupList.tableInstance.columns(index).search(query).draw();
    	 };
  
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop2">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="codeGroupList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="codeGroupList.deleteCodeGroup('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	 }
    	 
    	 function typeHtml(data, type, full, meta){
    		 var typeString = data === 'UD_CODE' ? 'UD Code' : data === 'DEFECT_CODE' ? ' Defect Code' : '';
    		return typeString; 
    	 }
    	 
    	 codeGroupList.dtOptions.withOption('fnRowCallback',function (nRow) {
    	        $compile(nRow)($scope);
    	  });
    	 
    	 codeGroupList.deleteCodeGroup=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('codegroups/'+id,function(response){
	    		 			codeGroupList.tableInstance.draw();
	     			});
    			 }
    		 }
    	 }
    	 
    	 codeGroupList.saveOrUpdate=function(id){
    		$scope.codeGroupId=id;
    		$rootScope.errors =[];
      		 ngDialog.open({
      			templateUrl: 'src/solidus/code-group/tmpl/form.html?key=vvvvv',
      			controller:'CodeGroupFormCtrl',
      			controllerAs:'codeGroupForm',
      			scope: $scope,
      			width: '35%'
      			});
      	}
    	
 		$scope.$on('ngDialog.closed', function (e, $dialog) {
 			codeGroupList.tableInstance.draw();
		});
		
   });
