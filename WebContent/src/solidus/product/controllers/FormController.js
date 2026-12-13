angular.module('Solidus.Product')
    .controller('ProductFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	 var productForm=this;
    	 productForm.product={};
    	
    	if($scope.productId){
    		CallRestApi.getRest('products/'+$scope.productId,function(response){
    			productForm.product.id=response.data.id;
    			productForm.product.name=response.data.name;
    			productForm.product.path=response.data.path;
    			productForm.product.drawingNumber=response.data.drawingNumber;
    		},'productForm');
    	}
    	
    	productForm.submit=function(){
    		if($scope.productId){
    			CallRestApi.putRest('products',productForm.product,function(response){
    				ngDialog.close();
    			},null,'productForm');
    		}else{
    			CallRestApi.postRest('products',productForm.product,function(response){
    				ngDialog.close();
    			},'productForm');
    		}
    	}
    	
    	$scope.uploadImage=function(){
   		 var file = $scope.guideImage;
   		 var fd = new FormData();
   		 fd.append('file', file);
   		 CallRestApi.postRestFile('files',fd,function(response){
   			productForm.product.path=response.data.filePath;
       	 },'productForm');
   	 }
    	
    });
