angular.module('Solidus.Authentication').controller('AuthenticationCtrl',
    function ($scope, $rootScope, $http,$q, $location, CallRestApi, $localStorage, UtilsService,
    		USER_ROLE, ngDialog, ENVIRONMENT_TYPE, LoginService) {
	
        var authentication =this;
        authentication.user={};
        authentication.forgotPassword={};
        
        authentication.showLogin=true;
        authentication.showforgetpassword = false;
        authentication.showforgetpasswordSucess=false;
        authentication.showforgetpasswordsendbtn=true;
        $localStorage.logedInTempData=null;
        authentication.error='';
        
      //  function getAccessToken(code,code_challenge) {
            //console.log(code_challenge);
        authentication.backButton=function(){
        	$location.path("/");
        }
        function getCode() {
            var code = '';
            var parts = window.location.href.replace(/[?&]+([^=&]+)=([^&]*)/gi, function(m,key,value) {
            	if( key === 'code'){
                	code = value;;
                }
            	
            });
            return code;
        }
        
        function getError() {
            var code = '';
            var parts = window.location.href.replace(/[?&]+([^=&]+)=([^&]*)/gi, function(m,key,value) {
            	if( key === 'error'){
                	code = value;;
                }
            	
            });
            return code;
        }
        function getErrorDescription() {
            var errorDescription = '';
            var parts = window.location.href.replace(/[?&]+([^=&]+)=([^&]*)/gi, function(m,key,value) {
            	if( key === 'error_description'){
            		errorDescription = value;;
                }
            	
            });
            return decodeURI(errorDescription);
        }
        if(getError() != ''){
        	authentication.error=getError() + '; ' + getErrorDescription();
        	$('div#logocontainer').hide();
        	$('div#invalid').show();
        }else{
        	$('div#invalid').hide();
        	$('div#logocontainer').show();
        	var q = $q.defer();
            console.log("Code --- "+getCode());
            
            
             //window.alert("getAccessToken method code: " + code);
             var tokenUrl = "https://ping-sso.schneider-electric.com" + "/as/token.oauth2"
             var postParameters = {};
             postParameters["client_id"] = "qdisc_prod";
             postParameters["client_secret"] = "waijzNqEKwEYws635JmMmgQZ6ZLNoB2qNBmc1KYERfaScHiaFd9Og6TTbYbvUhGR";
             postParameters["grant_type"] = "authorization_code";
             postParameters["scope"] = "openid profile";
             postParameters["code_verifier"] = $localStorage.code_challenge;
             postParameters["code"] = getCode();
             postParameters["redirect_uri"] = "https://qdisc.gladminds.co/authentication";
             authentication.postParameters = postParameters;

             $http({
               method: 'POST',
               url: tokenUrl,
               headers: {'Content-Type': 'application/x-www-form-urlencoded'},
               transformRequest: function (postParameters) {
                 var str = [];
                 for (var p in postParameters)
                   str.push(encodeURIComponent(p) + "=" + encodeURIComponent(postParameters[p]));
                 return str.join("&");
               },
               data:authentication.postParameters
             }).success(function (data, status, headers, config) {
               //window.alert("Success: " + JSON.stringify(data) + JSON.stringify(status));
               accessToken=data.access_token;
               var idToken=data.id_token;
               idToken=idToken.split(".");
               idToken=idToken[1];
               idToken=atob(idToken);
               console.log(data);
               var sesa = JSON.parse(idToken).sub
               var user={'userName':sesa, ssoToken: accessToken};
               $localStorage.sso={'sesa':sesa,'token':data.refresh_token};

               var code = btoa(sesa);
               var token = '';
               if (data.access_token && data.access_token != '')
            	   token = data.access_token;
               else if (data.refresh_token && data.refresh_token != '')
            	   token = data.refresh_token;
               else
            	   token = code;

               $location.url('authredirect?sesaid=' + sesa + '&ssotoken=' + token + '&code=' + code);
               //loginUser(user);

               console.log(sesa);
               //refreshToken(data.refresh_token);
              // q.resolve(data);
             })
               .error(function (data, status, header, config) {
               	console.log(header)
               	console.log(config)
               	console.log("Error: " + JSON.stringify(data) + JSON.stringify(status));
                 // q.error(data);
               	authentication.error=data.error_description;
            	$('div#logocontainer').hide();
            	$('div#invalid').show();
               });
        }
        
             
              //  return q.promise;

          //  }
              
              function refreshToken(refresh_token){
            	    var q = $q.defer();
            	    console.log(refresh_token);
            	      //window.alert("getAccessToken method code: " + code);
            	      var tokenUrl = "https://ping-sso.schneider-electric.com" + "/as/token.oauth2"
            	      var postParameters = {};
            	      postParameters["client_id"] = "qdisc_prod";
            	      postParameters["grant_type"] = "refresh_token";
            	      postParameters["refresh_token"] = refresh_token;
            	      postParameters["client_secret"] = "waijzNqEKwEYws635JmMmgQZ6ZLNoB2qNBmc1KYERfaScHiaFd9Og6TTbYbvUhGR";
            	      $rootScope.postParameters = postParameters;

            	      $http({
            	        method: 'POST',
            	        url: tokenUrl,
            	        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            	        transformRequest: function (postParameters) {
            	          var str = [];
            	          for (var p in postParameters)
            	            str.push(encodeURIComponent(p) + "=" + encodeURIComponent(postParameters[p]));
            	          return str.join("&");
            	        },
            	        data:$rootScope.postParameters
            	      }).success(function (data, status, headers, config) {
            	        //window.alert("Success: " + JSON.stringify(data) + JSON.stringify(status));
            	        console.log(data);
            	        q.resolve(data);
            	      })
            	        .error(function (data, status, header, config) {
//            	          window.alert("Error: " + JSON.stringify(data) + JSON.stringify(status));
            	          console.log(data)
            	          q.error(data);
            	        });
            	        return q.promise;
            	    }

              //unused..
       function loginUser(user) {
        	CallRestApi.loginPostRest('sesaidlogin', user, function(response) {
        		/*if(response.data.firstLogin){
        			$localStorage.lastTokenGenrationTime=new Date().getTime();
        			$localStorage.logedInTempData=response.data;
        			$location.path("/firstlogin");
              	 
                }else{*/ 
                	$localStorage.logedInUser = response.data;
                	$localStorage.lastTokenGenrationTime = new Date().getTime();
                	$localStorage.supervisorLevels = getLevels();
                	$localStorage.mobileApp = LoginService.getMobileApp();
            		$rootScope.$broadcast('onCurrentUser', $localStorage.logedInUser);
            		
            		var role = UtilsService.getCurrentUserRole();
            		if(role === USER_ROLE.superadmin)
            			$location.path('/dashbord');
            		else if(role === USER_ROLE.organizationadmin)
            			$location.path('/orgadmindashbord');
            		else {
            			if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.itbu) {
                			ngDialog.open({
                     			templateUrl: 'src/solidus/login/tmpl/factory-form.html',
                     			controller: 'SelectFactoryCtrl',
                     			controllerAs: 'selectFactoryForm',
                     			scope: $scope,
                     			closeByDocument: false,
                     			appendClassName: 'model-dark-background'
                 			});
            			} else
                			$location.path('/dashbord');
            		}
                	
              /*  }*/
        		
        	},function(response){
        		// alert(response);
        		authentication.error='';
            	$('div#logocontainer').hide();
            	$('div#invalid').show();
                  angular.forEach(response.data,function(value,index) {
                	  authentication.error = authentication.error + value.message;
                	 });
                  
        	});
        }
       
       getLevels = function () {
       	var levels = [];
       	var isSupervisor = false;
			angular.forEach($localStorage.logedInUser.roles, function(role, index) {
				if(role.name === USER_ROLE.supervisor)
					isSupervisor = true;
			});
			if(isSupervisor) {
				CallRestApi.getRest('spotbuyteams?getMyTeamsByType&type=SPOT_BUY_REQUEST_TEAM&start=0&length=100', function (response) {
					angular.forEach(response.data, function(value, index) {
						levels.push(value.level);
					});
				}, null);
			}
       	return levels;
       }
       
    });
