angular.module('Solidus.Common').service('CallRestApi',
	function ($http,$localStorage,BASE_URL,UtilsService,$rootScope) {
            var service = this;
            
            service.postRest=function(url,data,callBackFunctionSuccess,errorContainer,callBackFunctionFailer)
            {
            	service.checkExpirationTimeStatus(errorContainer);
    			$rootScope.errors = [];
            	
                   $http.post(BASE_URL+url,data,UtilsService.getRequestConfig(errorContainer)).then(function(response) {
                	   callBackFunctionSuccess(response);
                   },function(response){
                	   if(callBackFunctionFailer != null){
                		   callBackFunctionFailer(response);
                	   }
                   });
            }
            
            service.putRest=function(url,data,callBackFunctionSuccess,callBackFunctionFailer,errorContainer)
            {
            	service.checkExpirationTimeStatus(errorContainer);
    			$rootScope.errors = [];
            	
            	$http.put(BASE_URL+url,data,UtilsService.getRequestConfig(errorContainer)).then(function(response) {
             	   callBackFunctionSuccess(response);
                },function(response){
             	   if(callBackFunctionFailer != null){
            		   callBackFunctionFailer(response);
            	   }
               });
            }
            
            service.deleteRest=function(url,callBackFunctionSuccess,errorContainer)
            {
            	service.checkExpirationTimeStatus(errorContainer);
    			$rootScope.errors = [];
            	
                   $http.delete(BASE_URL+url,UtilsService.getRequestConfig(errorContainer)).then(function(response) {
                	   callBackFunctionSuccess(response);
                   });
            }
            
            service.loginPostRest=function(url,data,callBackFunctionSuccess,callBackFunctionFailer)
            {
                  $http.post(BASE_URL+url,data).then(function(response) {
                	callBackFunctionSuccess(response);
                  },function(response){
				     callBackFunctionFailer(response);
                  });
            }
            service.getRest=function(url,callBackFunctionSuccess,errorContainer)
            { 
            	service.checkExpirationTimeStatus(errorContainer);
    			$rootScope.errors = [];
            	
                $http.get(BASE_URL+url,UtilsService.getRequestConfig(errorContainer)).then(function(response){
                	callBackFunctionSuccess(response);
                });
            }
            
            service.postRestFile=function(url,data,callBackFunctionSuccess,errorContainer)
            {
            	service.checkExpirationTimeStatus(errorContainer);
            	
            	 $http.post(BASE_URL+url,data,UtilsService.getMultipartRequestConfig(errorContainer)).then(function(response) {
              	   callBackFunctionSuccess(response);
                 });
            }
            service.changePasswordPutRest=function(url,data,callBackFunctionSuccess,callBackFunctionFailer,errorContainer)
            {
            	$http.put(BASE_URL+url,data,UtilsService.getChangePasswordRequestConfig(errorContainer)).then(function(response) {
             	   callBackFunctionSuccess(response);
                });
            }
            
            service.getRestSync=function(url,callBackFunctionSuccess,errorContainer)
            { 
            	/*console.log("in service call--!!!");*/
            	
            	/*var xhr = new XMLHttpRequest();
            	xhr.open('GET', BASE_URL+url, false);
            	xhr.send();
            	*/
            	
            	$.ajax({
        			type : 'GET',		
        			url : BASE_URL+url,
        			contentType : 'application/json; charset=utf-8',
        			headers : UtilsService.getRequestHeaders(),
        			dataType : 'json',
        			async : false,
        			complete : function(result, textStatus) {
        				callBackFunctionSuccess(jQuery.parseJSON(result.responseText));
        			}
        		});
            	
                /*var deferredAbort = $q.defer();
                var request = $http({
                    method: "get",
                    url: BASE_URL+url,
                    async : false,
                    headers:UtilsService.getRequestHeaders(),
                    timeout: deferredAbort.promise
                });
                
                var promise = request.then(
                        function( response ) {
                        	callBackFunctionSuccess(response);
                        },
                        function( response ) {
                            return( $q.reject( "Something went wrong" ) );
                        }
                    );
                
                promise.abort = function() {
                    deferredAbort.resolve();
                };*/
            }
            
            function isEmpty(value){
            	  return (value == null || value.length === 0);
              }
              
            service.getRestSyncData = function(url, callbackFunctionSuccess, callbackFunctionFailure,asynch) {
              	if (isEmpty(asynch)) {
              		asynch = true;
              	}

              	$.ajax({
              		type : 'GET',		
              		url : BASE_URL+url,
              		contentType : 'application/json; charset=utf-8',
              		headers : getCustomHeaders(),
              		dataType : 'json',
              		async : asynch,
              		complete : function(result, textStatus) {
              			if (result.status === 200) {
              				if (callbackFunctionSuccess != null) {
              					result=jQuery.parseJSON(result.responseText)
              					callbackFunctionSuccess(result);
              				}
              			} 
              		}
              	});
              }
              
              function getCustomHeaders(){
              	if(!$localStorage.logedInUser.id){
              		return null;
              	}
              	var headers = { 'X-QDISC-USERID': $localStorage.logedInUser.id, 'X-QDISC-AUTHTOKEN': $localStorage.logedInUser.authToken }
              	console.log(localStorage.getItem('proxied-user'));
              	return headers;
              }
            
      	  service.checkExpirationTimeStatus=function(errorContainer)
          { 
      		if(!$localStorage.logedInUser){
  		 		return;  // there is no token to expire
  		 	}
      		 
          	var existingToken = $localStorage.logedInUser.authToken;
  		 	if(!existingToken){
  		 		return;  // there is no token to expire
  		 	}
  		 	var lastTokenGenrationTime = $localStorage.lastTokenGenrationTime;
  			var timeDifference=Math.round( new Date().getTime()-lastTokenGenrationTime);
  			timeDifference=timeDifference/1000;
  			timeDifference=Math.round(timeDifference/60); 
  			if(timeDifference >=5){
  				var url = "refreshedtoken?iDisplayStart=0&iDisplayLength=100";
  				var asynch=true;
  				$http.get(BASE_URL+url,UtilsService.getRequestConfig(errorContainer)).then(function(response){
  					$localStorage.logedInUser.authToken=response.data.token;
  					$localStorage.logedInUser.expirationTime=response.data.expirationTime;
                  	$localStorage.lastTokenGenrationTime=new Date().getTime();
                  	$rootScope.$broadcast('onCurrentUser',$localStorage.logedInUser);
                  });
  			}
          }

        });
