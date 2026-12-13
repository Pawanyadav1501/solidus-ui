angular.module('Solidus.MigrateData').controller('MigrateProductFormCtrl',function ($rootScope,$scope,CallRestApi,$location,BASE_URL,ngDialog,$routeParams,$route) {
     var migrateProductForm=this;
     migrateProductForm.migrateProduct={};
     migrateProductForm.migrateProduct.product={};
     migrateProductForm.selectedProducts=[];
     migrateProductForm.products=[];
     
     CallRestApi.getRest('factories?start=0&length=1000',function(response){
    	 migrateProductForm.factories=response.data.data;
     },'migrateProductForm');
     
     CallRestApi.getRest('dataproducts?start=0&length=1000',function(response){
    	 migrateProductForm.products=response.data.data;
    	 angular.forEach(migrateProductForm.products,function(product,index) {
    		 product.name= product.name+" ( "+product.drawingNumber+" )";
		 });
     },'migrateProductForm');
     
     migrateProductForm.submitt=function(){
        CallRestApi.postRest('migrateproducts',migrateProductForm.migrateProduct,function(response){
        	$route.reload();
        },'migrateProductForm');
     }
     
     
     migrateProductForm.fClick = function( data ) {           
		 if(data.id)
		 {
			 migrateProductForm.migrateProduct.product['id']=data.id;
		 }
   	
	}    

     migrateProductForm.fSelectNone = function() {
		 migrateProductForm.migrateProduct.appUser.id='';
		 angular.forEach( migrateProductForm.products,function(value,index) {
			 value.ticked= false ; 
		 });
	}

     migrateProductForm.fReset = function() {
    	 migrateProductForm.migrateProduct.product.id='';
		 questionForm.selectedProducts=[];
		 
		 angular.forEach( migrateProductForm.products,function(value,index) {
			 value.ticked= false ; 
		 });
	} 
    	 
});
