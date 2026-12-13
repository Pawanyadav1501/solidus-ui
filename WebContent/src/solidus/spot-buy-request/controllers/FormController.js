angular
	.module('Solidus.SpotBuyRequest')
	.controller(
		'SpotBuyRequestFormCtrl',
		function($rootScope, $scope, CallRestApi, $location, BASE_URL,
			ngDialog, $routeParams) {

			var spotBuyRequestForm = this;

			spotBuyRequestForm.formData = {
				currency: 'INR'
			};
			spotBuyRequestForm.productNames = [{
				value: '3PH',
				label: '3PH'
			}, {
				value: 'SOLAR',
				label: 'SOLAR'
			}, {
				value: 'PDU',
				label: 'PDU'
			}, {
				value: 'COOLING',
				label: 'COOLING'
			}, {
				value: 'DRIVES',
				label: 'DRIVES'
			}, {
				value: 'UNIFLAIR',
				label: 'UNIFLAIR'
			}, {
				value: 'SERVICE PARTS',
				label: 'SERVICE PARTS'
			}, {
				value: 'T & E HBN',
				label: 'T & E HBN'
			}, {
				value: 'CRONOS',
				label: 'CRONOS'
			}, {
				value: 'P1 Project',
				label: 'P1 Project'
			}];
			spotBuyRequestForm.spotBuyReasons = [{
				value: 'Stock mismatch',
				label: 'Stock mismatch'
			}, {
				value: 'Lead time increased',
				label: 'Lead time increased'
			}, {
				value: 'EOL Part',
				label: 'EOL Part'
			}, {
				value: 'Supplier NBD not alligned',
				label: 'Supplier NBD not alligned'
			}, {
				value: 'Spike in demand',
				label: 'Spike in demand'
			}, {
				value: 'Under Global allocation',
				label: 'Under Global allocation'
			}, {
				value: 'PO not booked',
				label: 'PO not booked'
			}, {
				value: 'PO Mismatch',
				label: 'PO Mismatch'
			}, {
				value: 'Price Issue',
				label: 'Price Issue'
			}, {
				value: 'To cover sea shipment Gap',
				label: 'To cover sea shipment Gap'
			}, {
				value: 'New Project parts',
				label: 'New Project parts'
			}, {
				value: 'SOB Changed',
				label: 'SOB Changed'
			}, {
				value: 'MOQ/SPQ Issue',
				label: 'MOQ/SPQ Issue'
			}, {
				value: 'Short LT Order',
				label: 'Short LT Order'
			}, {
				value: 'No SR',
				label: 'No SR'
			}, {
				value: 'Alternate Part',
				label: 'Alternate Part'
			}, {
				value: 'OTHER',
				label: 'OTHER'
			}];
			spotBuyRequestForm.parts = [];
			spotBuyRequestForm.manufactures = [];
			spotBuyRequestForm.manufacturingParts = [];
			spotBuyRequestForm.distributors = [];
			spotBuyRequestForm.isReviewed = false;
			spotBuyRequestForm.isMpnRemark = false;
			spotBuyRequestForm.teamMembers = [];

			if ($routeParams.spotBuyRequestId) {
				CallRestApi
					.getRest(
						'spotbuyrequests/'
						+ $routeParams.spotBuyRequestId,
						function(response) {

							spotBuyRequestForm.formData = response.data;

							if (spotBuyRequestForm.formData.supplierMpn) {
								if (spotBuyRequestForm.formData.supplierMpn
									.toUpperCase() != spotBuyRequestForm.formData.manufacturingPart.number
										.toUpperCase())
									spotBuyRequestForm.isMpnRemark = true;
							}

							CallRestApi
								.getRest(
									'parts?type=SPOT_BUY&start=0&length=100&columns[0][data]=number&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
									function(response) {

										spotBuyRequestForm.parts = response.data.data;

										CallRestApi
											.getRest(
												'parts?type=SPOT_BUY&start=0&length=100&columns[0][data]=number&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]='
												+ spotBuyRequestForm.formData.part.number
												+ '&order[0][column]=0&order[0][dir]=asc',
												function(
													response) {
													var newParts = response.data.data;
													angular
														.forEach(
															newParts,
															function(
																newPart,
																index) {
																var found = false;
																angular
																	.forEach(
																		spotBuyRequestForm.parts,
																		function(
																			value,
																			index) {
																			if (!found
																				&& newPart.id === value.id)
																				found = true;
																		});
																if (!found)
																	spotBuyRequestForm.parts
																		.push(newPart);
															});

													var found = false;
													angular
														.forEach(
															spotBuyRequestForm.parts,
															function(
																value,
																index) {
																if (value.id === spotBuyRequestForm.formData.part.id) {
																	found = true;
																	value.ticked = true;

																	spotBuyRequestForm.selectedPart = value;
																	spotBuyRequestForm.formData.commodity = value.commodity;
																	spotBuyRequestForm.formData.partCategory = value.partCategory;
																}
															});
													if (!found) {
														spotBuyRequestForm.formData.part = null;
														spotBuyRequestForm.formData.commodity = null;
														spotBuyRequestForm.formData.partCategory = null;

													}

												},
												'spotBuyRequestForm');
									},
									'spotBuyRequestForm');

							CallRestApi
								.getRest(
									'manufactures?start=0&length=3000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
									function(response) {
										spotBuyRequestForm.manufactures = response.data.data;
										var found = false;
										angular
											.forEach(
												spotBuyRequestForm.manufactures,
												function(
													value,
													index) {
													if (value.id === spotBuyRequestForm.formData.manufacture.id)
														found = true;
												});
										if (!found)
											spotBuyRequestForm.formData.manufacture = null;
									},
									'spotBuyRequestForm');
							CallRestApi
								.getRest(
									'manufacturingparts?start=0&length=5000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
									function(response) {
										spotBuyRequestForm.manufacturingParts = response.data.data;
										var found = false;
										angular
											.forEach(
												spotBuyRequestForm.manufacturingParts,
												function(
													value,
													index) {
													if (value.id === spotBuyRequestForm.formData.manufacturingPart.id) {
														found = true;
														value.ticked = true;
													}
												});
										if (!found)
											spotBuyRequestForm.formData.manufacturingPart = null;
									},
									'spotBuyRequestForm');
							CallRestApi
								.getRest(
									'distributors?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
									function(response) {
										spotBuyRequestForm.distributors = response.data.data;
										var found = false;
										angular
											.forEach(
												spotBuyRequestForm.distributors,
												function(
													value,
													index) {
													if (value.id === spotBuyRequestForm.formData.distributor.id)
														found = true;
												});
										if (!found)
											spotBuyRequestForm.formData.distributor = null;
									},
									'spotBuyRequestForm');
						}, 'spotBuyRequestForm');
			} else {
				CallRestApi
					.getRest(
						'parts?type=SPOT_BUY&start=0&length=100&columns[0][data]=number&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
						function(response) {
							spotBuyRequestForm.parts = response.data.data;
						}, 'spotBuyRequestForm');
				CallRestApi
					.getRest(
						'manufactures?start=0&length=3000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
						function(response) {
							spotBuyRequestForm.manufactures = response.data.data;
							angular
								.forEach(
									spotBuyRequestForm.manufactures,
									function(value,
										index) {
										if (value.vendorCode)
											value.name += ' - '
												+ value.vendorCode;
									});
						}, 'spotBuyRequestForm');
				CallRestApi
					.getRest(
						'manufacturingparts?start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
						function(response) {
							spotBuyRequestForm.manufacturingParts = response.data.data;
						}, 'spotBuyRequestForm');
				CallRestApi
					.getRest(
						'distributors?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',
						function(response) {
							spotBuyRequestForm.distributors = response.data.data;
						}, 'spotBuyRequestForm');
			}
			CallRestApi
				.getRest(
					'spotbuyteams?getByTypeAndLevel&type=SPOT_BUY_REQUEST_TEAM&level=LEVEL_1&start=0&length=100',
					function(response) {
						if (response.data !== null) {
							spotBuyRequestForm.teamMembers = response.data.members;
							angular
								.forEach(
									spotBuyRequestForm.teamMembers,
									function(member,
										index) {
										member.name = member.firstName
											+ ' '
											+ member.lastName
											+ ' ('
											+ member.userName
											+ ')';
									});
						}
					}, 'spotBuyRequestForm');

			spotBuyRequestForm.submit = function() {
				if (!spotBuyRequestForm.isReviewed) {
					bootbox
						.confirm({
							message: "Please check once that all values are filled correctly ?",
							title: 'Review',
							callback: function(data) {
								if (data) {
									spotBuyRequestForm.isReviewed = true;
								}
							}
						});
					return;
				}

				if (spotBuyRequestForm.formData.id) {
					CallRestApi.putRest('spotbuyrequests',
						spotBuyRequestForm.formData, function(
							response) {
						var url = "/spotbuyrequests";
						$location.path(url);
					}, null, 'spotBuyRequestForm');
				} else {
					CallRestApi.postRest('spotbuyrequests',
						spotBuyRequestForm.formData, function(
							response) {
						var url = "/spotbuyrequests";
						$location.path(url);
					}, 'spotBuyRequestForm');
				}
			}

			spotBuyRequestForm.partClick = function(data) {
				if (data.id) {
					angular.forEach(spotBuyRequestForm.parts, function(
						value, index) {
						if (value.id === data.id)
							value.ticked = true;
						else
							value.ticked = false;
					});
					spotBuyRequestForm.formData.part = {
						id: data.id
					};
					spotBuyRequestForm.selectedPart = data;
					spotBuyRequestForm.formData.commodity = data.commodity;
					spotBuyRequestForm.formData.partCategory = data.partCategory;
				}
			}
			spotBuyRequestForm.partReset = function() {
				spotBuyRequestForm.formData.part = null;
				spotBuyRequestForm.selectedPart = null;
				spotBuyRequestForm.formData.commodity = null;
				spotBuyRequestForm.formData.partCategory = null;
			}

			var searchedPart = '';
			spotBuyRequestForm.partSearchChange = function(data) {

				if (data.keyword === searchedPart)
					return;
				searchedPart = data.keyword;

				var existingParts = spotBuyRequestForm.parts;
				CallRestApi
					.getRest(
						'parts?type=SPOT_BUY&start=0&length=100&columns[0][data]=number&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]='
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
							spotBuyRequestForm.parts = angular
								.copy(existingParts);
						}, 'spotBuyRequestForm');
			}

			spotBuyRequestForm.mpnClick = function(data) {
				if (data.id) {
					angular.forEach(
						spotBuyRequestForm.manufacturingParts,
						function(value, index) {
							if (value.id === data.id)
								value.ticked = true;
							else
								value.ticked = false;
						});
					spotBuyRequestForm.formData.manufacturingPart = {
						id: data.id,
						number: data.number
					};
					if (spotBuyRequestForm.formData.supplierMpn) {
						if (spotBuyRequestForm.formData.supplierMpn
							.toUpperCase() != data.number
								.toUpperCase()
							&& !spotBuyRequestForm.isMpnRemark)
							spotBuyRequestForm.isMpnRemark = true;
						else if (spotBuyRequestForm.formData.supplierMpn
							.toUpperCase() == data.number
								.toUpperCase()
							&& spotBuyRequestForm.isMpnRemark) {
							spotBuyRequestForm.isMpnRemark = false;
							spotBuyRequestForm.formData.mpnRemark = null;
						}
					}
				}
			}
			spotBuyRequestForm.mpnReset = function() {
				spotBuyRequestForm.formData.manufacturingPart = null;
				if (spotBuyRequestForm.isMpnRemark) {
					spotBuyRequestForm.isMpnRemark = false;
					spotBuyRequestForm.formData.mpnRemark = null;
				}
			}

			var searchedManufacturingPart = '';
			spotBuyRequestForm.mpnSearchChange = function(data) {

				if (data.keyword === searchedManufacturingPart)
					return;
				searchedManufacturingPart = data.keyword;

				var existingManufacturingParts = spotBuyRequestForm.manufacturingParts;
				CallRestApi
					.getRest(
						'manufacturingparts?start=0&length=100&columns[0][data]=number&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]='
						+ data.keyword
						+ '&order[0][column]=0&order[0][dir]=asc',
						function(response) {
							var newManufacturingParts = response.data.data;
							angular
								.forEach(
									newManufacturingParts,
									function(
										newManufacturingPart,
										index) {
										var found = false;
										angular
											.forEach(
												existingManufacturingParts,
												function(
													value,
													index) {
													if (!found
														&& newManufacturingPart.id === value.id)
														found = true;
												});
										if (!found)
											existingManufacturingParts
												.push(newManufacturingPart);
									});
							spotBuyRequestForm.manufacturingParts = angular
								.copy(existingManufacturingParts);
						}, 'spotBuyRequestForm');
			}

			spotBuyRequestForm.toUppercaseKeyPress = function(event) {
				var keyCode = (event.keyCode ? event.keyCode
					: event.which);
				if ((keyCode >= 97) && (keyCode <= 122)) {
					if (!event.ctrlKey && !event.metaKey
						&& !event.altKey) {
						var newChar = keyCode - 32;
						var start = event.target.selectionStart;
						var end = event.target.selectionEnd;
						spotBuyRequestForm.formData.lotCode = event.target.value
							.substring(0, start)
							+ String.fromCharCode(newChar)
							+ event.target.value.substring(end);
						event.target.setSelectionRange(start + 1,
							start + 1);
						event.preventDefault();
					}
				}
			}

			spotBuyRequestForm.onSupplierMpnKeyUp = function() {
				if (spotBuyRequestForm.formData.supplierMpn) {
					if (spotBuyRequestForm.formData.manufacturingPart) {
						if (spotBuyRequestForm.formData.supplierMpn
							.toUpperCase() != spotBuyRequestForm.formData.manufacturingPart.number
								.toUpperCase()
							&& !spotBuyRequestForm.isMpnRemark)
							spotBuyRequestForm.isMpnRemark = true;
						else if (spotBuyRequestForm.formData.supplierMpn
							.toUpperCase() == spotBuyRequestForm.formData.manufacturingPart.number
								.toUpperCase()
							&& spotBuyRequestForm.isMpnRemark) {
							spotBuyRequestForm.isMpnRemark = false;
							spotBuyRequestForm.formData.mpnRemark = null;
						}
					}
				} else if (spotBuyRequestForm.isMpnRemark) {
					spotBuyRequestForm.isMpnRemark = false;
					spotBuyRequestForm.formData.mpnRemark = null;
				}

			}

			$scope.uploadImage = function(index) {
				var file = $scope.attachment;
				var fd = new FormData();
				fd.append('file', file);
				$rootScope.errors = [];
				CallRestApi
					.postRestFile(
						'files/file',
						fd,
						function(response) {
							spotBuyRequestForm.formData.mpnPath = response.data.filePath;
						}, 'spotBuyRequestForm');
			}

		});
