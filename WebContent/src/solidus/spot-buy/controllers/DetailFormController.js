angular.module('Solidus.SpotBuy').controller('DetailFormCtrl',
	function ($rootScope, $scope, CallRestApi) {
	
		var detailForm = this;
		
		detailForm.formData = {};
        detailForm.maxDate = new Date();
        detailForm.mslLevels = [ {value: '1', label: '1'}, {value: '2', label: '2'},
		        {value: '2a', label: '2a'}, {value: '3', label: '3'}, {value: '4', label: '4'},
		        {value: '5', label: '5'}, {value: '5a', label: '5a'}, {value: '6', label: '6'}];
        detailForm.confirmationOptions = [ {value: true, label: 'Yes'}, {value: false, label: 'No'} ]
        detailForm.requestedMpn = null;
        detailForm.isMpnRemark = false;
		
		if ($scope.spotBuyId) {
			CallRestApi.getRest('spotbuys/' + $scope.spotBuyId, function (response) {
				detailForm.formData = response.data;
				
				if(detailForm.formData.spotBuyRequest.supplierMpn)
					detailForm.requestedMpn = detailForm.formData.spotBuyRequest.supplierMpn;
				else
					detailForm.requestedMpn = detailForm.formData.spotBuyRequest.manufacturingPart.number;
				
				if(detailForm.requestedMpn.toUpperCase() != detailForm.formData.manufacturingPartNumber.toUpperCase())
					detailForm.isMpnRemark = true;
				
			}, 'detailForm');
		}

		detailForm.submit = function () {
			if($scope.spotBuyId) {
				CallRestApi.putRest('spotbuys', detailForm.formData, function (response) {
    				$scope.closeThisDialog();
				}, null, 'detailForm');
			}
		}
		
		detailForm.onReceivedMpnKeyUp = function() {
			if (detailForm.formData.manufacturingPartNumber) {
				if(detailForm.requestedMpn) {
					if(detailForm.requestedMpn.toUpperCase() != detailForm.formData.manufacturingPartNumber.toUpperCase() && !detailForm.isMpnRemark)
						detailForm.isMpnRemark = true;
					else if(detailForm.requestedMpn.toUpperCase() == detailForm.formData.manufacturingPartNumber.toUpperCase() && detailForm.isMpnRemark) {
						detailForm.isMpnRemark = false;
						detailForm.formData.manufacturingPartRemark = null;
						detailForm.formData.mpnPath = null;
					}
				}
			} else if(detailForm.isMpnRemark) {
				detailForm.isMpnRemark = false;
				detailForm.formData.manufacturingPartRemark = null;
				detailForm.formData.mpnPath = null;
			}
		}
		
        detailForm.poNumberKeyPress = function(event) {
	  		 var keyCode = (event.keyCode ? event.keyCode : event.which);
	  	     if ((keyCode >= 97) && (keyCode <= 122)) {
	  	    	if(!event.ctrlKey && !event.metaKey && !event.altKey) {
	  	    		var newChar = keyCode - 32;
	  	    		var start = event.target.selectionStart;
	  	    		var end = event.target.selectionEnd;
	  	    		detailForm.formData.purchaseOrderNumber = event.target.value.substring(0, start) + String.fromCharCode(newChar) + event.target.value.substring(end);
	  	    		event.target.setSelectionRange(start+1, start+1);
	  	    		event.preventDefault();
	  	    	}
	  	     }
       }
       detailForm.invoiceNumberKeyPress = function(event) {
	  		 var keyCode = (event.keyCode ? event.keyCode : event.which);
	  	     if ((keyCode >= 97) && (keyCode <= 122)) {
	  	    	if(!event.ctrlKey && !event.metaKey && !event.altKey) {
	  	    		var newChar = keyCode - 32;
	  	    		var start = event.target.selectionStart;
	  	    		var end = event.target.selectionEnd;
	  	    		detailForm.formData.invoiceNumber = event.target.value.substring(0, start) + String.fromCharCode(newChar) + event.target.value.substring(end);
	  	    		event.target.setSelectionRange(start+1, start+1);
	  	    		event.preventDefault();
	  	    	}
	  	     }
      }
       detailForm.lotCodeKeyPress = function(event) {
	  		 var keyCode = (event.keyCode ? event.keyCode : event.which);
	  	     if ((keyCode >= 97) && (keyCode <= 122)) {
	  	    	if(!event.ctrlKey && !event.metaKey && !event.altKey) {
	  	    		var newChar = keyCode - 32;
	  	    		var start = event.target.selectionStart;
	  	    		var end = event.target.selectionEnd;
	  	    		detailForm.formData.lotCode = event.target.value.substring(0, start) + String.fromCharCode(newChar) + event.target.value.substring(end);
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
					detailForm.formData.cocPath = response.data.filePath;
				if(index === 2)
					detailForm.formData.distributorReportPath = response.data.filePath;
				if(index === 3)
					detailForm.formData.mpnPath = response.data.filePath;
			}, 'detailForm');
		}
		
	});
