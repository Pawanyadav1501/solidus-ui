angular.module('Solidus.IQC').controller('IQCDetailFormCtrl',
	function ($rootScope, $scope, CallRestApi, UtilsService, ENVIRONMENT_TYPE) {
	
		var iqcDetailForm = this;
		iqcDetailForm.formData = { spotBuyRequest: {} };
        iqcDetailForm.maxDate = new Date();
		iqcDetailForm.parts = [];
		iqcDetailForm.partCategories = [];
		iqcDetailForm.manufactures = [];
		iqcDetailForm.manufacturingParts = [];
		iqcDetailForm.distributors = [];
        iqcDetailForm.origins = [ {value: 'IQC', label: 'IQC'}, {value: 'Firewall', label: 'Firewall'},
           {value: 'Purging', label: 'Purging'}, {value: 'DPMi', label: 'DPMi'}, {value: 'SpotBuy', label: 'SpotBuy'}];
        iqcDetailForm.items = [];
        iqcDetailForm.inspectionCriterias = [ {value: '100%', label: '100%'}, {value: 'One Per Lot', label: 'One Per Lot'},
                                              {value: '2% Per Lot', label: '2% Per Lot'}, {value: 'As Per Sampling', label: 'As Per Sampling'}];
    	iqcDetailForm.isItem = false;
    	iqcDetailForm.isLuminous = false;
    	
    	if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous)
        	iqcDetailForm.isLuminous = true;
        
        if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
        	iqcDetailForm.isItem = true;
        else {
			CallRestApi.getRest('partcategories?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
				iqcDetailForm.partCategories = response.data.data;
			}, 'iqcDetailForm');
			CallRestApi.getRest('manufactures?start=0&length=3000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
				iqcDetailForm.manufactures = response.data.data;
				angular.forEach(iqcDetailForm.manufactures, function (value, index) {
					if(value.vendorCode)
						value.name += ' - ' + value.vendorCode;
				});
			}, 'iqcDetailForm');
        }

		if ($scope.spotBuyId) {
			CallRestApi.getRest('iqcs/' + $scope.spotBuyId, function (response) {
				iqcDetailForm.formData = response.data;
				
				if(UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorLuminous){
				if(iqcDetailForm.formData.spotBuyRequest.part) {
					CallRestApi.getRest('parts?type=IQC&start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
						iqcDetailForm.parts = response.data.data;
						var found = false;
						angular.forEach(iqcDetailForm.parts, function (value, index) {
							if(value.id === iqcDetailForm.formData.spotBuyRequest.part.id) {
								found = true;
								value.ticked = true;
								iqcDetailForm.selectedPart = value;
							}
						});
						if(!found)
							iqcDetailForm.formData.part = null;
					}, 'iqcDetailForm');
					
					CallRestApi.getRest('manufacturingparts?start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
						iqcDetailForm.manufacturingParts = response.data.data;
						var found = false;
						angular.forEach(iqcDetailForm.manufacturingParts, function (value, index) {
							if(value.id === iqcDetailForm.formData.spotBuyRequest.manufacturingPart.id) {
								found = true;
								value.ticked = true;
							}
						});
						if(!found)
							iqcDetailForm.formData.manufacturingPart = null;
					}, 'iqcDetailForm');
				}

				if(iqcDetailForm.formData.spotBuyRequest.item) {
					CallRestApi.getRest('items?start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
						iqcDetailForm.items = response.data.data;
						var found = false;
						angular.forEach(iqcDetailForm.items, function (value, index) {
							if(value.id === iqcDetailForm.formData.spotBuyRequest.item.id) {
								found = true;
								value.ticked = true;
								iqcDetailForm.selectedItem = value;
							}
						});
						if(!found) {
							var existingItems = iqcDetailForm.items;
							CallRestApi.getRest('items?start=0&length=100&columns[0][data]=number&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]=' + iqcDetailForm.formData.spotBuyRequest.item.number + '&order[0][column]=0&order[0][dir]=asc', function (response) {
								var newItems = response.data.data;
								angular.forEach(newItems, function (newItem, index) {
									if(newItem.id === iqcDetailForm.formData.spotBuyRequest.item.id) {
										newItem.ticked = true;
										iqcDetailForm.selectedItem = newItem;
									}
									var found = false;
									angular.forEach(existingItems, function (value, index) {
										if(!found && newItem.id === value.id)
											found = true;
									});
									if(!found)
										existingItems.push(newItem);
								});
								iqcDetailForm.items = angular.copy(existingItems);
							}, 'iqcDetailForm');
						}	
					}, 'iqcDetailForm');
				}

				if(iqcDetailForm.formData.spotBuyRequest.distributor) {
					CallRestApi.getRest('distributors?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
						iqcDetailForm.distributors = response.data.data;
						var found = false;
						angular.forEach(iqcDetailForm.distributors, function (value, index) {
							if(value.id === iqcDetailForm.formData.spotBuyRequest.distributor.id) {
								found = true;
								value.ticked = true;
								iqcDetailForm.selectedDistributor = value;
							}
						});
						if(!found)
							iqcDetailForm.formData.distributor = null;
					}, 'iqcDetailForm');
				}
			}
					
			}, 'iqcDetailForm');
		}

		iqcDetailForm.submit = function () {
			if($scope.spotBuyId) {
				CallRestApi.putRest('iqcs', iqcDetailForm.formData, function (response) {
    				$scope.closeThisDialog();
				}, null, 'iqcDetailForm');
			}
		}
		
		iqcDetailForm.partClick = function (data) {
			if (data.id) {
				iqcDetailForm.formData.spotBuyRequest.part = {id: data.id};
				iqcDetailForm.selectedPart = data;
			}
		}
		iqcDetailForm.partReset = function () {
			iqcDetailForm.formData.spotBuyRequest.part = null;
			iqcDetailForm.selectedPart = null;
			angular.forEach(iqcDetailForm.parts, function (value, index) {
				if(value.ticked)
					value.ticked = false;
			});
		}
		
		var searchedPart = '';
		iqcDetailForm.partSearchChange = function(data) {

			if(data.keyword === searchedPart)
				return;
			searchedPart = data.keyword;
			
			var existingParts = iqcDetailForm.parts;
			CallRestApi.getRest('parts?type=IQC&start=0&length=100&columns[0][data]=number&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]=' + data.keyword + '&order[0][column]=0&order[0][dir]=asc', function (response) {
				var newParts = response.data.data;
				angular.forEach(newParts, function (newPart, index) {
					var found = false;
					angular.forEach(existingParts, function (value, index) {
						if(!found && newPart.id === value.id)
							found = true;
					});
					if(!found)
						existingParts.push(newPart);
				});
				iqcDetailForm.parts = angular.copy(existingParts);
			}, 'iqcDetailForm');
		}

		iqcDetailForm.mpnClick = function (data) {
			if (data.id)
				iqcDetailForm.formData.spotBuyRequest.manufacturingPart = {id: data.id, number: data.number};
		}
		iqcDetailForm.mpnReset = function () {
			iqcDetailForm.formData.spotBuyRequest.manufacturingPart = null;
			angular.forEach(iqcDetailForm.manufacturingParts, function (value, index) {
				if(value.ticked)
					value.ticked = false;
			});
		}

		var searchedMpn = '';
		iqcDetailForm.mpnSearchChange = function(data) {

			if(data.keyword === searchedMpn)
				return;
			searchedMpn = data.keyword;
			
			var existingMpns = iqcDetailForm.manufacturingParts;
			CallRestApi.getRest('manufacturingparts?start=0&length=100&columns[0][data]=number&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]=' + data.keyword + '&order[0][column]=0&order[0][dir]=asc', function (response) {
				var newMpns = response.data.data;
				angular.forEach(newMpns, function (newMpn, index) {
					var found = false;
					angular.forEach(existingMpns, function (value, index) {
						if(!found && newMpn.id === value.id)
							found = true;
					});
					if(!found)
						existingMpns.push(newMpn);
				});
				iqcDetailForm.manufacturingParts = angular.copy(existingMpns);
			}, 'iqcDetailForm');
		}

		iqcDetailForm.itemClick = function (data) {
			if (data.id) {
				angular.forEach(iqcDetailForm.items, function (value, index) {
					if(value.id === data.id)
						value.ticked = true;
					else
						value.ticked = false;
				});
				iqcDetailForm.formData.spotBuyRequest.item = {id: data.id};
				iqcDetailForm.formData.spotBuyRequest.partCategory = data.partCategory;
				iqcDetailForm.formData.spotBuyRequest.productRating = data.productRating;
				iqcDetailForm.formData.spotBuyRequest.commodity = data.commodity;
				iqcDetailForm.formData.spotBuyRequest.productLine = data.productLine;
				iqcDetailForm.formData.spotBuyRequest.manufacturingPart = data.manufacturingPart;
				iqcDetailForm.formData.spotBuyRequest.manufacture = data.manufacture;
				iqcDetailForm.selectedItem = data;
			}
		}
		iqcDetailForm.itemReset = function () {
			iqcDetailForm.formData.spotBuyRequest.item = null;
			iqcDetailForm.formData.spotBuyRequest.partCategory = null;
			iqcDetailForm.formData.spotBuyRequest.productRating = null;
			iqcDetailForm.formData.spotBuyRequest.commodity = null;
			iqcDetailForm.formData.spotBuyRequest.productLine = null;
			iqcDetailForm.formData.spotBuyRequest.manufacturingPart = null;
			iqcDetailForm.formData.spotBuyRequest.manufacture = null;
			iqcDetailForm.selectedItem = null;
			angular.forEach(iqcDetailForm.items, function (value, index) {
				value.ticked = false;
			});
		}

		var searchedItem = '';
		iqcDetailForm.itemSearchChange = function(data) {

			if(data.keyword === searchedItem)
				return;
			searchedItem = data.keyword;

			var existingItems = iqcDetailForm.items;
			CallRestApi.getRest('items?start=0&length=100&columns[0][data]=number&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]=' + data.keyword + '&order[0][column]=0&order[0][dir]=asc', function (response) {
				var newItems = response.data.data;
				angular.forEach(newItems, function (newItem, index) {
					var found = false;
					angular.forEach(existingItems, function (value, index) {
						if(!found && newItem.id === value.id)
							found = true;
					});
					if(!found)
						existingItems.push(newItem);
				});
				iqcDetailForm.items = angular.copy(existingItems);
			}, 'iqcDetailForm');
		}

		iqcDetailForm.distributorClick = function (data) {
			if (data.id) {
				angular.forEach(iqcDetailForm.distributors, function (value, index) {
					if(value.id === data.id)
						value.ticked = true;
					else
						value.ticked = false;
				});
				iqcDetailForm.formData.spotBuyRequest.distributor = {id: data.id};
			}
		}
		iqcDetailForm.distributorReset = function () {
			iqcDetailForm.formData.spotBuyRequest.distributor = null;
			angular.forEach(iqcDetailForm.distributors, function (value, index) {
				value.ticked = false;
			});
		}

	});
