angular.module('Solidus.Revision')
    .controller('RevisionListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,$route,CallRestApi,$window,UtilsService, ENVIRONMENT_TYPE) {

    	 var revisionList=this;
    	
    	 revisionList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("product").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'Material Group' : 'Product Family').renderWith(productHtml),
            DTColumnBuilder.newColumn("revisionNumber").withTitle((UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'Material' : 'Product') + ' Revision Number'),
            DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml)
        ]
    	
    	 DatatableService.createOTable(this,'revisions',revisionList.dtColumns,DTOptionsBuilder,$rootScope);
    	
    	 revisionList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             revisionList.tableInstance = datatableObj;
    	 };
    	 revisionList.numberSearchQuery='';
    	 revisionList.productSearchQuery='';
    	 
    	 revisionList.numberSearchTable = function(){
    	        var query = revisionList.numberSearchQuery;
    	        revisionList.tableInstance.columns(2).search(query).draw();
    	 };
    	 
    	 revisionList.productSearchTable = function(){
 	        var query = revisionList.productSearchQuery;
 	        revisionList.tableInstance.columns(1).search(query).draw();
 	      };
    	 
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop2">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="revisionList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="revisionList.deleteRevision('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
  	     }
    	 
    	 function productHtml(data, type, full, meta){
   	        return data.name;
   	     }
    	 
    	 revisionList.dtOptions.withOption('fnRowCallback',function (nRow) {
    	        $compile(nRow)($scope);
    	  });
    	 
    	 revisionList.deleteRevision=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('revisions/'+id,function(response){
	    		  			revisionList.tableInstance.draw();
	     			});
    			 }
    		 }
    	 }
    	 
    	 revisionList.saveOrUpdate=function(id){
    		$scope.revisionId=id;
    		$rootScope.errors =[];
      		 ngDialog.open({
      			templateUrl: 'src/solidus/revision/tmpl/form.html',
      			controller:'RevisionFormCtrl',
      			controllerAs:'revisionForm',
      			scope: $scope,
      			width: '35%'
      			});
      	}
    	
  		$scope.$on('ngDialog.closed', function (e, $dialog) {
  			revisionList.tableInstance.draw();
		});
 		
   });
