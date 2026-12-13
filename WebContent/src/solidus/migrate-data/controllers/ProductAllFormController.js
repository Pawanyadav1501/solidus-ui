angular.module('Solidus.MigrateData').controller('MigrateAllProductFormCtrl',function ($rootScope,$scope,CallRestApi,$location,BASE_URL,ngDialog,$routeParams,$route) {
     var migrateAllProductForm=this;
     migrateAllProductForm.migrateProduct={};
     migrateAllProductForm.migrateProduct.product={};
     migrateAllProductForm.selectedProducts=[];
     migrateAllProductForm.products=[];
     
     CallRestApi.getRest('factories?start=0&length=1000',function(response){
    	 migrateAllProductForm.factories=response.data.data;
     },'migrateAllProductForm');
     
     CallRestApi.getRest('allproducts?start=0&length=1000',function(response){
    	 migrateAllProductForm.products=response.data.data;
    	 angular.forEach(migrateAllProductForm.products,function(product,index) {
    		 product.name= product.name+" ( "+product.drawingNumber+" )";
		 });
     },'migrateAllProductForm');
     
     migrateAllProductForm.submitt=function(){
        CallRestApi.postRest('migrateproducts',migrateAllProductForm.migrateProduct,function(response){
        	$route.reload();
        },'migrateAllProductForm');
     }
     
     
     migrateAllProductForm.fClick = function( data ) {           
		 if(data.id)
		 {
			 migrateAllProductForm.migrateProduct.product['id']=data.id;
		 }
   	
	}    

     migrateAllProductForm.fSelectNone = function() {
		 migrateAllProductForm.migrateProduct.appUser.id='';
		 angular.forEach( migrateAllProductForm.products,function(value,index) {
			 value.ticked= false ; 
		 });
	}

     migrateAllProductForm.fReset = function() {
    	 migrateAllProductForm.migrateProduct.product.id='';
		 questionForm.selectedProducts=[];
		 
		 angular.forEach( migrateAllProductForm.products,function(value,index) {
			 value.ticked= false ; 
		 });
	} 
    	 
});
