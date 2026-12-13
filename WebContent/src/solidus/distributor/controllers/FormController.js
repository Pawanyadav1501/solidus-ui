angular
		.module('Solidus.Distributor')
		.controller(
				'DistributorFormCtrl',
				function($rootScope, $scope, CallRestApi, ngDialog,
						UtilsService, ENVIRONMENT_TYPE) {

					var distributorForm = this;
					distributorForm.isVertiv = UtilsService
							.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv;
					distributorForm.isLegrand = UtilsService
							.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand;

					distributorForm.formData = {};
					distributorForm.suppliers = [];
					distributorForm.isUpdate = false;

					if ($scope.distributorId) {
						CallRestApi
								.getRest(
										'distributors/' + $scope.distributorId,
										function(response) {
											distributorForm.formData = response.data;

											if (distributorForm.formData.supplierSupervisor) {
												distributorForm.suppliers
														.push(distributorForm.formData.supplierSupervisor);
												angular
														.forEach(
																distributorForm.suppliers,
																function(value,
																		index) {
																	if (value.id)
																		value.ticked = true;
																	distributorForm.formData.supplierSupervisor = {
																		id : value.id
																	};
																});

												distributorForm.isUpdate = true;
											} else {
												CallRestApi
														.getRest(
																'appusers?getAllSupplierSupervisors&start=0&length=5000',
																function(
																		response) {
																	distributorForm.suppliers = response.data;
																},
																'distributorForm');
											}

										}, 'distributorForm');
					} else {
						CallRestApi
								.getRest(
										'appusers?getAllSupplierSupervisors&start=0&length=5000',
										function(response) {
											distributorForm.suppliers = response.data;
										}, 'distributorForm');
					}

					distributorForm.supplierReset = function() {
						distributorForm.formData.supplierSupervisor = null;
					}

					distributorForm.supplierClick = function(data) {
						if (data.id) {
							angular.forEach(distributorForm.suppliers,
									function(value, index) {
										if (value.id === data.id)
											value.ticked = true;
										else
											value.ticked = false;
									});
							distributorForm.formData.supplierSupervisor = {
								id : data.id
							};
						}
					}

					distributorForm.submit = function() {
						if ($scope.distributorId) {
							CallRestApi.putRest('distributors',
									distributorForm.formData,
									function(response) {
										ngDialog.close();
									}, null, 'distributorForm');
						} else {
							CallRestApi.postRest('distributors',
									distributorForm.formData,
									function(response) {
										ngDialog.close();
									}, 'distributorForm');
						}
					}
				});
