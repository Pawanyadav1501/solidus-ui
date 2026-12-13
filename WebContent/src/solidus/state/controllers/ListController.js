angular.module('Solidus.State')
    .controller('StateListCtrl',
    	function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,$window,$route,CallRestApi) {

	   	 var stateList=this;
	   	
	   	 stateList.dtColumns = [
	           DTColumnBuilder.newColumn("id").withTitle('ID'),
	           DTColumnBuilder.newColumn("name").withTitle('Name'),
	           DTColumnBuilder.newColumn("country").withTitle('Country').renderWith(objectNameHtml),
	           DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
	       ]
	   	 
	   	 var order=[0, 'desc'];
	   	 DatatableService.createOTable(this, 'states', stateList.dtColumns,DTOptionsBuilder,$rootScope,null,order);
	   
	   	 stateList.dtInstanceCallback = function(dtInstance){
	            var datatableObj = dtInstance.DataTable;
	            stateList.tableInstance = datatableObj;
	   	 };
	   	 stateList.nameSearchQuery='';
	   	 stateList.countrySearchQuery='';
	   	 
	   	 stateList.nameSearchTable = function(){
	   	        var query = stateList.nameSearchQuery;
	   	        stateList.tableInstance.columns(1).search(query).draw();
	   	 };
	   	 
	   	 stateList.countrySearchTable = function(){
	   	        var query = stateList.countrySearchQuery;
	   	        stateList.tableInstance.columns(2).search(query).draw();
	   	 };
	   	 
	   	 function actionHtml(data, type, full, meta){
	   		 var html='<div class="dropdown drop2">';
		 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
		 			html+='</button>';
		 			html+='<ul class="dropdown-menu">';
		 			html+='<li><a href="javascript:void(0)" ng-click="stateList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
		 			html+='<li><a href="javascript:void(0)" ng-click="stateList.deleteState('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
		 			html+='</ul>';
		 			html+='</div>';
		 		return html;
	   	 }
	   	 
	   	 stateList.deleteState=function(id){
	   		 if(id){
	   			 if ($window.confirm("Are you sure you want to delete ?")) {
		    			 CallRestApi.deleteRest('states/'+id,function(response){
		    				 stateList.tableInstance.draw();
		     			});
	   			 }
	   		 }
	   	 }
	   	 
	   	 stateList.dtOptions.withOption('fnRowCallback',function (nRow) {
	   	        $compile(nRow)($scope);
	   	  });
	   	 
	   	function objectNameHtml(data, type, full, meta){
	   		if (data)
   			 return data.name;
	   		return '';
	   	}

	   	 stateList.saveOrUpdate=function(id){
	   		$scope.stateId=id;
	   		$rootScope.errors =[];
	     		 ngDialog.open({
	     			templateUrl: 'src/solidus/state/tmpl/form.html?key=vvvvv',
	     			controller:'StateFormCtrl',
	     			controllerAs:'stateForm',
	     			scope: $scope,
	     			width: '35%'
	     			});
	     	}
	   	 
	   	 $scope.$on('ngDialog.closed', function (e, $dialog) {
	   		 stateList.tableInstance.draw();
			}); 
	   	
	  });
