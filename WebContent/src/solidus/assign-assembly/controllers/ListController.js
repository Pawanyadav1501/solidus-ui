angular.module('Solidus.AssignAssembly').controller('AssignAssembliesListCtrl',
    function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, CallRestApi, UtilsService, ENVIRONMENT_TYPE) {

    	 var assignAssembliesList=this;
    	
    	
    	 assignAssembliesList.dtColumns = [
    	    DTColumnBuilder.newColumn("id").withTitle('Id'),
            DTColumnBuilder.newColumn("assembly.name").withTitle('Assembly Name'),
            DTColumnBuilder.newColumn("assembly.drawingNumber").withTitle('Assembly Number'),
            DTColumnBuilder.newColumn("product").withTitle('Product Name').renderWith(productHtml),
            DTColumnBuilder.newColumn("product.drawingNumber").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Part Number' : (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) ? 'Part Code' : 'Model Number'),
            DTColumnBuilder.newColumn("stage").withTitle('Stage').renderWith(stageHtml),
            DTColumnBuilder.newColumn("assemblyInspectionRound").withTitle('Inspection Round').renderWith(assemblyInspectionRoundHtml).notSortable(),
            DTColumnBuilder.newColumn("inspectors").withTitle('Inspectors').notSortable().renderWith(inspectorHtml),
            DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml),
        ]
    	
    	 DatatableService.createOTable(this,'assignassemblies',assignAssembliesList.dtColumns,DTOptionsBuilder,$rootScope,'',"desc");
    	
    	 assignAssembliesList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             assignAssembliesList.tableInstance = datatableObj;
    	 };
    	 assignAssembliesList.assemblySearchQuery='';
    	 assignAssembliesList.productSearchQuery='';
    	 assignAssembliesList.modelNumberSearchQuery='';
    	 assignAssembliesList.productModelNumberSearchQuery='';
    	 
    	 assignAssembliesList.assemblySearchTable = function(){
    	        var query = assignAssembliesList.assemblySearchQuery;
    	        assignAssembliesList.tableInstance.columns(1).search(query).draw();
    	 };
    	 assignAssembliesList.modelNumberSearchTable = function(){
  	        var query = assignAssembliesList.modelNumberSearchQuery;
  	        assignAssembliesList.tableInstance.columns(2).search(query).draw();
     	 };
     	 assignAssembliesList.productModelNumberSearchTable = function(){
   	        var query = assignAssembliesList.productModelNumberSearchQuery;
   	        assignAssembliesList.tableInstance.columns(4).search(query).draw();
      	 };
    	 assignAssembliesList.productSearchTable = function(){
 	        var query = assignAssembliesList.productSearchQuery;
 	        assignAssembliesList.tableInstance.columns(3).search(query).draw();
    	 };
    	 
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="assignAssembliesList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="assignAssembliesList.deleteAssignAssembly('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	 }
    	
    	 function productHtml(data, type, full, meta){
         		if(data){
         			return data.name;
         		}
         		return '';
         }
    	 
    	 function stageHtml(data, type, full, meta){
    		 if(data){
      			return data.stageName;
      		}
      		return '';
    	 }
    	 
    	 function assemblyInspectionRoundHtml(data, type, full, meta){
    		 if(data){
      			return data.inspectionRound.name;
      		}
      		return '';
    	 }
    	 
    	 function inspectorHtml(data, type, full, meta){
    		 var inspector='';
    		 if(data.length>0){
    			 angular.forEach(data,function(value,index) {
    				 if(data.length-1 === index){
    					 inspector = inspector +" "+ value.firstName+" "+value.lastName;
    				 }else{
    					 inspector = inspector +" "+ value.firstName+" "+value.lastName+" , ";
    				 }
    				 
    			 });
      		}
      		return inspector;
    	 }
    	 
    	 assignAssembliesList.dtOptions.withOption('fnRowCallback',function (nRow) {
 	        $compile(nRow)($scope);
    	 });
    	 
    	 assignAssembliesList.deleteAssignAssembly=function(id){
       		 if(id){
       			 if ($window.confirm("Are you sure you want to delete ?")) {
           			 CallRestApi.deleteRest('assignassemblies/'+id,function(response){
           				 	assignAssembliesList.tableInstance.draw();
            			});
       			 }
       		 }
       	 }
    	 
    	 
    	 assignAssembliesList.saveOrUpdate=function(id){
     		$scope.assignAssemblyId=id;
     		$rootScope.errors =[];
       		 ngDialog.open({
       			templateUrl: 'src/solidus/assign-assembly/tmpl/form.html',
       			controller:'AssignAssemblyFormCtrl',
       			controllerAs:'assignAssemblyForm',
       			scope: $scope,
	   			width: '31%'
       			});
       	}
    	
 		$scope.$on('ngDialog.closed', function (e, $dialog) {
 			assignAssembliesList.tableInstance.draw();
		});
		
   });
