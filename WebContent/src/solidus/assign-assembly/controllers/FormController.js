angular.module('Solidus.AssignAssembly').controller('AssignAssemblyFormCtrl',
	function ($scope, ngDialog, $rootScope, CallRestApi, $location, $window, $routeParams, $route) {
	
		var assignAssemblyForm = this;
		$rootScope.errors = [];
		assignAssemblyForm.assignAssembly = {}
		assignAssemblyForm.product = {}
		assignAssemblyForm.isSubmitDisabled = false;
		assignAssemblyForm.appusers = [];
		assignAssemblyForm.inspectors = [];
		assignAssemblyForm.products = [];
		assignAssemblyForm.assemblies = [];
		assignAssemblyForm.isUpdate = false;
		assignAssemblyForm.assignAssembly.product = {};
		assignAssemblyForm.assignAssemblyItems = [];

		if ($scope.assignAssemblyId) {
			CallRestApi.getRest('appusers?get=allInspectors&start=0&length=8000', function (response) {
				angular.forEach(response.data.data, function (value, index) {
					value['name'] = value.firstName + ' ' + value.lastName + '-' + value.userName;
					value.ticked = false;
				});
				assignAssemblyForm.appusers = response.data.data;

				CallRestApi.getRest('assignassemblies/' + $scope.assignAssemblyId, function (response) {
					assignAssemblyForm.assignAssembly = response.data;
					angular.forEach(assignAssemblyForm.appusers, function (value, index) {
						angular.forEach(assignAssemblyForm.assignAssembly.inspectors, function (inspector, index) {
							if (inspector.id == value.id) {
								value.ticked = true;
							}
						});
					});
					if (assignAssemblyForm.assignAssembly.product.id) {
						assignAssemblyForm.products.push(assignAssemblyForm.assignAssembly.product);
					}
					if (assignAssemblyForm.assignAssembly.assembly.id) {
						assignAssemblyForm.assemblies.push(assignAssemblyForm.assignAssembly.assembly);
					}

					var name = '';
					if (assignAssemblyForm.assignAssembly.stage) {
						name = assignAssemblyForm.assignAssembly.stage.stageName;
						if (assignAssemblyForm.assignAssembly.assemblyInspectionRound)
							name += ' (' + assignAssemblyForm.assignAssembly.assemblyInspectionRound.inspectionRound.name + ')';
					}
					else if (assignAssemblyForm.assignAssembly.assemblyInspectionRound)
						name = assignAssemblyForm.assignAssembly.assemblyInspectionRound.inspectionRound.name;

					var newItem = {
						name: name, stage: assignAssemblyForm.assignAssembly.stage, checked: true,
						assemblyInspectionRound: assignAssemblyForm.assignAssembly.assemblyInspectionRound
					}
					assignAssemblyForm.assignAssemblyItems.push(newItem)

					assignAssemblyForm.isUpdate = true;

					angular.forEach(assignAssemblyForm.products, function (value, index) {
						if (value.id == assignAssemblyForm.assignAssembly.product.id) {
							value.ticked = true;
						}
					});

				}, 'assignAssemblyForm');
			}, 'assignAssemblyForm');
		} else {
			CallRestApi.getRest('products?get=forAssignAssembly&start=0&length=3000', function (response) {
				assignAssemblyForm.products = response.data;
				angular.forEach(assignAssemblyForm.products, function (value, index) {
					value.name = value.name + " - " + value.drawingNumber
				});
			}, 'assignAssemblyForm');

			CallRestApi.getRest('appusers?get=allInspectors&start=0&length=8000', function (response) {
				angular.forEach(response.data.data, function (value, index) {
					value['name'] = value.firstName + ' ' + value.lastName + '-' + value.userName;
					value.ticked = false;
				});
				assignAssemblyForm.appusers = response.data.data;
			}, 'assignAssemblyForm');
		}

		assignAssemblyForm.changeProduct = function () {
			CallRestApi.getRest('assemblies?getBy=productForAssignAssembly&start=0&length=1000&productId=' + assignAssemblyForm.assignAssembly.product.id, function (response) {
				angular.forEach(response.data.data, function (value, index) {
					value['name'] = value.name + ' - ' + value.drawingNumber;
				});
				assignAssemblyForm.assemblies = response.data.data;
			}, 'assignAssemblyForm');
		}

		assignAssemblyForm.changeAssembly = function () {
			assignAssemblyForm.assignAssemblyItems = [];
			if (assignAssemblyForm.assignAssembly.assembly.id) {
				var isParent = false;
				angular.forEach(assignAssemblyForm.assemblies, function (assembly, index) {
					if (assembly.id == assignAssemblyForm.assignAssembly.assembly.id) {
						if (assembly.parent) {
							isParent = true;
						}
					}
				});
				if (isParent) {
					if (assignAssemblyForm.assignAssembly.stage)
						assignAssemblyForm.assignAssembly.stage = null;

					CallRestApi.getRest('inspectionrounds?getBy=assembly&start=0&length=100&assemblyId=' + assignAssemblyForm.assignAssembly.assembly.id, function (response) {
						assignAssemblyForm.assignAssemblyItems = [];
						angular.forEach(response.data.data, function (assignAssemblyItem, index) {
							var newItem = { name: assignAssemblyItem.inspectionRound.name, assemblyInspectionRound: { id: assignAssemblyItem.id } }
							assignAssemblyForm.assignAssemblyItems.push(newItem)
						});
					}, 'assignAssemblyForm');
				} else {
					CallRestApi.getRest('stages?getBy=assemblyForAssignAssembly&start=0&length=100&assemblyId=' + assignAssemblyForm.assignAssembly.assembly.id, function (response) {
						angular.forEach(response.data.data, function (assignAssemblyItem, index) {
							if (assignAssemblyItem.assemblyInspectionRounds.length > 0) {
								angular.forEach(assignAssemblyItem.assemblyInspectionRounds, function (assemblyInspectionRound, index) {
									var newItem = {
										name: assignAssemblyItem.stageName + ' (' + assemblyInspectionRound.inspectionRound.name + ')',
										stage: { id: assignAssemblyItem.id }, assemblyInspectionRound: { id: assemblyInspectionRound.id }
									}
									assignAssemblyForm.assignAssemblyItems.push(newItem)
								});
							} else {
								var newItem = { name: assignAssemblyItem.stageName, stage: { id: assignAssemblyItem.id } }
								assignAssemblyForm.assignAssemblyItems.push(newItem)
							}
						});
					}, 'assignAssemblyForm');
				}
			}
		}

		assignAssemblyForm.save = function () {

			if (assignAssemblyForm.isUpdate) {
				if (assignAssemblyForm.assignAssembly.assignAssemblyItems)
					delete assignAssemblyForm.assignAssembly.assignAssemblyItems;
				assignAssemblyForm.assignAssembly.product = { id: assignAssemblyForm.assignAssembly.product.id };
				CallRestApi.putRest('assignassemblies', assignAssemblyForm.assignAssembly, function (response) {
					ngDialog.close();
				}, null, 'assignAssemblyForm');
			} else {
				assignAssemblyForm.assignAssembly.assignAssemblyItems = [];
				angular.forEach(assignAssemblyForm.assignAssemblyItems, function (assignAssemblyItem, index) {
					if (assignAssemblyItem.checked) {
						var newItem = { stage: assignAssemblyItem.stage, assemblyInspectionRound: assignAssemblyItem.assemblyInspectionRound }
						assignAssemblyForm.assignAssembly.assignAssemblyItems.push(newItem)
					}
				});
				if (assignAssemblyForm.assignAssembly.stage)
					delete assignAssemblyForm.assignAssembly.stage;
				if (assignAssemblyForm.assignAssembly.assemblyInspectionRound)
					delete assignAssemblyForm.assignAssembly.assemblyInspectionRound;
				assignAssemblyForm.isSubmitDisabled = true;
				CallRestApi.postRest('assignassemblies', assignAssemblyForm.assignAssembly, function (response) {
					ngDialog.close();
				}, 'assignAssemblyForm', function (response) {
					assignAssemblyForm.isSubmitDisabled = false;
				});
			}
		}

		assignAssemblyForm.fClick = function (data) {
			if (assignAssemblyForm.isUpdate) return;
			if (data.id) {
				assignAssemblyForm.assignAssembly.product['id'] = data.id;
				CallRestApi.getRest('assemblies?getBy=productForAssignAssembly&start=0&length=1000&productId=' + assignAssemblyForm.assignAssembly.product.id, function (response) {
					angular.forEach(response.data.data, function (value, index) {
						value['name'] = value.name + ' - ' + value.drawingNumber;
					});
					assignAssemblyForm.assemblies = response.data.data;
				}, 'assignAssemblyForm');
			} else {
				assignAssemblyForm.assemblies = [];
				assignAssemblyForm.assignAssembly.product.id = null;
			}

		}

		assignAssemblyForm.fSelectNone = function () {
			if (assignAssemblyForm.isUpdate) return;
			assignAssemblyForm.assemblies = [];
			assignAssemblyForm.assignAssembly.product.id = null;
			angular.forEach(assignAssemblyForm.products, function (value, index) {
				value.ticked = false;
			});
		}

		assignAssemblyForm.fReset = function () {
			if (assignAssemblyForm.isUpdate) return;
			assignAssemblyForm.assignAssembly.product.id = null;
			assignAssemblyForm.assemblies = [];
			angular.forEach(assignAssemblyForm.products, function (value, index) {
				value.ticked = false;
			});
		}

	});
