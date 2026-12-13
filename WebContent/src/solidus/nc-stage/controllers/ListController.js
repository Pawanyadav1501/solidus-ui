angular.module('Solidus.NcStage')
    .controller('NcStageListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,$window,$route,CallRestApi) {

    	 var ncStageList=this;
    	
    	 ncStageList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("name").withTitle('Name'),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
        ]
    	 
    	 var order=[0, 'desc'];
    	 DatatableService.createOTable(this,'ncstages',ncStageList.dtColumns,DTOptionsBuilder,$rootScope,null,order);
    	
    	 ncStageList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             ncStageList.tableInstance = datatableObj;
    	 };
    	 ncStageList.nameSearchQuery='';
    	 
    	 ncStageList.nameSearchTable = function(){
    	        var query = ncStageList.nameSearchQuery;
    	        ncStageList.tableInstance.columns(1).search(query).draw();
    	 };
    	 
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop2">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="ncStageList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="ncStageList.deleteNcStage('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	 }
    	 
    	 ncStageList.dtOptions.withOption('fnRowCallback',function (nRow) {
    	        $compile(nRow)($scope);
    	  });
    	 
    	 ncStageList.deleteNcStage=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('ncstages/'+id,function(response){
	    		 			ncStageList.tableInstance.draw();
	     			});
    			 }
    		 }
    	 }
    	 
    	 ncStageList.saveOrUpdate=function(id){
    		$scope.ncStageId=id;
    		$rootScope.errors =[];
      		 ngDialog.open({
      			templateUrl: 'src/solidus/nc-stage/tmpl/form.html?key=vvvvv',
      			controller:'NcStageFormCtrl',
      			controllerAs:'ncStageForm',
      			scope: $scope,
      			width: '35%'
      			});
      	}
    	
 		$scope.$on('ngDialog.closed', function (e, $dialog) {
 			ncStageList.tableInstance.draw();
		});
		
   });
