angular.module('Solidus.Country')
    .controller('CountryListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,$window,$route,CallRestApi) {

    	 var countryList=this;
    	
    	 countryList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("name").withTitle('Name'),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
        ]
    	 
    	 var order=[0, 'desc'];
    	 DatatableService.createOTable(this, 'countries', countryList.dtColumns,DTOptionsBuilder,$rootScope,null,order);
    
    	 countryList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             countryList.tableInstance = datatableObj;
    	 };
    	 countryList.nameSearchQuery='';
    	 
    	 countryList.nameSearchTable = function(){
    	        var query = countryList.nameSearchQuery;
    	        countryList.tableInstance.columns(1).search(query).draw();
    	 };
    	 
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop2">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="countryList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="countryList.deleteCountry('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	 }
    	 
    	 countryList.deleteCountry=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('countries/'+id,function(response){
	    				 countryList.tableInstance.draw();
	     			});
    			 }
    		 }
    	 }
    	 
    	 countryList.dtOptions.withOption('fnRowCallback',function (nRow) {
    	        $compile(nRow)($scope);
    	  });
    	 
    	 countryList.saveOrUpdate=function(id){
    		$scope.countryId=id;
    		$rootScope.errors =[];
      		 ngDialog.open({
      			templateUrl: 'src/solidus/country/tmpl/form.html?key=vvvvv',
      			controller:'CountryFormCtrl',
      			controllerAs:'countryForm',
      			scope: $scope,
      			width: '35%'
      			});
      	}
    	 
    	 $scope.$on('ngDialog.closed', function (e, $dialog) {
    		 countryList.tableInstance.draw();
 		}); 
    	
   });
