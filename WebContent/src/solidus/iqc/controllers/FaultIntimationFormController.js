angular.module('Solidus.IQC').controller('FaultIntimationFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $location, UtilsService) {

		var faultIntimationForm = this;

		faultIntimationForm.formData = { id: $scope.spotBuyId };
		faultIntimationForm.dist = { distributor: $scope.data };
		faultIntimationForm.appusers = [];
		faultIntimationForm.ccusers = [];
		faultIntimationForm.distributors = [];
		faultIntimationForm.distributor = [];
		faultIntimationForm.minDate = new Date();
		faultIntimationForm.faultIntimationData = {};
		
		if(UtilsService.getCurrentUserRole() === 'ROLE_SUPPLIER_INSPECTOR'){
			faultIntimationForm.type = [{value : 'Supplier', label : 'Supplier'}]
		}else{
			faultIntimationForm.type = [{value : 'Inprocess', label: 'Inprocess'}, { value : 'Supplier', label : 'Supplier'}]
		}
	
		
		faultIntimationForm.actionTypes = [{ value: 'Return to Vendor', label: 'Return to Vendor'}, { value: 'Replacement', label: 'Replacement'}, {value: 'Rework by Supplier', label: 'Rework by Supplier'}]
		faultIntimationForm.severities = [{ value: 'High', label: 'High'}, { value: 'Moderate', label: 'Moderate'}, {value: 'Informative', label: 'Informative'}]

		 
   		 CallRestApi.getRest('faultintimationteams?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
   			faultIntimationForm.faultIntimationTeams = response.data.data;
   	      },'faultIntimationForm');
		 
		 CallRestApi.getRest('appusers?get=allsupportgroupusers&start=0&length=5000',function(response){
    		 angular.forEach(response.data.data,function(value,index) {
    			 value['name']=value.firstName+' '+value.lastName+'-'+value.userName;
    			 value.ticked= false ; 
    			if(faultIntimationForm.formData.faultIntimation){
    				 if(faultIntimationForm.formData.faultIntimation.members.length>0){
        				 angular.forEach(faultIntimationForm.formData.faultIntimation.members,function(audience,index) {
           					 if(audience.id == value.id){
           						 value.ticked= true ; 
           					 }
           				 });
        			 }
    			}
			 });
    		 faultIntimationForm.ccusers=response.data.data;
    	 },'faultIntimationForm');
		
		if(faultIntimationForm.formData.id) {
			CallRestApi.getRest('appusers?getAllSupervisors&start=0&length=1000', function(response) {
				angular.forEach(response.data, function(value, index) {
					value.name = value.firstName + ' ' + value.lastName + '-' + value.userName;
					value.ticked = false;
				});
				faultIntimationForm.appusers = response.data;

			},'faultIntimationForm');
			
			if(UtilsService.getCurrentUserRole() === 'ROLE_SUPPLIER_INSPECTOR'){
				
				CallRestApi.getRest('distributors/' + faultIntimationForm.dist.distributor.id, function (response) {
					faultIntimationForm.distributors.push(response.data);

					angular.forEach(faultIntimationForm.distributors, function (value, index) {
						if (value.supplierCode)
							value.name = value.name + '-' + value.supplierCode;
							
						if(value.id === faultIntimationForm.dist.distributor.id){
							found = true;
							value.ticked = true;
							faultIntimationForm.selectedDistributor = value;
						}else{
							value.id;
						}
						
						if (faultIntimationForm.distributors.length === 1)
							faultIntimationForm.formData.faultIntimation.distributor= { id: faultIntimationForm.distributors[0].id };
					});
					
					
				},'faultIntimationForm');
				
			}else{
				
				CallRestApi.getRest('distributors?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
		        	var found = false;
		        	faultIntimationForm.distributors = response.data.data;
					angular.forEach(faultIntimationForm.distributors, function (value, index) {
						if (value.supplierCode)
							value.name = value.name + '-' + value.supplierCode;
							
						if(value.id === faultIntimationForm.dist.distributor.id){
							found = true;
							value.ticked = true;
							faultIntimationForm.selectedDistributor = value;
						}else{
							value.id;
						}
					});
						faultIntimationForm.formData.faultIntimation.distributor = { id: faultIntimationForm.dist.distributor.id};
				}, 'faultIntimationForm');
				
			}

	        
		}
		
		

		faultIntimationForm.submit = function () {
			if (faultIntimationForm.formData.id) {
				if(faultIntimationForm.formData.faultIntimation.type === "Inprocess"){
					if(faultIntimationForm.formData.faultIntimation.faultIntimationTeam){
						faultIntimationForm.faultIntimationData = { id: $scope.spotBuyId, faultIntimation : {members : faultIntimationForm.formData.faultIntimation.members, responsiblePerson : faultIntimationForm.formData.faultIntimation.responsiblePerson, type : faultIntimationForm.formData.faultIntimation.type, id: $scope.spotBuyId, targetDate: faultIntimationForm.formData.faultIntimation.targetDate, 
							severity : faultIntimationForm.formData.faultIntimation.severity, expectedAction : faultIntimationForm.formData.faultIntimation.expectedAction, description : faultIntimationForm.formData.faultIntimation.description, 
							faultIntimationTeam : { id : faultIntimationForm.formData.faultIntimation.faultIntimationTeam.id}}, rejectedQuantity : faultIntimationForm.formData.rejectedQuantity};
					}else{
						faultIntimationForm.faultIntimationData = { id: $scope.spotBuyId, faultIntimation : {members : faultIntimationForm.formData.faultIntimation.members, responsiblePerson : faultIntimationForm.formData.faultIntimation.responsiblePerson, type : faultIntimationForm.formData.faultIntimation.type, id: $scope.spotBuyId, targetDate: faultIntimationForm.formData.faultIntimation.targetDate, 
							severity : faultIntimationForm.formData.faultIntimation.severity, expectedAction : faultIntimationForm.formData.faultIntimation.expectedAction, description : faultIntimationForm.formData.faultIntimation.description}, rejectedQuantity : faultIntimationForm.formData.rejectedQuantity};
					}
				CallRestApi.putRest('iqcs?operation=submit', faultIntimationForm.faultIntimationData, function (response) {
					faultIntimationForm.close();
					if($scope.redirectUrl)
						$location.path($scope.redirectUrl);
				}, null, 'faultIntimationForm');
			  
				}else{
					if(faultIntimationForm.formData.faultIntimation.faultIntimationTeam){
						faultIntimationForm.faultIntimationData = { id: $scope.spotBuyId, faultIntimation : {members : faultIntimationForm.formData.faultIntimation.members, distributor : faultIntimationForm.formData.faultIntimation.distributor, type : faultIntimationForm.formData.faultIntimation.type, id: $scope.spotBuyId, targetDate: faultIntimationForm.formData.faultIntimation.targetDate, 
							severity : faultIntimationForm.formData.faultIntimation.severity, expectedAction : faultIntimationForm.formData.faultIntimation.expectedAction, description : faultIntimationForm.formData.faultIntimation.description, 
							faultIntimationTeam : { id : faultIntimationForm.formData.faultIntimation.faultIntimationTeam.id}}, rejectedQuantity : faultIntimationForm.formData.rejectedQuantity};
					}else{
						faultIntimationForm.faultIntimationData = { id: $scope.spotBuyId, faultIntimation : {members : faultIntimationForm.formData.faultIntimation.members, distributor : faultIntimationForm.formData.faultIntimation.distributor, type : faultIntimationForm.formData.faultIntimation.type, id: $scope.spotBuyId, targetDate: faultIntimationForm.formData.faultIntimation.targetDate, 
							severity : faultIntimationForm.formData.faultIntimation.severity, expectedAction : faultIntimationForm.formData.faultIntimation.expectedAction, description : faultIntimationForm.formData.faultIntimation.description}, rejectedQuantity : faultIntimationForm.formData.rejectedQuantity};
					}
					CallRestApi.putRest('iqcs?operation=submit', faultIntimationForm.faultIntimationData, function (response) {
						faultIntimationForm.close();
						if($scope.redirectUrl)
							$location.path($scope.redirectUrl);
					}, null, 'faultIntimationForm');
				}
			}
		}

		faultIntimationForm.onTypeChange = function() {
			faultIntimationForm.fReset();
		}

		faultIntimationForm.fClick = function( data ) {
			if(data.id) {
				angular.forEach(faultIntimationForm.appusers, function(value, index) {
					if(value.id === data.id) {
						value.ticked = true;
						faultIntimationForm.responsiblePersonEmail = value.email;
					} else
						value.ticked = false;
				});
				faultIntimationForm.formData.faultIntimation.responsiblePerson = {id: data.id};
			}
		}    
		faultIntimationForm.fReset = function() {
			faultIntimationForm.formData.faultIntimation.responsiblePerson = null;
			angular.forEach(faultIntimationForm.appusers, function(value, index) {
				value.ticked = false;
			});
		}

		faultIntimationForm.distributorClick = function (data) {
			if (data.id) {
				angular.forEach(faultIntimationForm.distributors, function (value, index) {
					if(value.id === data.id) {
						value.ticked = true;
						faultIntimationForm.supplierGarEmail = value.garEmail;
						faultIntimationForm.supplierSiteName = value.siteName;
					} else
						value.ticked = false;
				});
				faultIntimationForm.formData.faultIntimation.distributor = {id: data.id};
			}
		}
		
		faultIntimationForm.close = function() {
			 bootbox.alert({
			    message: "Inspection Report Successfully Submitted."
			});
			faultIntimationForm.autoClose();
			ngDialog.close();
		}
		
		faultIntimationForm.autoClose = function(){
			window.setTimeout(function(){
			    bootbox.hideAll();
			}, 3000);
		}
		
		faultIntimationForm.distributorReset = function () {
			faultIntimationForm.formData.faultIntimation.distributor = null;
			angular.forEach(faultIntimationForm.distributors, function (value, index) {
				value.ticked = false;
			});
		}

		faultIntimationForm.viewAllDefectList = function (id) {
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/iqc/tmpl/all-defect-list.html',
				controller: 'IQCDefectListCtrl',
				controllerAs: 'iqcDefectList',
				scope: $scope,
				width: '100%'
			});
		}

	});
