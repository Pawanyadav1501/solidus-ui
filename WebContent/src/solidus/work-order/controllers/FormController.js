angular.module('Solidus.WorkOrders')
    .controller('WorkOrderFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,$filter) {
    	
    	var workOrderForm=this;
    	workOrderForm.isReadOnlyQuantity=false;
    	workOrderForm.workOrder={};
    	
    	if($scope.workOrderId){
    		CallRestApi.getRest('workorders/'+$scope.workOrderId,function(response){
    			workOrderForm.workOrder.id=response.data.id;
    			workOrderForm.workOrder.name=response.data.name;
    			workOrderForm.workOrder.quantity=response.data.quantity;
    			workOrderForm.isReadOnlyQuantity=true;
    		},'workOrderForm');
    	}
    	
    	workOrderForm.submit=function(){
    		if($scope.shiftsId){
    			CallRestApi.putRest('workorders',workOrderForm.workOrder,function(response){
    				ngDialog.close();
    			},null,'workOrderForm');
    		}else{
    			CallRestApi.postRest('workorders',workOrderForm.workOrder,function(response){
    				ngDialog.close();
    			},'workOrderForm');
    		}
    	}
    	
    });
