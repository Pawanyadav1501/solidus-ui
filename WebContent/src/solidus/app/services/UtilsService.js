angular.module('Solidus.Common').service('UtilsService',
	function($localStorage,$rootScope,$location,$filter, BASE_URL, USER_ROLE, $routeParams, ngDialog) {
            var service = this;
            
            service.getRequestConfig=function(errorContainer){
            	
        		var config={};
        		 if(typeof $localStorage.logedInUser!='undefined'){
        			 	config = {
        			 			headers:  {
        			 						'X-QDISC-AUTHTOKEN':$localStorage.logedInUser.authToken ,
        			 						'X-QDISC-USERID':$localStorage.logedInUser.id
        			 			     		},
        			 			 errorContainer:{
        			 				 		'name':errorContainer!=null?errorContainer:"default"
        			 			 }
        			 		 }
        			 }
        		return config;
        	};
        	
        	 service.getChangePasswordRequestConfig=function(errorContainer){
             	
         		var config={};
         		 if(typeof $localStorage.logedInTempData!='undefined'){
         			 	config = {
         			 			headers:  {
         			 						'X-QDISC-AUTHTOKEN':$localStorage.logedInTempData.authToken ,
         			 						'X-QDISC-USERID':$localStorage.logedInTempData.id
         			 			     		},
         			 			 errorContainer:{
         			 				 		'name':errorContainer!=null?errorContainer:"default"
         			 			 }
         			 		 }
         			 }
         		return config;
         	};
        	
        	 service.getRequestHeaders=function(){
             	if($localStorage.logedInUser==null || typeof $localStorage.logedInUser=='undefined'){
             		return null;
             	}
        		 var headers={'X-QDISC-AUTHTOKEN':$localStorage.logedInUser.authToken ,'X-QDISC-USERID':$localStorage.logedInUser.id}
         			
         		return headers;
         	};
        	
        	service.getMultipartRequestConfig=function(errorContainer){
        		var config={};
        		 if(typeof $localStorage.logedInUser!='undefined'){
        			 	config = {
        			 			headers:  {
        			 					'X-QDISC-AUTHTOKEN':$localStorage.logedInUser.authToken ,
        			 					'X-QDISC-USERID':$localStorage.logedInUser.id,
        			 					'Content-Type' :  undefined
        			 			     },
            			 			 errorContainer:{
     			 				 		'name':errorContainer!=null?errorContainer:"default"
     			 			 }
        			 	}
        			 }
        		return config;
        	};
        	
        	service.getCurrentUser=function(){
        		return $localStorage.logedInUser;
        	}
        	
        	service.getCurrentTempUser=function(){
        		return $localStorage.logedInTempData;
        	}
        	
        	service.getCurrentUserRole=function(){
        		var role=null;
        		if($localStorage.logedInUser){
        			role=$localStorage.logedInUser.roles[0].name;
        		}
        		return role;
        	}
        	service.getCurrentUserRoles=function(){
        		var roles=[];
        		if($localStorage.logedInUser){
        			angular.forEach($localStorage.logedInUser.roles,function(value,index) {
        				roles.push(value.name);
        			});
        		}
        		return roles;
        	}
			service.containsUserRole = function(role){
				var contains = false;
    			angular.forEach($localStorage.logedInUser.roles, function(value, index) {
    				if (!contains && value.name === role)
    					contains = true;
    			});
				return contains;
			}

        	service.getEnvironmentValues = function() {
        		var envObject = {};
        		if($localStorage.logedInUser && $localStorage.logedInUser.organization) {
        			var organization = $localStorage.logedInUser.organization;
        			envObject.type = organization.environmentType;
        			if(organization.themeColor)
        				envObject.themeColor = '#' + organization.themeColor;
        			if(organization.logoPath)
        				envObject.logoImg = BASE_URL + 'files?start=0&length=100&fileKey=' + organization.logoPath;
        		}
        		return envObject;
        	}
        	service.getEnvironmentType = function() {
        		envObject = service.getEnvironmentValues();
        		return envObject ? envObject.type : null;
        	}
        	
        	service.checkForActions = function () {
    			var isSupervisor = false;
    			angular.forEach($localStorage.logedInUser.roles, function (role, index) {
    				if (role.name === USER_ROLE.supervisor)
    					isSupervisor = true;
    			});
    			var actionFound = false;
    			if (isSupervisor) {
    				if ($routeParams.dest && $routeParams.act && $routeParams.dataid) {
    					if ($routeParams.dest === 'iqc') {
							actionFound = true;
							$rootScope.spotBuyAction = $routeParams.act;
							$rootScope.spotBuyId = $routeParams.dataid;
							$location.url('/level1iqcs');
							ngDialog.close();
    					} else if ($routeParams.dest === 'sb') {
    						if ($routeParams.lvl === 'l1') {
    							actionFound = true;
    							$rootScope.spotBuyAction = $routeParams.act;
    							$rootScope.spotBuyId = $routeParams.dataid;
    							$location.url('/level1spotbuys');
    							ngDialog.close();
    						} else if ($routeParams.lvl === 'l2') {
    							actionFound = true;
    							$rootScope.spotBuyAction = $routeParams.act;
    							$rootScope.spotBuyId = $routeParams.dataid;
    							$location.url('/level2spotbuys');
    							ngDialog.close();
    						}
    					} else if ($routeParams.dest === 'sbr') {
    						$rootScope.spotBuyRequestAction = $routeParams.act;
    						$rootScope.spotBuyRequestId = $routeParams.dataid;
    						if ($routeParams.lvl === 'l1') {
    							actionFound = true;
    							$location.url('/levelspotbuyrequests/level1');
    							ngDialog.close();
    						} else if ($routeParams.lvl === 'l2') {
    							actionFound = true;
    							$location.url('/levelspotbuyrequests/level2');
    							ngDialog.close();
    						} else if ($routeParams.lvl === 'l3') {
    							actionFound = true;
    							$location.url('/levelspotbuyrequests/level3');
    							ngDialog.close();
    						} else if ($routeParams.lvl === 'l4') {
    							actionFound = true;
    							$location.url('/levelspotbuyrequests/level4');
    							ngDialog.close();
    						} else {
    							$rootScope.spotBuyAction = null;
    							$rootScope.spotBuyId = null;
    						}
    					} else if ($routeParams.dest === 'fin') {
							actionFound = true;
 							$rootScope.faultIntimationAction = $routeParams.act;
							$rootScope.faultIntimationId = $routeParams.dataid;
							$location.url('/faultintimations');
							ngDialog.close();
    					}
    				}
    			}
    			return actionFound;
    		}

        	service.getLoginDateAndTime=function(){
        		var date=null;
        		if($localStorage.logedInUser){
        			date=$filter('date')(new Date($localStorage.logedInUser.loginDateAndTime), 'EEEE, d, MMM, y  hh:mm a');
        		}
        		return date;
        	}
        	
        	service.logout=function(){
        		 $localStorage.$reset();
        		 $rootScope.$broadcast('onCurrentUser', null);
        		 $location.path('/');
        	}
        	
        	 service.authenticateUser = function() {
        		 $rootScope.$broadcast('onCurrentUser',$localStorage.logedInUser);
             }
        	 
        	 service.getAuthenticateToken = function() {
        		 return $localStorage.logedInUser.authToken;
             }
        	 
        	service.getSupervisorLevels = function() {
        		return $localStorage.supervisorLevels;
        	}

        	service.getMobileApp = function() {
        		return $localStorage.mobileApp;
        	}

        	 service.download=function(dataURL,pdfName){
        	    	var pdf= pdfMake.createPdf({ content: [{image: dataURL,width: 400,height: 400}]});
        			pdf.download(pdfName+'.pdf');
        	    }

    	 	service.downloadExcel = function(url) {
				var downloadLink = document.createElement('a');
				downloadLink.href = BASE_URL + url + '&start=0&length=5000&X-QDISC-AUTHTOKEN=' + service.getAuthenticateToken();
				downloadLink.download = 'export.xlsx';
//				downloadLink.target = '_blank';
				downloadLink.click();
    	 	}

    	 	service.downloadFile = function(fileKey) {
				var downloadLink = document.createElement('a');
				downloadLink.href = BASE_URL + 'files?fileKey=' + fileKey + '&start=0&length=100';
				downloadLink.download = fileKey.split("/")[1];
//				downloadLink.target = '_blank';
				downloadLink.click();
    	 	}

    	 	service.downloadPdf = function(url) {
				var downloadLink = document.createElement('a');
				downloadLink.href = BASE_URL + url + '&start=0&length=5000&X-QDISC-AUTHTOKEN=' + service.getAuthenticateToken();
				downloadLink.download = 'export.pdf';
//				downloadLink.target = '_blank';
				downloadLink.click();
    	 	}

    	 	Number.prototype.countDecimals = function () {
    	 	    if(Math.floor(this.valueOf()) === this.valueOf()) return 0;
    	 	    return this.toString().split('.')[1].length || 0;
    	 	}

        }
    );
