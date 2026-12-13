angular.module('Solidus.NonConformanceTeam')
    .controller('NonConformanceTeamListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,$window,$route,CallRestApi) {

    	 var nonConformanceTeamList=this;
    	
    	 nonConformanceTeamList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("name").withTitle('Name'),
            DTColumnBuilder.newColumn("department").withTitle('Department').renderWith(nameHtml),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
        ]
    	 
    	 var order=[0, 'desc'];
    	 DatatableService.createOTable(this,'nonconformanceteams',nonConformanceTeamList.dtColumns,DTOptionsBuilder,$rootScope,null,order);
    	
    	 nonConformanceTeamList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             nonConformanceTeamList.tableInstance = datatableObj;
    	 };
    	 nonConformanceTeamList.nameSearchQuery='';
    	 nonConformanceTeamList.departmentSearchQuery='';
    	 
    	 nonConformanceTeamList.nameSearchTable = function(){
    	        var query = nonConformanceTeamList.nameSearchQuery;
    	        nonConformanceTeamList.tableInstance.columns(1).search(query).draw();
    	 };
    	 
    	 nonConformanceTeamList.departmentSearchTable = function(){
 	        var query = nonConformanceTeamList.departmentSearchQuery;
 	        nonConformanceTeamList.tableInstance.columns(2).search(query).draw();
    	 };
    	 
    	 function nameHtml(data, type, full, meta) {
 			if (data)
 				return data.name;
 			return '';
 		 }
    	 
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop2">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="nonConformanceTeamList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="nonConformanceTeamList.deleteNonConformanceTeam('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	 }
    	 
    	 nonConformanceTeamList.dtOptions.withOption('fnRowCallback',function (nRow) {
    	        $compile(nRow)($scope);
    	  });
    	 
    	 nonConformanceTeamList.deleteNonConformanceTeam=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('nonconformanceteams/'+id,function(response){
	    		  			nonConformanceTeamList.tableInstance.draw();
	     			});
    			 }
    		 }
    	 }
    	 
    	 nonConformanceTeamList.saveOrUpdate=function(id){
    		$scope.nonConformanceTeamId=id;
    		$rootScope.errors =[];
      		 ngDialog.open({
      			templateUrl: 'src/solidus/non-conformance-team/tmpl/form.html?key=vvvvv',
      			controller:'NonConformanceTeamFormCtrl',
      			controllerAs:'nonConformanceTeamForm',
      			scope: $scope,
      			width: '35%'
      			});
      	}
    	
  		$scope.$on('ngDialog.closed', function (e, $dialog) {
  			nonConformanceTeamList.tableInstance.draw();
		});
		
   });
