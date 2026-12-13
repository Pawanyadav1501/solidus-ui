angular.module('Solidus.Product').controller('ProductListCtrl',
    function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, CallRestApi, UtilsService, ENVIRONMENT_TYPE, BASE_URL) {

    	 var productList=this;
    	
    	 productList.dtColumns = [
    	    DTColumnBuilder.newColumn("createdOn").withTitle('Created On'),
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("name").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'Material Group' : 'Product Family'),
            DTColumnBuilder.newColumn("drawingNumber").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Part Number' : (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) ? 'Part Code' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'Material Number' : 'Model Number').renderWith(drawingNumberHtml),
            DTColumnBuilder.newColumn("path").withTitle('Image').notSortable().renderWith(imageHtml),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
        ]
    	 
    	 productList.dtColumns[0].visible=false;
    	 var order='desc';
    	 DatatableService.createOTable(this,'products',productList.dtColumns,DTOptionsBuilder,$rootScope,null,order);
    	
    	 productList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             productList.tableInstance = datatableObj;
    	 };
    	 productList.nameSearchQuery='';
    	 productList.modelNumberSearchQuery='';
    	 
    	 productList.nameSearchTable = function(){
    	        var query = productList.nameSearchQuery;
    	        productList.tableInstance.columns(2).search(query).draw();
    	 };
    	 productList.modelNumberSearchTable = function(){
 	        var query = productList.modelNumberSearchQuery;
 	        productList.tableInstance.columns(3).search(query).draw();
    	 };
    	 
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop2">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="productList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="productList.deleteProduct('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	 }
    	 
    	 function drawingNumberHtml(data, type, full, meta){
    		 if(data){
    			 return data;
    		 }
  	        return '';
  	     }
    	 
    	 function imageHtml(data, type, full, meta) {
 			if(data)
 				return '<img style=""  src=' + BASE_URL + 'files?start=0&length=100&fileKey=' + data + ' class="product-image" />';
 			return '';
 		 }

    	 productList.dtOptions.withOption('fnRowCallback',function (nRow) {
    	        $compile(nRow)($scope);
    	  });
    	 
    	 productList.deleteProduct=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('products/'+id,function(response){
	    		 			productList.tableInstance.draw();
	     			});
    			 }
    		 }
    	 }
    	 
    	 productList.saveOrUpdate=function(id){
    		$scope.productId=id;
    		$rootScope.errors =[];
      		 ngDialog.open({
      			templateUrl: 'src/solidus/product/tmpl/form.html?key=vvvvv',
      			controller:'ProductFormCtrl',
      			controllerAs:'productForm',
      			scope: $scope,
      			width: '35%'
      			});
      	}
    	
 		$scope.$on('ngDialog.closed', function (e, $dialog) {
 			productList.tableInstance.draw();
		});
 		
   });
