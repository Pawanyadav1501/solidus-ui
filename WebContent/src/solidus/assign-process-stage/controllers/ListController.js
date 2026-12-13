angular.module('Solidus.AssignProcessStage')
    .controller('AssignProcessStageListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,$window,CallRestApi,$route) {

    	 var assignProcessStageList=this;
    	
    	
    	 assignProcessStageList.dtColumns = [
    	    DTColumnBuilder.newColumn("id").withTitle('Id'),
            DTColumnBuilder.newColumn("processStage").withTitle('Process Stage').renderWith(processStageHtml),
            DTColumnBuilder.newColumn("inspectors").withTitle('Inspectors').notSortable().renderWith(inspectorHtml),
            DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml),
        ]
    	
    	 DatatableService.createOTable(this,'assignprocessstages',assignProcessStageList.dtColumns,DTOptionsBuilder,$rootScope,'',"desc");
    	
    	 assignProcessStageList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             assignProcessStageList.tableInstance = datatableObj;
    	 };
    	 assignProcessStageList.processStageSearchQuery='';
    	 
    	 assignProcessStageList.processStageSearchTable = function(){
    	        var query = assignProcessStageList.processStageSearchQuery;
    	        assignProcessStageList.tableInstance.columns(1).search(query).draw();
    	 };
    	 
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="assignProcessStageList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="assignProcessStageList.deleteassignProcessStage('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	 }
    	
    	 function processStageHtml(data, type, full, meta){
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
    	 
    	 assignProcessStageList.dtOptions.withOption('fnRowCallback',function (nRow) {
 	        $compile(nRow)($scope);
    	 });
    	 
    	 assignProcessStageList.deleteassignProcessStage=function(id){
       		 if(id){
       			 if ($window.confirm("Are you sure you want to delete ?")) {
           			 CallRestApi.deleteRest('assignprocessstages/'+id,function(response){
           	 			assignProcessStageList.tableInstance.draw();
            			});
       			 }
       		 }
       	 }
    	 
    	 
    	 assignProcessStageList.saveOrUpdate=function(id){
     		$scope.assignProcessStageId=id;
     		$rootScope.errors =[];
       		 ngDialog.open({
       			templateUrl: 'src/solidus/assign-process-stage/tmpl/form.html',
       			controller:'AssignProcessStageFormCtrl',
       			controllerAs:'assignProcessStageForm',
       			scope: $scope,
	   			width: '31%'
       			});
       	}
    	
 		$scope.$on('ngDialog.closed', function (e, $dialog) {
 			assignProcessStageList.tableInstance.draw();
		});
		
   });
