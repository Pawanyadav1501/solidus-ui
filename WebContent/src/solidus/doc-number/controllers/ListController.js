angular.module('Solidus.DocNumbers')
    .controller('DocNumbersListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,$filter,CallRestApi,$window,$route) {

    	 var docNumbersList=this;
    	
    	 docNumbersList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("number").withTitle('Documnet Number'),
            DTColumnBuilder.newColumn("revision").withTitle('Revision'),
            DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml)
        ]
    	
    	 DatatableService.createOTable(this,'docnumbers',docNumbersList.dtColumns,DTOptionsBuilder,$rootScope);
    	
    	 docNumbersList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             docNumbersList.tableInstance = datatableObj;
    	 };
    	 docNumbersList.nameSearchQuery='';
    	 
    	 docNumbersList.numberSearchTable = function(){
    	        var query = docNumbersList.numberSearchQuery;
    	        docNumbersList.tableInstance.columns(1).search(query).draw();
    	 };
    	
    	 function actionHtml(data, type, full, meta){
    		 var html='<a href="javascript:void(0)" ng-click="docNumbersList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span></a>';
    		 html+='<a href="javascript:void(0)" ng-click="docNumbersList.deleteDocNumber('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span></a>';
    		 return html;
    	  }
     	 
    	 docNumbersList.dtOptions.withOption('fnRowCallback',function (nRow) {
  	        $compile(nRow)($scope);
     	 });
    	 
    	 docNumbersList.deleteDocNumber=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('docnumbers/'+id,function(response){
	    		 			docNumbersList.tableInstance.draw();
	     			});
    			 }
    		 }
    	 }
     	 
    	 docNumbersList.saveOrUpdate=function(id){
      		$scope.docNumberId=id;
      		$rootScope.errors =[];
        		 ngDialog.open({
        			templateUrl: 'src/solidus/doc-number/tmpl/form.html',
        			controller:'DocNumberFormCtrl',
        			controllerAs:'docNumberForm',
        			scope: $scope
        			});
        	}
    	
 		$scope.$on('ngDialog.closed', function (e, $dialog) {
 			docNumbersList.tableInstance.draw();
		});
 		
   });
