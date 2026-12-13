angular
		.module('Solidus.AssignSpotBuy')
		.controller(
				'AssignSpotBuyFormCtrl',
				function($scope, ngDialog, $rootScope, CallRestApi, $location,
						$window, $routeParams, $route) {

					var assignSpotBuyForm = this;

					$rootScope.errors = [];
					assignSpotBuyForm.formData = {}
					assignSpotBuyForm.appusers = [];
					assignSpotBuyForm.inspectors = [];
					assignSpotBuyForm.spotBuySubCategories = [];
					assignSpotBuyForm.isUpdate = false;

					if ($scope.assignSpotBuyId) {
						CallRestApi
								.getRest(
										'appusers?get=allsupportgroupusers&start=0&length=8000',
										function(response) {
											angular
													.forEach(
															response.data.data,
															function(value,
																	index) {
																value.name = value.firstName
																		+ ' '
																		+ value.lastName
																		+ '-'
																		+ value.userName;
																value.ticked = false;
															});
											assignSpotBuyForm.appusers = response.data.data;

											CallRestApi
													.getRest(
															'assignspotbuys/'
																	+ $scope.assignSpotBuyId,
															function(response) {
																assignSpotBuyForm.formData = response.data;
																angular
																		.forEach(
																				assignSpotBuyForm.appusers,
																				function(
																						value,
																						index) {
																					angular
																							.forEach(
																									assignSpotBuyForm.formData.inspectors,
																									function(
																											inspector,
																											index) {
																										if (inspector.id == value.id) {
																											value.ticked = true;
																										}
																									});
																				});

																assignSpotBuyForm.spotBuySubCategories
																		.push(assignSpotBuyForm.formData.spotBuySubCategory);
																angular
																		.forEach(
																				assignSpotBuyForm.spotBuySubCategories,
																				function(
																						value,
																						index) {
																					if (value.modelNumber)
																						value.name += ' - '
																								+ value.modelNumber;
																					value.ticked = true;
																					assignSpotBuyForm.formData.spotBuySubCategory = {
																						id : value.id
																					};
																				});
																assignSpotBuyForm.isUpdate = true;
															},
															'assignSpotBuyForm');
										}, 'assignSpotBuyForm');
					} else {
						if ($scope.spotBuyType) {
							CallRestApi
									.getRest(
											'spotbuysubcategories?getForAssignSpotBuyByType&type='
													+ $scope.spotBuyType
													+ '&start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
											function(response) {
												assignSpotBuyForm.spotBuySubCategories = response.data;
												angular
														.forEach(
																assignSpotBuyForm.spotBuySubCategories,
																function(value,
																		index) {
																	if (value.modelNumber)
																		value.name += ' - '
																				+ value.modelNumber;
																});
												if (assignSpotBuyForm.spotBuySubCategories.length === 1)
													assignSpotBuyForm.formData.spotBuySubCategory = assignSpotBuyForm.spotBuySubCategories[0];
											}, 'assignSpotBuyForm');
						}

						CallRestApi
								.getRest(
										'appusers?get=allsupportgroupusers&start=0&length=8000',
										function(response) {
											angular
													.forEach(
															response.data.data,
															function(value,
																	index) {
																value.name = value.firstName
																		+ ' '
																		+ value.lastName
																		+ '-'
																		+ value.userName;
																value.ticked = false;
															});
											assignSpotBuyForm.appusers = response.data.data;
										}, 'assignSpotBuyForm');
					}

					assignSpotBuyForm.spotBuySubcategoryClick = function(data) {
						if (data.id) {
							angular.forEach(
									assignSpotBuyForm.spotBuySubCategories,
									function(value, index) {
										if (value.id === data.id)
											value.ticked = true;
										else
											value.ticked = false;
									});
							assignSpotBuyForm.formData.spotBuySubCategory = {
								id : data.id
							};
						}
					}
					assignSpotBuyForm.partReset = function() {
						assignSpotBuyForm.formData.spotBuySubCategory = null;
					}

					assignSpotBuyForm.save = function() {
						if ($scope.assignSpotBuyId) {
							CallRestApi.putRest('assignspotbuys',
									assignSpotBuyForm.formData, function(
											response) {
										ngDialog.close();
									}, null, 'assignSpotBuyForm');
						} else {
							var formData = {
								categories : assignSpotBuyForm.formData.categories,
								inspectors : assignSpotBuyForm.formData.inspectors
							};
							CallRestApi.postRest('assignspotbuys', formData,
									function(response) {
										ngDialog.close();
									}, 'assignSpotBuyForm');
						}
					}

					$scope.fOpen = function() {
					}

					$scope.fClose = function() {
					}

					$scope.fClick = function(data) {
					}

					$scope.fSelectAll = function() {
					}

					$scope.fSelectNone = function() {
					}

					$scope.fReset = function() {
					}

					$scope.fClear = function() {
					}

					$scope.fSearchChange = function(data) {
					}
				});
