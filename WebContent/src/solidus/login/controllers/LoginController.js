angular.module('Solidus.Login').controller('LoginCtrl',
    function ($scope, $rootScope, $http,$q, $location, CallRestApi, $localStorage, UtilsService,
    		USER_ROLE, ngDialog, ENVIRONMENT_TYPE, $window, LoginService) {

        var login =this;
        login.user={};
        login.forgotPassword={};
        login.otpUser = {};
        
        login.showLogin=true;
        login.showforgetpassword = false;
        login.showforgetpasswordSucess=false;
        login.showforgetpasswordsendbtn=true;
        $localStorage.logedInTempData=null;
        login.showSSO = false;
        login.bgClass = '';
        login.showUserPassLogin = true;

        var host = location.host;
        var allowedSSOHosts = ['qdisc.gladminds.co', 'qdisc-philippines.gladminds.co', 'qdisc-vadodara.gladminds.co'];
        if(allowedSSOHosts.includes(host))
            login.showSSO = true;
        login.showUserPassLogin = !host.includes('qdisc.gladminds.co');
        login.bgClass = host.includes('vertiv') ? 'bg_img_vtv' : 'bg_img_cmn';
        
      //  function getAccessToken(code,code_challenge) {
            //console.log(code_challenge);
        
        function getCode() {
            var code = '';
            var parts = window.location.href.replace(/[?&]+([^=&]+)=([^&]*)/gi, function(m,key,value) {
            	if( key === 'code'){
                	code = value;;
                }
            	
            });
            return code;
        }
        
             var q = $q.defer();
//             console.log("Code --- "+getCode());
             
             
              //window.alert("getAccessToken method code: " + code);
/*              var tokenUrl = "https://ping-sso.schneider-electric.com" + "/as/token.oauth2"
              var postParameters = {};
              postParameters["client_id"] = "qdisc_prod";
              postParameters["client_secret"] = "waijzNqEKwEYws635JmMmgQZ6ZLNoB2qNBmc1KYERfaScHiaFd9Og6TTbYbvUhGR";
              postParameters["grant_type"] = "authorization_code";
              postParameters["scope"] = "openid profile";
              postParameters["code_verifier"] = "2b5cd5ee-ada4-4a71-9463-8e003aab677e19f32a-72d3-4ba2-9b2e-72cc3453d0c8";
              postParameters["code"] = getCode();
              postParameters["redirect_uri"] = "https://qdisc.gladminds.co/";
              login.postParameters = postParameters;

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
                data:login.postParameters
              }).success(function (data, status, headers, config) {
                //window.alert("Success: " + JSON.stringify(data) + JSON.stringify(status));
                accessToken=data.access_token;
                var idToken=data.id_token;
                idToken=idToken.split(".");
                idToken=idToken[1];
                idToken=atob(idToken);
                console.log(data);
                var sesa = JSON.parse(idToken).sub
                console.log(sesa);
                refreshToken(data.refresh_token);
               // q.resolve(data);
              })
                .error(function (data, status, header, config) {
                	console.log(header)
                	console.log(config)
                	console.log("Error: " + JSON.stringify(data) + JSON.stringify(status));
                  // q.error(data);
                });*/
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

        login.userLogin=function(){
        	CallRestApi.loginPostRest('login',login.user,function(response){
        		if(response.data.otpRequired) {
        			login.otpUser = {userName: login.user.userName, password: login.user.password};
        			login.showOtpLoginForm();
        		} else if(response.data.firstLogin){
        			$localStorage.lastTokenGenrationTime=new Date().getTime();
        			$localStorage.logedInTempData=response.data;
        			$location.path("/firstlogin");
              	 
                } else
                	redirectDashboard(response.data);
        		
        	},function(response){
        		login.errors =[]
                  angular.forEach(response.data,function(value,index) {
                  login.form.$setValidity('server', false)
                  login.errors[index]=value.message});
        	});
        }
        
        login.otpUserLogin=function(){
        	CallRestApi.loginPostRest('otplogin',login.otpUser,function(response){
        		if(response.data.firstLogin){
        			$localStorage.lastTokenGenrationTime=new Date().getTime();
        			$localStorage.logedInTempData=response.data;
        			$location.path("/firstlogin");
              	 
                } else
                	redirectDashboard(response.data);
        		
        	},function(response){
        		login.errors =[]
                  angular.forEach(response.data,function(value,index) {
                  login.form.$setValidity('server', false)
                  login.errors[index]=value.message});
        	});
        }
        
        redirectDashboard = function(data) {
        	$localStorage.logedInUser = data;
        	$localStorage.lastTokenGenrationTime=new Date().getTime();
        	$localStorage.supervisorLevels = getLevels();
        	$localStorage.mobileApp = LoginService.getMobileApp();
    		$rootScope.$broadcast('onCurrentUser',$localStorage.logedInUser);
    		
    		var role=UtilsService.getCurrentUserRole();
    		if(role === USER_ROLE.superadmin)
    			$location.url('/dashbord');
    		else if(role === USER_ROLE.organizationadmin)
    			$location.url('/orgadmindashbord');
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
    			} else if (!UtilsService.checkForActions())
        			$location.url('/dashbord');
    		}
        	
        	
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
        
        login.sesaLogin = function() {
			$location.path("/redirectsso");
        }
        
        login.showForgotPassword=function(show){
       	 
        	login.showLogin=false;
            login.showforgetpassword = true;
            login.showforgetpasswordsendbtn=true;
            login.showOtpLogin = false;
            login.errors =[];
            login.form.$error.server=false;
            login.showforgetpasswordSucess=false;
      	  
        }
        
        login.showLoginForm=function(show){
          	 
        	login.showLogin=true;
            login.showforgetpassword = false;
            login.showOtpLogin = false;
            login.errors =[];
            login.form.$error.server=false;
      	  
        }
        
        login.showOtpLoginForm = function() {
          	 
        	login.showLogin=false;
            login.showforgetpassword = false;
            login.showforgetpasswordsendbtn=false;
            login.showOtpLogin = true;
            login.errors =[];
            login.form.$error.server=false;
            login.showforgetpasswordSucess=false;
      	  
        }
        
        login.sendForgotPasswordRequest=function(){
        	CallRestApi.loginPostRest('resetpasswordrequest',login.forgotPassword,function(response){
        		login.errors =[];
                login.form.$error.server=false;
        		login.showforgetpasswordSucess=true;
        		login.showforgetpasswordsendbtn=false;
        		login.errors.push('Password resent instructions sent if email is registered.');
                },function(response){
                	login.showforgetpasswordSucess=false;
            		login.showforgetpasswordsendbtn=false;
            		login.errors =[]
                    angular.forEach(response.data,function(value,index) {
                    login.form.$setValidity('server', false)
                    login.errors[index]=value.message});
          	});
        }

        login.onKeyPress = function(event, nextControl) {
	   		 var keycode = (event.keyCode ? event.keyCode : event.which);
	   	     if (keycode == 13) {
	   	    	 if(nextControl)
	   	             $(nextControl).focus();
	   	    	 else
	   	    		login.userLogin();
               return false;
               event.stopPropagation();
	   	     }
	   	 }
    
        login.redirectsso = function() {
   			$location.path('/redirectsso');
        }
        
    });
