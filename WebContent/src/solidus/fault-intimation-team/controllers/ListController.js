angular.module('Solidus.FaultIntimationTeam')
    .controller('FaultIntimationTeamListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,$window,$route,CallRestApi) {

    	 var faultIntimationTeamList=this;
    	
    	 faultIntimationTeamList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("name").withTitle('Name'),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
        ]
    	 
    	 var order=[0, 'desc'];
    	 DatatableService.createOTable(this,'faultintimationteams',faultIntimationTeamList.dtColumns,DTOptionsBuilder,$rootScope,null,order);
    	
    	 faultIntimationTeamList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             faultIntimationTeamList.tableInstance = datatableObj;
    	 };
    	 faultIntimationTeamList.nameSearchQuery='';
    	 
    	 faultIntimationTeamList.nameSearchTable = function(){
    	        var query = faultIntimationTeamList.nameSearchQuery;
    	        faultIntimationTeamList.tableInstance.columns(1).search(query).draw();
    	 };
    	 
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop2">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="faultIntimationTeamList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="faultIntimationTeamList.deleteFaultIntimationTeam('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	 }
    	 
    	 faultIntimationTeamList.dtOptions.withOption('fnRowCallback',function (nRow) {
    	        $compile(nRow)($scope);
    	  });
    	 
    	 faultIntimationTeamList.deleteFaultIntimationTeam=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('faultintimationteams/'+id,function(response){
	    		  			faultIntimationTeamList.tableInstance.draw();
	     			});
    			 }
    		 }
    	 }
    	 
    	 faultIntimationTeamList.saveOrUpdate=function(id){
    		$scope.faultIntimationTeamId=id;
    		$rootScope.errors =[];
      		 ngDialog.open({
      			templateUrl: 'src/solidus/fault-intimation-team/tmpl/form.html?key=vvvvv',
      			controller:'FaultIntimationTeamFormCtrl',
      			controllerAs:'faultIntimationTeamForm',
      			scope: $scope,
      			width: '35%'
      			});
      	}
    	
  		$scope.$on('ngDialog.closed', function (e, $dialog) {
  			faultIntimationTeamList.tableInstance.draw();
		});
		
   });
