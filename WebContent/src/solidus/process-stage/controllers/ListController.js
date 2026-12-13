angular.module('Solidus.ProcessStage')
    .controller('ProcessStageListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,$window,$route,CallRestApi) {

    	 var processStageList=this;
    	
    	 processStageList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("name").withTitle('Name'),
            DTColumnBuilder.newColumn("lowerLimit").withTitle('Lower Limit'),
            DTColumnBuilder.newColumn("upperLimit").withTitle('Upper Limit'),
            DTColumnBuilder.newColumn("unit").withTitle('Unit'),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
        ]
    	 
    	 var order=[0, 'desc'];
    	 DatatableService.createOTable(this,'processstages',processStageList.dtColumns,DTOptionsBuilder,$rootScope,null,order);
    	
    	 processStageList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             processStageList.tableInstance = datatableObj;
    	 };
    	 processStageList.nameSearchQuery='';
    	 
    	 processStageList.nameSearchTable = function(){
    	        var query = processStageList.nameSearchQuery;
    	        processStageList.tableInstance.columns(1).search(query).draw();
    	 };
    	 
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop2">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="processStageList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="processStageList.deleteProcessStage('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	 }
    	 
    	 processStageList.dtOptions.withOption('fnRowCallback',function (nRow) {
    	        $compile(nRow)($scope);
    	  });
    	 
    	 processStageList.deleteProcessStage=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('processstages/'+id,function(response){
	    	    			processStageList.tableInstance.draw();
	     			});
    			 }
    		 }
    	 }
    	 
    	 processStageList.saveOrUpdate=function(id){
    		$scope.processStageId=id;
    		$rootScope.errors =[];
      		 ngDialog.open({
      			templateUrl: 'src/solidus/process-stage/tmpl/form.html?key=vvvvv',
      			controller:'ProcessStageFormCtrl',
      			controllerAs:'processStageForm',
      			scope: $scope,
      			width: '35%'
      			});
      	}
     	 
    		$scope.$on('ngDialog.closed', function (e, $dialog) {
    			processStageList.tableInstance.draw();
    		});
    		
   });
