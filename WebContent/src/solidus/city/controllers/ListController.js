angular.module('Solidus.City')
    .controller('CityListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,$window,$route,CallRestApi) {

    	 var cityList=this;
    	
    	 cityList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("name").withTitle('Name'),
            DTColumnBuilder.newColumn("state").withTitle('State').renderWith(objectNameHtml),
            DTColumnBuilder.newColumn("state.country").withTitle('Country').renderWith(objectNameHtml),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
        ]
    	 
    	 var order=[0, 'desc'];
    	 DatatableService.createOTable(this,'cities',cityList.dtColumns,DTOptionsBuilder,$rootScope,null,order);
    	
    	 cityList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             cityList.tableInstance = datatableObj;
    	 };
    	 cityList.nameSearchQuery='';
    	 cityList.stateSearchQuery='';
    	 cityList.countrySearchQuery='';
    	 
    	 cityList.nameSearchTable = function(){
    	        var query = cityList.nameSearchQuery;
    	        cityList.tableInstance.columns(1).search(query).draw();
    	 };
    	 
    	 cityList.stateSearchTable = function(){
 	        var query = cityList.stateSearchQuery;
 	        cityList.tableInstance.columns(2).search(query).draw();
    	 };
    	 
    	 cityList.countrySearchTable = function(){
  	        var query = cityList.countrySearchQuery;
  	        cityList.tableInstance.columns(3).search(query).draw();
     	 };

    	 function objectNameHtml(data, type, full, meta){
    		 if (data)
    			 return data.name;
    		 return '';
    	 }

    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop2">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="cityList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="cityList.deleteCity('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	 }
    	 
    	 cityList.dtOptions.withOption('fnRowCallback',function (nRow) {
    	        $compile(nRow)($scope);
    	  });
    	 
    	 cityList.deleteCity=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('cities/'+id,function(response){
	     				$route.reload();
	     			});
    			 }
    		 }
    	 }
    	 
    	 cityList.saveOrUpdate=function(id){
    		$scope.cityId=id;
    		$rootScope.errors =[];
      		 ngDialog.open({
      			templateUrl: 'src/solidus/city/tmpl/form.html?key=vvvvv',
      			controller:'CityFormCtrl',
      			controllerAs:'cityForm',
      			scope: $scope,
      			width: '35%'
      			});
      	}
    	
   });
