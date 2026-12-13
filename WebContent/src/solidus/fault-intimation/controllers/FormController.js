angular
		.module('Solidus.FaultIntimation')
		.controller(
				'FaultIntimationRaiseFormCtrl',
				function($rootScope, $scope, CallRestApi, $location, ngDialog,
						UtilsService, USER_ROLE, ENVIRONMENT_TYPE) {

					var faultIntimationRaiseForm = this;

					faultIntimationRaiseForm.formData = {
						spotBuyRequest : {},
						faultIntimation : {
							faultIntimationDefects : [ {} ]
						}
					};
					faultIntimationRaiseForm.spotBuySubCategories = [];
					faultIntimationRaiseForm.distributors = [];
					faultIntimationRaiseForm.items = [];
					faultIntimationRaiseForm.faultIntimationAttachments = [ {} ];

					faultIntimationRaiseForm.actionTypes = [ {
						value : 'Return to Vendor',
						label : 'Return to Vendor'
					}, {
						value : 'Replacement',
						label : 'Replacement'
					}, {
						value : 'Rework by Supplier',
						label : 'Rework by Supplier'
					}, {
						value : 'Scrap',
						label : 'Scrap'
					}, {
						value : 'Move to E&O',
						label : 'Move to E&O'
					} ]
					if (UtilsService.getCurrentUserRole() === 'ROLE_SUPPORT_GROUP_USER') {
						faultIntimationRaiseForm.finTypes = [ {
							value : 'Inprocess',
							label : 'Inprocess'
						} ]
					} else {
						faultIntimationRaiseForm.finTypes = [ {
							value : 'Inprocess',
							label : 'Inprocess'
						}, {
							value : 'Supplier',
							label : 'Supplier'
						} ]
					}
					faultIntimationRaiseForm.formData.type = 'IQC_FIN';
					faultIntimationRaiseForm.appusers = [];
					faultIntimationRaiseForm.ccusers = [];
					faultIntimationRaiseForm.minDate = new Date();
					faultIntimationRaiseForm.severities = [ {
						value : 'High',
						label : 'High'
					}, {
						value : 'Moderate',
						label : 'Moderate'
					}, {
						value : 'Informative',
						label : 'Informative'
					} ]
					faultIntimationRaiseForm.faultTypes = [ {
						value : 'Process',
						label : 'Process'
					}, {
						value : 'Design',
						label : 'Design'
					}, {
						value : 'Supplier',
						label : 'Supplier'
					} ]
					faultIntimationRaiseForm.defects = [];

					CallRestApi
							.getRest(
									'items?start=0&length=100&columns[0][data]=number&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
									function(response) {
										faultIntimationRaiseForm.items = response.data.data;
									}, 'faultIntimationRaiseForm');

					CallRestApi
							.getRest(
									'distributors?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
									function(response) {
										faultIntimationRaiseForm.distributors = response.data.data;
										angular
												.forEach(
														faultIntimationRaiseForm.distributors,
														function(value, index) {
															if (value.supplierCode)
																value.name = value.name
																		+ '-'
																		+ value.supplierCode;
														});
									}, 'faultIntimationRaiseForm');

					CallRestApi
							.getRest(
									'spotbuysubcategories?type=IQC&start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
									function(response) {
										faultIntimationRaiseForm.spotBuySubCategories = response.data.data;
										if (faultIntimationRaiseForm.spotBuySubCategories.length === 1)
											faultIntimationRaiseForm.formData.spotBuySubCategory = faultIntimationRaiseForm.spotBuySubCategories[0];
									}, 'faultIntimationRaiseForm');

					CallRestApi
							.getRest(
									'faultintimationteams?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
									function(response) {
										faultIntimationRaiseForm.faultIntimationTeams = response.data.data;
									}, 'faultIntimationRaiseForm');

					CallRestApi
							.getRest(
									'appusers?get=allsupportgroupusers&start=0&length=5000',
									function(response) {
										angular
												.forEach(
														response.data.data,
														function(value, index) {
															value['name'] = value.firstName
																	+ ' '
																	+ value.lastName
																	+ '-'
																	+ value.userName;
															value.ticked = false;
															if (faultIntimationRaiseForm.formData.faultIntimation) {
																if (faultIntimationRaiseForm.formData.faultIntimation.members.length > 0) {
																	angular
																			.forEach(
																					faultIntimationRaiseForm.formData.faultIntimation.members,
																					function(
																							audience,
																							index) {
																						if (audience.id == value.id) {
																							value.ticked = true;
																						}
																					});
																}
															}
														});
										faultIntimationRaiseForm.ccusers = response.data.data;
									}, 'faultIntimationRaiseForm');

					CallRestApi
							.getRest(
									'appusers?get=allsupportgroupandsupervisors&start=0&length=1000',
									function(response) {
										angular
												.forEach(
														response.data.data,
														function(value, index) {
															value.name = value.firstName
																	+ ' '
																	+ value.lastName
																	+ '-'
																	+ value.userName;
															value.ticked = false;
														});
										faultIntimationRaiseForm.appusers = response.data.data;
									}, 'faultIntimationRaiseForm');

					faultIntimationRaiseForm.submitt = function() {
						CallRestApi.putRest('iqcs?operation=preSpotBuy',
								faultIntimationRaiseForm.formData, function(
										response) {
									var url = '/faultintimations';
									$location.path(url);
								}, null, 'faultIntimationRaiseForm');
					}

					faultIntimationRaiseForm.itemClick = function(data) {
						if (data.id) {
							angular.forEach(faultIntimationRaiseForm.items,
									function(value, index) {
										if (value.id === data.id)
											value.ticked = true;
										else
											value.ticked = false;
									});
							faultIntimationRaiseForm.formData.spotBuyRequest.item = {
								id : data.id
							};
							faultIntimationRaiseForm.formData.spotBuyRequest.partCategory = data.partCategory;
							faultIntimationRaiseForm.formData.spotBuyRequest.productRating = data.productRating;
							faultIntimationRaiseForm.formData.spotBuyRequest.commodity = data.commodity;
							faultIntimationRaiseForm.formData.spotBuyRequest.productLine = data.productLine;
							faultIntimationRaiseForm.selectedItem = data;
						}
					}
					faultIntimationRaiseForm.itemReset = function() {
						faultIntimationRaiseForm.formData.spotBuyRequest.item = null;
						faultIntimationRaiseForm.formData.spotBuyRequest.partCategory = null;
						faultIntimationRaiseForm.formData.spotBuyRequest.productRating = null;
						faultIntimationRaiseForm.formData.spotBuyRequest.commodity = null;
						faultIntimationRaiseForm.formData.spotBuyRequest.productLine = null;
						faultIntimationRaiseForm.selectedItem = null;
					}

					var searchedItem = '';
					faultIntimationRaiseForm.itemSearchChange = function(data) {

						if (data.keyword === searchedItem)
							return;
						searchedItem = data.keyword;

						var existingItems = faultIntimationRaiseForm.items;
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
											faultIntimationRaiseForm.items = angular
													.copy(existingItems);
										}, 'faultIntimationRaiseForm');
					}

					faultIntimationRaiseForm.onTypeChange = function() {
						faultIntimationRaiseForm.fReset();
					}

					if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) {
						CallRestApi
								.getRest(
										'spotbuydefects/foranswers?spotBuyType=IQC&start=0&length=100',
										function(response) {
											faultIntimationRaiseForm.defects = response.data;
										}, 'faultIntimationRaiseForm');
					}

					faultIntimationRaiseForm.onSpotBuySubCategoryChange = function() {
						if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) {
							return;
						}
						if (faultIntimationRaiseForm.formData.spotBuySubCategory.id) {
							CallRestApi
									.getRest(
											'spotbuydefects/foranswers?spotBuyType=IQC&spotBuySubCategoryId='
													+ faultIntimationRaiseForm.formData.spotBuySubCategory.id
													+ '&start=0&length=100',
											function(response) {
												faultIntimationRaiseForm.defects = response.data;
											}, 'faultIntimationRaiseForm');

						}
					}

					faultIntimationRaiseForm.addFaultIntimationDefects = function() {
						faultIntimationRaiseForm.formData.faultIntimation.faultIntimationDefects
								.push({});
					}

					faultIntimationRaiseForm.deleteFaultIntimationDefects = function(
							faultIntimationDefect) {

						var index = faultIntimationRaiseForm.formData.faultIntimation.faultIntimationDefects
								.indexOf(faultIntimationDefect);
						bootbox
								.confirm({
									message : "Are you sure you want to delete ?",
									title : 'Delete',
									callback : function(data) {
										if (data)
											faultIntimationRaiseForm.formData.faultIntimation.faultIntimationDefects
													.splice(index, 1);
									}
								});
					}

					faultIntimationRaiseForm.addFaultIntimationAttachments = function() {
						faultIntimationRaiseForm.faultIntimationAttachments
								.push({});
					}

					$scope.uploadImage = function(attachmentIndex) {
						var file = $scope.attachment;
						var fd = new FormData();
						fd.append('file', file);
						$rootScope.errors = [];
						CallRestApi
								.postRestFile(
										'files/file',
										fd,
										function(response) {
											faultIntimationRaiseForm.faultIntimationAttachments[attachmentIndex].attachment = response.data.filePath;
											faultIntimationRaiseForm.formData.faultIntimation.faultIntimationAttachments = faultIntimationRaiseForm.faultIntimationAttachments;
										}, 'faultIntimationRaiseForm');
					}

					faultIntimationRaiseForm.deleteFaultIntimationAttachments = function(
							attachment) {

						var index = faultIntimationRaiseForm.faultIntimationAttachments
								.indexOf(attachment);
						bootbox
								.confirm({
									message : "Are you sure you want to delete ?",
									title : 'Delete',
									callback : function(data) {
										if (data)
											faultIntimationRaiseForm.faultIntimationAttachments
													.splice(index, 1);
									}
								});
					}

					faultIntimationRaiseForm.fClick = function(data) {
						if (data.id) {
							angular
									.forEach(
											faultIntimationRaiseForm.appusers,
											function(value, index) {
												if (value.id === data.id) {
													value.ticked = true;
													faultIntimationRaiseForm.responsiblePersonEmail = value.email;
												} else
													value.ticked = false;
											});
							faultIntimationRaiseForm.formData.faultIntimation.responsiblePerson = {
								id : data.id
							};
						}
					}
					faultIntimationRaiseForm.fReset = function() {
						faultIntimationRaiseForm.formData.faultIntimation.responsiblePerson = null;
						angular.forEach(faultIntimationRaiseForm.appusers,
								function(value, index) {
									value.ticked = false;
								});
					}

					faultIntimationRaiseForm.distributorClick = function(data) {
						if (data.id) {
							angular
									.forEach(
											faultIntimationRaiseForm.distributors,
											function(value, index) {
												if (value.id === data.id) {
													value.ticked = true;
													faultIntimationRaiseForm.supplierGarEmail = value.garEmail;
													faultIntimationRaiseForm.supplierSiteName = value.siteName;
												} else
													value.ticked = false;
											});
							faultIntimationRaiseForm.formData.spotBuyRequest.distributor = {
								id : data.id
							};
							faultIntimationRaiseForm.formData.faultIntimation.distributor = {
								id : data.id
							};
						}
					}
					faultIntimationRaiseForm.distributorReset = function() {
						faultIntimationRaiseForm.formData.spotBuyRequest.distributor = null;
						faultIntimationRaiseForm.formData.faultIntimation.distributor = null;
						angular.forEach(faultIntimationRaiseForm.distributors,
								function(value, index) {
									value.ticked = false;
								});
					}

					faultIntimationRaiseForm.uploadImage = function(defectIndex) {
						$scope.defectIndex = defectIndex;
						$scope.faultIntimation = faultIntimationRaiseForm.formData.faultIntimation;
						$rootScope.errors = [];
						ngDialog
								.open({
									templateUrl : 'src/solidus/fault-intimation/tmpl/upload-image.html',
									controller : 'UploadFaultIntimationImageCtrl',
									controllerAs : 'uploadFaultIntimationImage',
									scope : $scope
								});
					}

				});
