angular.module('Solidus.Common')
    .service('DatatableConfig',function(BASE_URL,$q,$location,UtilsService,CallRestApi) {
            var service = this;
            service.createDefaultOTable= function (vm,urlSuffix, aoColumns,DTOptionsBuilder,$rootScope,length,$http,order) {
            	
            	CallRestApi.checkExpirationTimeStatus();
            	
            	if(!order)
            		order = [0, 'asc'];
            	else if(!order.length)
            		order = [order, 'asc'];
            	else if(order.length > 2)
            		order = [0, order];
            	
            	if(!length){length=10;}
            	$rootScope.errors =[];
            	$rootScope.errorContainer={'name':null};
            	var ajaxUrl = BASE_URL+urlSuffix;
            		vm.dtOptions = DTOptionsBuilder.newOptions()
            	     .withOption('ajax', {
            	      url: ajaxUrl,
            	      async : true,
            	      type: 'GET',
            	      headers:UtilsService.getRequestHeaders(),
            	      error: function (xhr, error, thrown){
            	    	  $rootScope.errors =[];
            	    	  if(xhr.status==400){
            	    		  var message=jQuery.parseJSON(xhr.responseText);
            	    		 angular.forEach(message,function(value,index) {
                          			$rootScope.errors[index]=value.message
                             });
          	              }else if(xhr.status==401){
          	            	$location.path("/");
          	              }else if(xhr.status==403){
        	            	var message = jQuery.parseJSON(xhr.responseText);
        	            	if(message) {
        		            	angular.forEach(message, function(value, index) {
        	                		$rootScope.errors[index] = value.message;
        	                	});
        	            	} else
        	            		$rootScope.errors.push('You are not authorized for this view.');
          	              }else if(xhr.status==404){
          	            	var message=jQuery.parseJSON(xhr.responseText);
          	            	 angular.forEach(message,function(value,index) {
          	            		  	$rootScope.errors[index]=value.message
          	            	 });
          	              }else if(xhr.status==500){
          	            	$rootScope.errors.push('Internal server error, Please try again.');
          	              /*}else if(xhr.status==504){
        	            	$rootScope.errors.push('Request timeout, Please try again.');*/
          	              }
                  	    $rootScope.errorContainer={'name':'default'};
            	      }
            	     }).withBootstrap()
            	      .withBootstrapOptions({pagination: {
            	                						classes: {ul: 'pagination pagination-sm'}
            	            }
            	      })
            	  .withDataProp('data')
            	  .withDisplayLength(length)
            	     .withOption('processing', true)
            	     .withOption('serverSide', true)
            	     .withOption('order', order)
            	     .withDOM('T<"clear">lrtip')
            	     .withPaginationType('full_numbers');
            		vm.dtColumns=aoColumns;
            }
        }
    );