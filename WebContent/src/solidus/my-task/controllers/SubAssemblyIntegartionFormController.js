angular
		.module('Solidus.Mytask')
		.controller(
				'SubAssemblyIntegartionForm',
				function($rootScope, $scope, CallRestApi, $location, BASE_URL,
						ngDialog, $routeParams) {
					var subAssemblyIntegartionForm = this;
					subAssemblyIntegartionForm.subAssemblyIntegartion = {};
					$rootScope.successes = [];
					subAssemblyIntegartionForm.submitt = function() {
						$rootScope.successes = [];
						CallRestApi
								.putRest(
										'inspections?opertaion=subAssemblyIntegration',
										subAssemblyIntegartionForm.subAssemblyIntegartion,
										function(response) {
											/*
											 * var url="/premytasks";
											 * $location.path(url);
											 */
											$rootScope.successes
													.push('Sub assembly has been integrated successfully');
											subAssemblyIntegartionForm.subAssemblyIntegartion = {};
										}, null, 'subAssemblyIntegartionForm');
					}

					subAssemblyIntegartionForm.onKeyPress = function(event,
							nextControl) {
						var keycode = (event.keyCode ? event.keyCode
								: event.which);
						if (keycode == 13) {
							if (nextControl)
								$(nextControl).focus();
							else
								subAssemblyIntegartionForm.submitt();
							return false;
							event.stopPropagation();
						}
					}

					subAssemblyIntegartionForm.onParentModelNoKeyPress = function(
							event) {
						var keycode = (event.keyCode ? event.keyCode
								: event.which);
						var val = subAssemblyIntegartionForm.subAssemblyIntegartion.productModelNumber;
						if (keycode == 13) {
							if (val.includes("go2se.com")) {
								// https://www.go2se.com/ref=ACRD301S/SN=JK2315006967
								// /id=
								subAssemblyIntegartionForm.subAssemblyIntegartion.productModelNumber = val
										.substring(val.indexOf("ref=") + 4, val
												.indexOf("/SN"));
								if (val.includes("id")) {
									subAssemblyIntegartionForm.subAssemblyIntegartion.productSerialNumber = val
											.substring(val.indexOf("SN=") + 3,
													val.indexOf("/id"));
								} else {
									subAssemblyIntegartionForm.subAssemblyIntegartion.productSerialNumber = val
											.substring(val.indexOf("SN=") + 3,
													val.length);
								}
								$(".sub-assembly-model-no").focus();
								return false;
								event.stopPropagation();
							}
							$(".product-serial-no").focus();
							return false;
							event.stopPropagation();
						}
					}

					subAssemblyIntegartionForm.onChildModelNoKeyPress = function(
							event) {
						var keycode = (event.keyCode ? event.keyCode
								: event.which);
						var val = subAssemblyIntegartionForm.subAssemblyIntegartion.subAssemblyModelNumber;
						if (keycode == 13) {
							if (val.includes("go2se.com")) {
								// https://www.go2se.com/ref=ACRD301S/SN=JK2315006967
								// /id=
								subAssemblyIntegartionForm.subAssemblyIntegartion.subAssemblyModelNumber = val
										.substring(val.indexOf("ref=") + 4, val
												.indexOf("/SN"));
								if (val.includes("id")) {
									subAssemblyIntegartionForm.subAssemblyIntegartion.subAssemblySerialNumber = val
											.substring(val.indexOf("SN=") + 3,
													val.indexOf("/id"));
								} else {
									subAssemblyIntegartionForm.subAssemblyIntegartion.subAssemblySerialNumber = val
											.substring(val.indexOf("SN=") + 3,
													val.length);
								}
								$(".sub-assembly-serial-no").focus();
								subAssemblyIntegartionForm.submitt();
								return false;
								event.stopPropagation();
							}
							$(".sub-assembly-serial-no").focus();
							return false;
							event.stopPropagation();
						}
					}

				});
