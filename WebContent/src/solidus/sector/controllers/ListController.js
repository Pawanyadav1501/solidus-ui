angular.module('Solidus.Sector')
    .controller('SectorListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,$window,$route,CallRestApi) {

    	 var sectorList=this;
    	
    	 sectorList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("name").withTitle('Name'),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
        ]
    	 
    	 var order=[0, 'desc'];
    	 DatatableService.createOTable(this,'sectors',sectorList.dtColumns,DTOptionsBuilder,$rootScope,null,order);
    	
    	 sectorList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             sectorList.tableInstance = datatableObj;
    	 };
    	 sectorList.nameSearchQuery='';
    	 
    	 sectorList.nameSearchTable = function(){
    	        var query = sectorList.nameSearchQuery;
    	        sectorList.tableInstance.columns(1).search(query).draw();
    	 };
    	 
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop2">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="sectorList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="sectorList.deleteSector('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	 }
    	 
    	 sectorList.dtOptions.withOption('fnRowCallback',function (nRow) {
    	        $compile(nRow)($scope);
    	  });
    	 
    	 sectorList.deleteSector=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('sectors/'+id,function(response){
	    		 			sectorList.tableInstance.draw();
	     			});
    			 }
    		 }
    	 }
    	 
    	 sectorList.saveOrUpdate=function(id){
    		$scope.sectorId=id;
    		$rootScope.errors =[];
      		 ngDialog.open({
      			templateUrl: 'src/solidus/sector/tmpl/form.html?key=vvvvv',
      			controller:'SectorFormCtrl',
      			controllerAs:'sectorForm',
      			scope: $scope,
      			width: '35%'
      			});
      	}
    	
 		$scope.$on('ngDialog.closed', function (e, $dialog) {
 			sectorList.tableInstance.draw();
		});
		
   });
