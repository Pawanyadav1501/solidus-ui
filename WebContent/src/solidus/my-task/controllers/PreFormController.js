angular
		.module('Solidus.Mytask')
		.controller(
				'PreMyTaskFormCtrl',
				function($rootScope, $scope, CallRestApi, $location, ngDialog,
						$routeParams, UtilsService, ENVIRONMENT_TYPE) {
					var preMytaskForm = this;
					preMytaskForm.inspection = {};
					preMytaskForm.isSubmitDisabled = false;
					preMytaskForm.isJobOrderNumber = false;
					preMytaskForm.isCustomerName = false;
					preMytaskForm.isVendor = false;
					preMytaskForm.isVendorTitan = false;
					preMytaskForm.isVendorLuminous = false;
					preMytaskForm.isVendorLegrand = false;
					if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) {
						preMytaskForm.types = [ {
							value : 'INHOUSE',
							label : 'Inhouse'
						}, {
							value : 'SUPPLIER',
							label : 'Supplier'
						} ];
					} else {
						preMytaskForm.types = [ {
							value : 'INHOUSE',
							label : 'Inhouse'
						}, {
							value : 'SUB_CONTRACT',
							label : 'Sub Contract'
						} ];
					}
					preMytaskForm.instruments = [ {
						value : 'Digi Vertical indicator',
						label : 'Digi Vertical indicator'
					}, {
						value : 'Torque meter',
						label : 'Torque meter'
					} ];
					preMytaskForm.manufactures = [];
					preMytaskForm.products = [];
					preMytaskForm.assemblies = [];
					preMytaskForm.distributors = [];
					preMytaskForm.isUpdate = false;
					preMytaskForm.chooseModelNumber = false;

					if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.philippines)
						preMytaskForm.isJobOrderNumber = true;
					else if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vadodara)
						preMytaskForm.isCustomerName = true;
					else if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor)
						preMytaskForm.isVendor = true;
					else if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan)
						preMytaskForm.isVendorTitan = true;
					else if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous)
						preMytaskForm.isVendorLuminous = true;
					else if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
						preMytaskForm.isVendorLegrand = true;

					if (preMytaskForm.isVendorTitan
							|| preMytaskForm.isVendorLuminous) {
						CallRestApi
								.getRest(
										'manufactures?start=0&length=3000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
										function(response) {
											preMytaskForm.manufactures = response.data.data;
											angular
													.forEach(
															preMytaskForm.manufactures,
															function(value,
																	index) {
																if (value.vendorCode)
																	value.name += ' - '
																			+ value.vendorCode;
															});
										}, 'preMytaskForm');
					}
					if (preMytaskForm.isVendorLegrand) {
						CallRestApi
								.getRest(
										'distributors?start=0&length=3000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
										function(response) {
											preMytaskForm.distributors = response.data.data;
										}, 'preMytaskForm');
					}
					if (parseInt($routeParams.inspectionId)) {
						CallRestApi
								.getRest(
										'inspections/details/'
												+ parseInt($routeParams.inspectionId),
										function(response) {
											preMytaskForm.isUpdate = true;
											preMytaskForm.inspection.modelNumber = response.data.modelNumber;
											preMytaskForm.inspection.serialNumber = response.data.serialNumber;
											preMytaskForm.inspection.jobOrderNumber = response.data.jobOrderNumber;
											preMytaskForm.inspection.customerName = response.data.customerName;
											preMytaskForm.inspection.quantity = response.data.quantity;
											preMytaskForm.inspection.upsNumber = response.data.upsNumber;
											preMytaskForm.inspection.type = response.data.type;
											preMytaskForm.inspection.manufacture = response.data.manufacture;
											preMytaskForm.inspection.product = response.data.product;
											if (preMytaskForm.inspection.modelNumber
													&& preMytaskForm.inspection.serialNumber
													&& (!preMytaskForm.isJobOrderNumber || preMytaskForm.inspection.jobOrderNumber)
													&& (!preMytaskForm.isCustomerName || preMytaskForm.inspection.customerName)
													&& (!preMytaskForm.isVendor || (preMytaskForm.inspection.customerName
															&& preMytaskForm.inspection.quantity && preMytaskForm.inspection.upsNumber))
													&& (!preMytaskForm.isVendorTitan || (preMytaskForm.inspection.quantity
															&& preMytaskForm.inspection.type
															&& preMytaskForm.inspection.product && (preMytaskForm.inspection.type === 'INHOUSE' || preMytaskForm.inspection.manufacture))))
												preMytaskForm.submitt();
										}, 'preMytaskForm');
					}

					preMytaskForm.submitt = function() {
						preMytaskForm.isSubmitDisabled = true;
						CallRestApi
								.putRest(
										'inspections?opertaion=updateServialAndModelNumber',
										preMytaskForm.inspection,
										function(response) {
											var assemblyInspectionRound = null;
											var inspectionRound = null;
											if (response.data.assignInspectionRound) {
												assemblyInspectionRound = response.data.assignInspectionRound.id;
												if (response.data.assignInspectionRound.assemblyInspectionRound) {
													inspectionRound = response.data.assignInspectionRound.assemblyInspectionRound.inspectionRound.name;
												}
											}
											var stageInspectionId = null;
											if (response.data.stageInspection) {
												stageInspectionId = response.data.stageInspection.id;
											}
											var assemblyId = null
											if (response.data.assembly) {
												if (response.data.assembly.id) {
													assemblyId = response.data.assembly.id;
												}
											}
											if (response.data.assignAssemblies) {
												if (response.data.assignAssemblies.length > 0) {
													angular
															.forEach(
																	response.data.assignAssemblies,
																	function(
																			value,
																			index) {
																		value.name = value.product.name
																				+ ' | '
																				+ value.assembly.name;
																		if (value.stage) {
																			value.name += ' | '
																					+ value.stage.stageName;
																			if (value.stage.ordering)
																				value.name += ' - '
																						+ value.stage.ordering;
																		}
																		if (value.assemblyInspectionRound)
																			value.name += ' | '
																					+ value.assemblyInspectionRound.inspectionRound.name;
																	});

													$scope.assignAssemblies = response.data.assignAssemblies;
													delete preMytaskForm.inspection.assignAssembly;
													$scope.inspection = preMytaskForm.inspection;
													$rootScope.errors = [];
													ngDialog
															.open({
																templateUrl : 'src/solidus/my-task/tmpl/pre-inspection-choice.html',
																controller : 'PreInspectionChoiceFormCtrl',
																controllerAs : 'preInspectionChoiceForm',
																scope : $scope
															});
												} else {
													var url = "/mytask/"
															+ response.data.checkListId
															+ "/"
															+ response.data.inspectionId
															+ "/"
															+ stageInspectionId
															+ "/"
															+ assemblyInspectionRound
															+ "/" + assemblyId
															+ "/"
															+ inspectionRound;
													$location.path(url);
												}
											} else {
												var url = "/mytask/"
														+ response.data.checkListId
														+ "/"
														+ response.data.inspectionId
														+ "/"
														+ stageInspectionId
														+ "/"
														+ assemblyInspectionRound
														+ "/" + assemblyId
														+ "/" + inspectionRound;
												$location.path(url);
											}
											preMytaskForm.isSubmitDisabled = false;
										},
										function(response) {
											preMytaskForm.isSubmitDisabled = false;
										}, 'preMytaskForm');
					}

					preMytaskForm.onModelNoKeyPress = function(event) {
						var keycode = (event.keyCode ? event.keyCode
								: event.which);
						var val = preMytaskForm.inspection.modelNumber;
						if (keycode == 13) {
							if (val.includes("go2se.com")) {
								//https://www.go2se.com/ref=ACRD301S/SN=JK2315006967   /id=
								preMytaskForm.inspection.modelNumber = val
										.substring(val.indexOf("ref=") + 4, val
												.indexOf("/SN"));
								if (val.includes("id")) {
									preMytaskForm.inspection.serialNumber = val
											.substring(val.indexOf("SN=") + 3,
													val.indexOf("/id"));
								} else {
									preMytaskForm.inspection.serialNumber = val
											.substring(val.indexOf("SN=") + 3,
													val.length);
								}
								preMytaskForm.submitt();
								return false;
								event.stopPropagation();
							}
							$(".serial-no").focus();
							return false;
							event.stopPropagation();
						}
					}

					preMytaskForm.updateSection = function() {
						$rootScope.errors = [];
						if (preMytaskForm.chooseModelNumber) {
							preMytaskForm.fReset();
							if (preMytaskForm.products.length === 0) {
								CallRestApi
										.getRest(
												'products?start=0&length=5000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
												function(response) {
													angular
															.forEach(
																	response.data.data,
																	function(
																			value,
																			index) {
																		value.name += ' - '
																				+ value.drawingNumber;
																	});
													preMytaskForm.products = response.data.data;
												}, 'preMytaskForm');
							}
						}
					}

					preMytaskForm.onSerialNoKeyPress = function(event) {
						var keycode = (event.keyCode ? event.keyCode
								: event.which);
						if (keycode == 13) {
							$(".customer-name").focus();
							return false;
							event.stopPropagation();
						}
					}

					preMytaskForm.onCustomerNameKeyPress = function(event) {
						var keycode = (event.keyCode ? event.keyCode
								: event.which);
						if (keycode == 13) {
							preMytaskForm.submitt();
							return false;
							event.stopPropagation();
						}
					}

					preMytaskForm.fClick = function(data) {
						preMytaskForm.assemblies = [];
						preMytaskForm.inspection.modelNumber = null;
						if (data.id) {
							CallRestApi
									.getRest(
											'assemblies?getBy=product&productId='
													+ data.id
													+ '&start=0&length=100',
											function(response) {
												preMytaskForm.assemblies = response.data.data;
												angular
														.forEach(
																preMytaskForm.assemblies,
																function(value,
																		index) {
																	value.name = value.drawingNumber
																			+ " ("
																			+ value.name
																			+ ")";
																});
											}, 'preMytaskForm');
						}
					}

					preMytaskForm.fReset = function() {
						preMytaskForm.selectedProducts = [];
						preMytaskForm.assemblies = [];
						preMytaskForm.inspection.modelNumber = null;
						angular.forEach(preMytaskForm.products, function(value,
								index) {
							value.ticked = false;
						});
					}

				});
