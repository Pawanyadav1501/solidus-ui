angular.module('Solidus.SpotBuy').controller('PreSpotBuyFormCtrl',
    function ($rootScope, $scope, CallRestApi, $location, $routeParams) {
	
        var preSpotBuyForm = this;
        
        preSpotBuyForm.formData = {};
		preSpotBuyForm.spotBuySubCategories = [];
        preSpotBuyForm.maxDate = new Date();
        preSpotBuyForm.mslLevels = [ {value: '1', label: '1'}, {value: '2', label: '2'},
		        {value: '2a', label: '2a'}, {value: '3', label: '3'}, {value: '4', label: '4'},
		        {value: '5', label: '5'}, {value: '5a', label: '5a'}, {value: '6', label: '6'}];
        preSpotBuyForm.confirmationOptions = [ {value: true, label: 'Yes'}, {value: false, label: 'No'} ]
        preSpotBuyForm.requestedMpn = null;
        preSpotBuyForm.isMpnRemark = false;
        preSpotBuyForm.isCategory = false;

		CallRestApi.getRest('spotbuysubcategories?type=SPOT_BUY&start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
			preSpotBuyForm.spotBuySubCategories = response.data.data;
			if(preSpotBuyForm.spotBuySubCategories.length === 1)
				preSpotBuyForm.formData.spotBuySubCategory = preSpotBuyForm.spotBuySubCategories[0];
			else
		        preSpotBuyForm.isCategory = true;
		}, 'preSpotBuyForm');
		
        if($routeParams.spotBuyRequestId) {
        	
			CallRestApi.getRest('spotbuyrequests/' + $routeParams.spotBuyRequestId, function (response) {
				
				preSpotBuyForm.formData.spotBuyRequest = {id: response.data.id};
				
				preSpotBuyForm.spotBuyRequest = response.data;
				
				if(preSpotBuyForm.spotBuyRequest.supplierMpn)
					preSpotBuyForm.requestedMpn = preSpotBuyForm.spotBuyRequest.supplierMpn;
				else
					preSpotBuyForm.requestedMpn = preSpotBuyForm.spotBuyRequest.manufacturingPart.number;
				
				var currency = response.data.currency;
				preSpotBuyForm.spotBuyRequest.currency = currency === 'INR' ? '&#x20B9;' : currency === 'USD' ? '$' : currency === 'EUR' ? '&euro;' : '';
				
				var requester = preSpotBuyForm.spotBuyRequest.requestedBy;
				var requesterName = '';
				requesterName = requester.firstName;
				if(requester.middleName)
					requesterName += ' ' + requester.middleName;
				requesterName += ' ' + requester.lastName;
				preSpotBuyForm.spotBuyRequest.requesterName = requesterName;
				
				if(preSpotBuyForm.spotBuyRequest.manufacture.vendorCode)
					preSpotBuyForm.spotBuyRequest.manufacture.name += ' - ' + preSpotBuyForm.spotBuyRequest.manufacture.vendorCode;
			}, 'preSpotBuyForm');
        	
        } else if ($routeParams.spotBuyId) {
        	
        }

        preSpotBuyForm.submitt = function () {
        	var found = false;
        	CallRestApi.getRest('spotbuyrequests/' + $routeParams.spotBuyRequestId, function (response) {
        		
        		angular.forEach(preSpotBuyForm.spotBuyRequest.notes, function (value) {
					if(value.authorisedDistributor == '1' && value.status == 'LEVEL3_APPROVED'){
						found = true;
						if(found){
							CallRestApi.putRest('spotbuys?operation=preSpotBuySubmit', preSpotBuyForm.formData, function (response) {
								var url = '/spotbuyrequests';
				                $location.path(url);
				            }, null, 'preSpotBuyForm');	
					     }
					}
					
				});
        		if(!found){
        		  CallRestApi.putRest('spotbuys?operation=preSpotBuy', preSpotBuyForm.formData, function (response) {
	    				var url = "/spotbuys/" + response.data.checklistId + "/" + response.data.id;
				      $location.path(url);
				    }, null, 'preSpotBuyForm');	
        		}
        	}, 'preSpotBuyForm'); 	
        }

		preSpotBuyForm.onReceivedMpnKeyUp = function() {
			if (preSpotBuyForm.formData.manufacturingPartNumber) {
				if(preSpotBuyForm.requestedMpn) {
					if(preSpotBuyForm.requestedMpn.toUpperCase() != preSpotBuyForm.formData.manufacturingPartNumber.toUpperCase() && !preSpotBuyForm.isMpnRemark)
						preSpotBuyForm.isMpnRemark = true;
					else if(preSpotBuyForm.requestedMpn.toUpperCase() == preSpotBuyForm.formData.manufacturingPartNumber.toUpperCase() && preSpotBuyForm.isMpnRemark) {
						preSpotBuyForm.isMpnRemark = false;
						preSpotBuyForm.formData.manufacturingPartRemark = null;
						preSpotBuyForm.formData.mpnPath = null;
					}
				}
			} else if(preSpotBuyForm.isMpnRemark) {
				preSpotBuyForm.isMpnRemark = false;
				preSpotBuyForm.formData.manufacturingPartRemark = null;
				preSpotBuyForm.formData.mpnPath = null;
			}
		}
		
        preSpotBuyForm.poNumberKeyPress = function(event) {
	  		 var keyCode = (event.keyCode ? event.keyCode : event.which);
	  	     if ((keyCode >= 97) && (keyCode <= 122)) {
	  	    	if(!event.ctrlKey && !event.metaKey && !event.altKey) {
	  	    		var newChar = keyCode - 32;
	  	    		var start = event.target.selectionStart;
	  	    		var end = event.target.selectionEnd;
	  	    		preSpotBuyForm.formData.purchaseOrderNumber = event.target.value.substring(0, start) + String.fromCharCode(newChar) + event.target.value.substring(end);
	  	    		event.target.setSelectionRange(start+1, start+1);
	  	    		event.preventDefault();
	  	    	}
	  	     }
        }
        preSpotBuyForm.invoiceNumberKeyPress = function(event) {
	  		 var keyCode = (event.keyCode ? event.keyCode : event.which);
	  	     if ((keyCode >= 97) && (keyCode <= 122)) {
	  	    	if(!event.ctrlKey && !event.metaKey && !event.altKey) {
	  	    		var newChar = keyCode - 32;
	  	    		var start = event.target.selectionStart;
	  	    		var end = event.target.selectionEnd;
	  	    		preSpotBuyForm.formData.invoiceNumber = event.target.value.substring(0, start) + String.fromCharCode(newChar) + event.target.value.substring(end);
	  	    		event.target.setSelectionRange(start+1, start+1);
	  	    		event.preventDefault();
	  	    	}
	  	     }
       }
        preSpotBuyForm.lotCodeKeyPress = function(event) {
	  		 var keyCode = (event.keyCode ? event.keyCode : event.which);
	  	     if ((keyCode >= 97) && (keyCode <= 122)) {
	  	    	if(!event.ctrlKey && !event.metaKey && !event.altKey) {
	  	    		var newChar = keyCode - 32;
	  	    		var start = event.target.selectionStart;
	  	    		var end = event.target.selectionEnd;
	  	    		preSpotBuyForm.formData.lotCode = event.target.value.substring(0, start) + String.fromCharCode(newChar) + event.target.value.substring(end);
	  	    		event.target.setSelectionRange(start+1, start+1);
	  	    		event.preventDefault();
	  	    	}
	  	     }
       }
        
		$scope.uploadImage = function (index) {
			var file = $scope.attachment;
			var fd = new FormData();
			fd.append('file', file);
			$rootScope.errors = [];
			CallRestApi.postRestFile('files/file', fd, function (response) {
				if(index === 1)
					preSpotBuyForm.formData.cocPath = response.data.filePath;
				if(index === 2)
					preSpotBuyForm.formData.distributorReportPath = response.data.filePath;
				if(index === 3)
					preSpotBuyForm.formData.mpnPath = response.data.filePath;
			}, 'preSpotBuyForm');
		}
		
    });
