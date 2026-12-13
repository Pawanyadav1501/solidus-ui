angular
		.module('Solidus.IQC')
		.controller(
				'PreIQCFormCtrl',
				function($rootScope, $scope, CallRestApi, $location,
						$routeParams, UtilsService, ENVIRONMENT_TYPE, ngDialog) {

					var preIQCForm = this;
					preIQCForm.suppliers = [];
					preIQCForm.isSupplierSupervisor = false;

					preIQCForm.formData = {};
					preIQCForm.spotBuySubCategories = [];
					preIQCForm.isCategory = false;
					preIQCForm.maxDate = new Date();
					preIQCForm.parts = [];
					preIQCForm.partCategories = [];
					preIQCForm.manufactures = [];
					preIQCForm.manufacturingParts = [];
					preIQCForm.distributors = [];
					preIQCForm.origins = [ {
						value : 'IQC',
						label : 'IQC'
					}, {
						value : 'Firewall',
						label : 'Firewall'
					}, {
						value : 'Purging',
						label : 'Purging'
					}, {
						value : 'DPMi',
						label : 'DPMi'
					}, {
						value : 'SpotBuy',
						label : 'SpotBuy'
					} ];
					preIQCForm.items = [];
					if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv
							|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries
							|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo
							|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) {
						preIQCForm.inspectionCriterias = [ {
							value : '100%',
							label : '100%'
						}, {
							value : 'One Per Lot',
							label : 'One Per Lot'
						}, {
							value : '2% Per Lot',
							label : '2% Per Lot'
						}, {
							value : 'As Per Sampling',
							label : 'As Per Sampling'
						} ];
					} else {
						preIQCForm.inspectionCriterias = [ {
							value : '100%',
							label : '100%'
						}, {
							value : 'One Per Lot',
							label : 'One Per Lot'
						}, {
							value : 'As Per Sampling',
							label : 'As Per Sampling'
						} ];
					}
					preIQCForm.isItem = false;
					preIQCForm.isPart = false;
					preIQCForm.isVendor = false;
					preIQCForm.isUpdate = false;
					preIQCForm.serialNumbers = [];
					preIQCForm.materialGroups = [];
					preIQCForm.productFamilies = [ {
						value : 'MCB',
						label : 'MCB'
					}, {
						value : 'MCCB',
						label : 'MCCB'
					}, {
						value : 'RCCB',
						label : 'RCCB'
					}, {
						value : 'RCBO',
						label : 'RCBO'
					}, {
						value : 'CABLOFIL',
						label : 'CABLOFIL'
					}, {
						value : 'ROTARY HANDLE',
						label : 'ROTARY HANDLE'
					}, {
						value : 'ISOLATOR',
						label : 'ISOLATOR'
					} ];
					preIQCForm.commodities = [ {
						value : 'Plastic',
						label : 'Plastic'
					}, {
						value : 'Metal',
						label : 'Metal'
					}, {
						value : 'Packaging',
						label : 'Packaging'
					}, {
						value : 'Raw Material',
						label : 'Raw Material'
					}, {
						value : 'Electronics',
						label : 'Electronics'
					} ];

					preIQCForm.formData.type = 'IQC';
					if ($location.path().toLowerCase().includes('pdi'))
						preIQCForm.formData.type = 'PDI';
					if (UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorLuminous)
						preIQCForm.formData.spotBuyRequest = {};
					$rootScope.spotBuyType = preIQCForm.formData.type;

					if ($routeParams.spotBuyId) {
						CallRestApi
								.getRest(
										'iqcs/'
												+ parseInt($routeParams.spotBuyId),
										function(response) {
											preIQCForm.spotBuy = response.data;
											if (preIQCForm.spotBuy.type === preIQCForm.formData.type) {
												preIQCForm.formData.id = preIQCForm.spotBuy.id;
												preIQCForm.formData.status = preIQCForm.spotBuy.status;
												if (preIQCForm.spotBuy.pdi) {
													angular
															.forEach(
																	preIQCForm.spotBuy.pdi.sampleInspections,
																	function(
																			value,
																			index) {
																		var found = false;
																		angular
																				.forEach(
																						preIQCForm.spotBuy.sampleInspections,
																						function(
																								innerValue,
																								index) {
																							if (innerValue.serialNumber === value.serialNumber)
																								found = true;
																						});
																		if (!found)
																			preIQCForm.serialNumbers
																					.push(value.serialNumber);
																	});
												}
											} else {
												preIQCForm.formData.pdi = {
													id : preIQCForm.spotBuy.id
												};
												angular
														.forEach(
																preIQCForm.spotBuy.sampleInspections,
																function(value,
																		index) {
																	preIQCForm.serialNumbers
																			.push(value.serialNumber);
																});
											}
											if (preIQCForm.spotBuy.spotBuyRequest) {
												preIQCForm.formData.spotBuyRequest.item = preIQCForm.spotBuy.spotBuyRequest.item;
												preIQCForm.selectedItem = preIQCForm.spotBuy.spotBuyRequest.item;
												preIQCForm.formData.spotBuyRequest.partCategory = preIQCForm.spotBuy.spotBuyRequest.partCategory;
												preIQCForm.formData.spotBuyRequest.productRating = preIQCForm.spotBuy.spotBuyRequest.productRating;
												preIQCForm.formData.spotBuyRequest.commodity = preIQCForm.spotBuy.spotBuyRequest.commodity;
												preIQCForm.formData.spotBuyRequest.productLine = preIQCForm.spotBuy.spotBuyRequest.productLine;
												preIQCForm.formData.spotBuyRequest.manufacturingPart = preIQCForm.spotBuy.spotBuyRequest.manufacturingPart;
												preIQCForm.formData.spotBuyRequest.manufacture = preIQCForm.spotBuy.spotBuyRequest.manufacture;
												preIQCForm.formData.spotBuyRequest.distributor = preIQCForm.spotBuy.spotBuyRequest.distributor;
											}
											preIQCForm.formData.revisionNumber = parseInt(preIQCForm.spotBuy.revisionNumber);
											preIQCForm.formData.invoiceNumber = preIQCForm.spotBuy.invoiceNumber;
											preIQCForm.formData.garNumber = preIQCForm.spotBuy.garNumber;
											preIQCForm.formData.receivedQuantity = preIQCForm.spotBuy.receivedQuantity;
											preIQCForm.formData.inspectionCriteria = preIQCForm.spotBuy.inspectionCriteria;
											preIQCForm.formData.sampleQuantity = preIQCForm.spotBuy.sampleQuantity;
											preIQCForm.formData.spotBuySubCategory = preIQCForm.spotBuy.spotBuySubCategory;
											preIQCForm.formData.lotCode = preIQCForm.spotBuy.lotCode;
											preIQCForm.formData.productFamily = preIQCForm.spotBuy.productFamily;
											preIQCForm.formData.commodity = preIQCForm.spotBuy.commodity;
											preIQCForm.isUpdate = true;
										}, 'preIQCForm');
					}

					if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv
							|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries
							|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo
							|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) {
						preIQCForm.isItem = true;
						CallRestApi
								.getRest(
										'items?start=0&length=100&columns[0][data]=number&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
										function(response) {
											preIQCForm.items = response.data.data;
											if (preIQCForm.spotBuy) {
												angular
														.forEach(
																preIQCForm.items,
																function(value,
																		index) {
																	if (value.id === preIQCForm.spotBuy.spotBuyRequest.item.id)
																		value.ticked = true;
																});
											}
										}, 'preIQCForm');

						CallRestApi
								.getRest(
										'distributors?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
										function(response) {
											preIQCForm.distributors = response.data.data;
											if (preIQCForm.spotBuy) {
												angular
														.forEach(
																preIQCForm.distributors,
																function(value,
																		index) {
																	if (value.id === preIQCForm.spotBuy.spotBuyRequest.distributor.id)
																		value.ticked = true;
																});
											}
										}, 'preIQCForm');

					} else if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor) {
						preIQCForm.isVendor = true;
						CallRestApi
								.getRest(
										'partcategories?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
										function(response) {
											preIQCForm.partCategories = response.data.data;
										}, 'preIQCForm');
						CallRestApi
								.getRest(
										'distributors?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
										function(response) {
											preIQCForm.distributors = response.data.data;
										}, 'preIQCForm');
					} else if (UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorLuminous) {
						preIQCForm.isPart = true;
						CallRestApi
								.getRest(
										'parts?type=IQC&start=0&length=100&columns[0][data]=number&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
										function(response) {
											preIQCForm.parts = response.data.data;
										}, 'preIQCForm');
						CallRestApi
								.getRest(
										'partcategories?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
										function(response) {
											preIQCForm.partCategories = response.data.data;
										}, 'preIQCForm');
						CallRestApi
								.getRest(
										'manufactures?start=0&length=3000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
										function(response) {
											preIQCForm.manufactures = response.data.data;
											angular
													.forEach(
															preIQCForm.manufactures,
															function(value,
																	index) {
																if (value.vendorCode)
																	value.name += ' - '
																			+ value.vendorCode;
															});
										}, 'preIQCForm');
						CallRestApi
								.getRest(
										'manufacturingparts?start=0&length=100&columns[0][data]=number&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
										function(response) {
											preIQCForm.manufacturingParts = response.data.data;
										}, 'preIQCForm');

						CallRestApi
								.getRest(
										'distributors?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
										function(response) {
											preIQCForm.distributors = response.data.data;
											if (preIQCForm.spotBuy) {
												angular
														.forEach(
																preIQCForm.distributors,
																function(value,
																		index) {
																	if (value.id === preIQCForm.spotBuy.spotBuyRequest.distributor.id)
																		value.ticked = true;
																});
											}
										}, 'preIQCForm');
					}

					var type = (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous || UtilsService
							.getEnvironmentType() === ENVIRONMENT_TYPE.vendor) ? preIQCForm.formData.type
							: 'IQC';
					if (type === 'IQC'
							&& UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous) {
						CallRestApi
								.getRest(
										'materialgroups?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
										function(response) {
											preIQCForm.materialGroups = response.data.data;
											if (preIQCForm.materialGroups.length === 1) {
												preIQCForm.materialGroup = preIQCForm.materialGroups[0];
												preIQCForm
														.onMaterialGroupChange();
											}
										}, 'preIQCForm');
					} else {
						CallRestApi
								.getRest(
										'spotbuysubcategories?type='
												+ type
												+ '&start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
										function(response) {
											preIQCForm.spotBuySubCategories = response.data.data;
											angular
													.forEach(
															preIQCForm.spotBuySubCategories,
															function(value,
																	index) {
																if (value.modelNumber)
																	value.name += ' - '
																			+ value.modelNumber;
																if (preIQCForm.spotBuy
																		&& preIQCForm.spotBuy.spotBuySubCategory) {
																	if (value.id === preIQCForm.spotBuy.spotBuySubCategory.id)
																		value.ticked = true;
																}
															});
											if (preIQCForm.spotBuySubCategories.length === 1) {
												preIQCForm.formData.spotBuySubCategory = {
													id : preIQCForm.spotBuySubCategories[0].id
												};
												preIQCForm.isCategory = true;
											} else {
												preIQCForm.isCategory = true;
											}
										}, 'preIQCForm');
					}

					CallRestApi
							.getRest(
									'appusers/'
											+ UtilsService.getCurrentUser().id,
									function(response) {
										angular
												.forEach(
														response.data.supervisors,
														function(value, index) {

															CallRestApi
																	.getRest(
																			'distributors?getBySupplier&start=0&length=1000&supplierId='
																					+ value.id,
																			function(
																					response) {
																				preIQCForm.suppliers = response.data;
																				if (preIQCForm.suppliers.length > 0) {
																					angular
																							.forEach(
																									preIQCForm.suppliers,
																									function(
																											value,
																											index) {
																										if (value.id) {
																											found = true;
																											value.ticked = true;
																											preIQCForm.selectedDistributors = value;
																										} else {
																											value.id;
																										}
																									});

																					if (preIQCForm.suppliers.length === 1)
																						preIQCForm.formData.spotBuyRequest.distributor = {
																							id : preIQCForm.suppliers[0].id
																						};
																				} else {
																					CallRestApi
																							.getRest(
																									'distributors?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
																									function(
																											response) {
																										preIQCForm.suppliers = response.data.data;
																										if (preIQCForm.spotBuy) {
																											angular
																													.forEach(
																															preIQCForm.distributors,
																															function(
																																	value,
																																	index) {
																																if (value.id === preIQCForm.spotBuy.spotBuyRequest.distributor.id)
																																	value.ticked = true;
																															});
																										}
																									},
																									'preIQCForm');
																				}

																				isSupplierSupervisor = true;
																			},
																			'preIQCForm');

														});

									}, 'preIQCForm');

					preIQCForm.onMaterialGroupChange = function() {
						if (preIQCForm.materialGroup) {
							CallRestApi
									.getRest(
											'spotbuysubcategories?type='
													+ type
													+ '&getByMaterialGroup&start=0&length=1000&materialGroupId='
													+ preIQCForm.materialGroup.id,
											function(response) {
												preIQCForm.spotBuySubCategories = response.data;
												angular
														.forEach(
																preIQCForm.spotBuySubCategories,
																function(value,
																		index) {
																	if (value.modelNumber)
																		value.name += ' - '
																				+ value.modelNumber;
																	if (preIQCForm.spotBuy
																			&& preIQCForm.spotBuy.spotBuySubCategory) {
																		if (value.id === preIQCForm.spotBuy.spotBuySubCategory.id)
																			value.ticked = true;
																	}
																});
											}, 'preIQCForm');
							preIQCForm.formData.spotBuySubCategory = null;
						}
					}

					preIQCForm.submitt = function() {
						CallRestApi
								.putRest(
										'iqcs?operation=preSpotBuy',
										preIQCForm.formData,
										function(response) {
											preIQCForm.formData.id = response.data.id;
											if (response.data.formId
													&& !preIQCForm.formData.status) {
												$scope.formId = response.data.formId;
												$scope.checklistId = response.data.checklistId;
												$scope.spotBuyId = response.data.id;
												$scope.sampleInspectionId = response.data.sampleInspectionId;
												$rootScope.errors = [];
												ngDialog
														.open({
															templateUrl : 'src/solidus/iqc/tmpl/fill-form.html',
															controller : 'FillFormFormCtrl',
															controllerAs : 'fillFormForm',
															scope : $scope
														});
											} else {
												var url = '/iqcs/'
														+ response.data.checklistId
														+ '/'
														+ response.data.id;
												if (response.data.sampleInspectionId)
													url += '/'
															+ response.data.sampleInspectionId;
												$location.path(url);
											}
										}, null, 'preIQCForm');
					}

					preIQCForm.partClick = function(data) {
						if (data.id) {
							angular.forEach(preIQCForm.parts, function(value,
									index) {
								if (value.id === data.id)
									value.ticked = true;
								else
									value.ticked = false;
							});
							preIQCForm.formData.spotBuyRequest.part = {
								id : data.id
							};
							preIQCForm.selectedPart = data;
						}
					}
					preIQCForm.partReset = function() {
						preIQCForm.formData.spotBuyRequest.part = null;
						preIQCForm.selectedPart = null;
					}

					var searchedPart = '';
					preIQCForm.partSearchChange = function(data) {

						if (data.keyword === searchedPart)
							return;
						searchedPart = data.keyword;

						var existingParts = preIQCForm.parts;
						CallRestApi
								.getRest(
										'parts?type=IQC&start=0&length=100&columns[0][data]=number&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]='
												+ data.keyword
												+ '&order[0][column]=0&order[0][dir]=asc',
										function(response) {
											var newParts = response.data.data;
											angular
													.forEach(
															newParts,
															function(newPart,
																	index) {
																var found = false;
																angular
																		.forEach(
																				existingParts,
																				function(
																						value,
																						index) {
																					if (!found
																							&& newPart.id === value.id)
																						found = true;
																				});
																if (!found)
																	existingParts
																			.push(newPart);
															});
											preIQCForm.parts = angular
													.copy(existingParts);
										}, 'preIQCForm');
					}

					preIQCForm.mpnClick = function(data) {
						if (data.id) {
							angular.forEach(preIQCForm.manufacturingParts,
									function(value, index) {
										if (value.id === data.id)
											value.ticked = true;
										else
											value.ticked = false;
									});
							preIQCForm.formData.spotBuyRequest.manufacturingPart = {
								id : data.id,
								number : data.number
							};
						}
					}
					preIQCForm.mpnReset = function() {
						preIQCForm.formData.spotBuyRequest.manufacturingPart = null;
					}

					var searchedMpn = '';
					preIQCForm.mpnSearchChange = function(data) {

						if (data.keyword === searchedMpn)
							return;
						searchedMpn = data.keyword;

						var existingMpns = preIQCForm.manufacturingParts;
						CallRestApi
								.getRest(
										'manufacturingparts?start=0&length=100&columns[0][data]=number&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]='
												+ data.keyword
												+ '&order[0][column]=0&order[0][dir]=asc',
										function(response) {
											var newMpns = response.data.data;
											angular
													.forEach(
															newMpns,
															function(newMpn,
																	index) {
																var found = false;
																angular
																		.forEach(
																				existingMpns,
																				function(
																						value,
																						index) {
																					if (!found
																							&& newMpn.id === value.id)
																						found = true;
																				});
																if (!found)
																	existingMpns
																			.push(newMpn);
															});
											preIQCForm.manufacturingParts = angular
													.copy(existingMpns);
										}, 'preIQCForm');
					}

					preIQCForm.itemClick = function(data) {
						if (data.id) {
							angular.forEach(preIQCForm.items, function(value,
									index) {
								if (value.id === data.id)
									value.ticked = true;
								else
									value.ticked = false;
							});
							preIQCForm.formData.spotBuyRequest.item = {
								id : data.id
							};
							preIQCForm.formData.spotBuyRequest.partCategory = data.partCategory;
							preIQCForm.formData.spotBuyRequest.productRating = data.productRating;
							preIQCForm.formData.spotBuyRequest.commodity = data.commodity;
							preIQCForm.formData.spotBuyRequest.productLine = data.productLine;
							preIQCForm.formData.spotBuyRequest.manufacturingPart = data.manufacturingPart;
							preIQCForm.formData.spotBuyRequest.manufacture = data.manufacture;
							preIQCForm.selectedItem = data;
						}
					}
					preIQCForm.itemReset = function() {
						preIQCForm.formData.spotBuyRequest.item = null;
						preIQCForm.formData.spotBuyRequest.partCategory = null;
						preIQCForm.formData.spotBuyRequest.productRating = null;
						preIQCForm.formData.spotBuyRequest.commodity = null;
						preIQCForm.formData.spotBuyRequest.productLine = null;
						preIQCForm.formData.spotBuyRequest.manufacturingPart = null;
						preIQCForm.formData.spotBuyRequest.manufacture = null;
						preIQCForm.selectedItem = null;
					}

					var searchedItem = '';
					preIQCForm.itemSearchChange = function(data) {

						if (data.keyword === searchedItem)
							return;
						searchedItem = data.keyword;

						var existingItems = preIQCForm.items;
						CallRestApi
								.getRest(
										'items?start=0&length=100&columns[0][data]=number&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]='
												+ data.keyword
												+ '&order[0][column]=0&order[0][dir]=asc',
										function(response) {
											var newItems = response.data.data;
											angular
													.forEach(
															newItems,
															function(newItem,
																	index) {
																var found = false;
																angular
																		.forEach(
																				existingItems,
																				function(
																						value,
																						index) {
																					if (!found
																							&& newItem.id === value.id)
																						found = true;
																				});
																if (!found)
																	existingItems
																			.push(newItem);
															});
											preIQCForm.items = angular
													.copy(existingItems);
										}, 'preIQCForm');
					}

					preIQCForm.distributorClick = function(data) {
						if (data.id) {
							angular.forEach(preIQCForm.distributors, function(
									value, index) {
								if (value.id === data.id)
									value.ticked = true;
								else
									value.ticked = false;
							});
							preIQCForm.formData.spotBuyRequest.distributor = {
								id : data.id
							};
						}
					}
					preIQCForm.distributorReset = function() {
						preIQCForm.formData.spotBuyRequest.distributor = null;
					}

					preIQCForm.categoryClick = function(data) {
						if (data.id) {
							angular.forEach(preIQCForm.spotBuySubCategories,
									function(value, index) {
										if (value.id === data.id)
											value.ticked = true;
										else
											value.ticked = false;
									});
							preIQCForm.formData.spotBuySubCategory = {
								id : data.id
							};
						}
					}
					preIQCForm.categoryReset = function() {
						preIQCForm.formData.spotBuySubCategory = null;
					}

					preIQCForm.onLotQuantityBlur = function() {
						if ((UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv
								|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries
								|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo || UtilsService
								.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
								&& preIQCForm.formData.receivedQuantity > 0
								&& preIQCForm.formData.inspectionCriteria != null) {
							if (preIQCForm.formData.inspectionCriteria === '100%')
								preIQCForm.formData.sampleQuantity = preIQCForm.formData.receivedQuantity;
							else if (preIQCForm.formData.inspectionCriteria === 'One Per Lot')
								preIQCForm.formData.sampleQuantity = 1;
							else if (preIQCForm.formData.inspectionCriteria === '2% Per Lot')
								preIQCForm.formData.sampleQuantity = preIQCForm.formData.receivedQuantity < 50 ? 1
										: Math
												.round(2 * preIQCForm.formData.receivedQuantity / 100);
							else if (preIQCForm.formData.inspectionCriteria === 'As Per Sampling'
									&& preIQCForm.formData.spotBuySubCategory != null)
								setDynamicSampleSize();
							else
								preIQCForm.formData.sampleQuantity = null;
						} else if ((UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous || UtilsService
								.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
								&& preIQCForm.formData.receivedQuantity > 0) {
							setDynamicSampleSize();
						} else
							preIQCForm.formData.sampleQuantity = null;
					}
					preIQCForm.onInspectionCriteriaChange = function() {
						if ((UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv
								|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries
								|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo || UtilsService
								.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
								&& preIQCForm.formData.receivedQuantity > 0
								&& preIQCForm.formData.inspectionCriteria != null) {
							if (preIQCForm.formData.inspectionCriteria === '100%')
								preIQCForm.formData.sampleQuantity = preIQCForm.formData.receivedQuantity;
							else if (preIQCForm.formData.inspectionCriteria === 'One Per Lot')
								preIQCForm.formData.sampleQuantity = 1;
							else if (preIQCForm.formData.inspectionCriteria === '2% Per Lot')
								preIQCForm.formData.sampleQuantity = preIQCForm.formData.receivedQuantity < 50 ? 1
										: Math
												.round(2 * preIQCForm.formData.receivedQuantity / 100);
							else if (preIQCForm.formData.inspectionCriteria === 'As Per Sampling'
									&& preIQCForm.formData.spotBuySubCategory != null)
								setDynamicSampleSize();
							else
								preIQCForm.formData.sampleQuantity = null;
						} else
							preIQCForm.formData.sampleQuantity = null;
					}
					preIQCForm.onCategoryChange = function() {
						if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous
								|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
							return;
						if ((UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv
								|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService
								.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo)
								&& preIQCForm.formData.receivedQuantity > 0
								&& preIQCForm.formData.inspectionCriteria === 'As Per Sampling')
							setDynamicSampleSize();
						else
							preIQCForm.formData.sampleQuantity = null;
					}
					function setDynamicSampleSize() {
						var url = 'samplingplans?';
						if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) {
							url += 'getByLotQuantity';
						} else if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous) {
							if ($location.path().toLowerCase().includes('iqcs')) {
								url = 'samplingplansiqc?';
								url += 'getByLotQuantity';
							} else {
								url += 'getByLotQuantity';
							}
						} else {
							url += 'getByLotQuantityAndSubCategory&subCategoryId='
									+ preIQCForm.formData.spotBuySubCategory.id;
						}
						url += '&lotQuantity='
								+ preIQCForm.formData.receivedQuantity
								+ '&start=0&length=1';
						CallRestApi
								.getRest(
										url,
										function(response) {
											if (response.data)
												preIQCForm.formData.sampleQuantity = response.data.sampleSize;
											else
												preIQCForm.formData.sampleQuantity = null;
										}, 'preIQCForm');
					}

				});
