angular.module('Solidus.Assembly').controller('AssemblyFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, UtilsService, ENVIRONMENT_TYPE) {

		var assemblyForm = this;
		assemblyForm.assembly = {};
		assemblyForm.inspectionrounds = [];
		assemblyForm.assembly.inspectionRounds = [];
		assemblyForm.isSubAssembly = false;
		assemblyForm.products = [];
		assemblyForm.isUpdate = false;
		assemblyForm.isSerialNumberLength = true;
		
		if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vadodara)
			assemblyForm.isSerialNumberLength = false;
		else
			assemblyForm.assembly.serialNumberLength = 12;

		assemblyForm.inspectionroundsettings = { enableSearch: true, scrollableHeight: "200px", scrollable: true, buttonDefaultText: 'Select Inspection Round' };

		CallRestApi.getRest('inspectionrounds?start=0&length=100&columns[1][data]=name&columns[1][name]=&columns[1][searchable]=true&columns[1][orderable]=true&columns[1][search][value]=&columns[1][search][regex]=false&order[0][column]=1&order[0][dir]=asc', function (response) {
			var inspectionrounds = [];
			angular.forEach(response.data.data, function (value, index) {
				inspectionrounds.push({ id: value.id, label: value.name });
			});
			assemblyForm.inspectionrounds = inspectionrounds;
		}, 'assemblyForm');

		assemblyForm.changeAssembly = function () {
			if (assemblyForm.assembly.parent.id) {
				assemblyForm.isSubAssembly = true;
			} else {
				assemblyForm.isSubAssembly = false;
				assemblyForm.assembly.inspectionRounds = [];
			}
		}
		if ($scope.assemblyId) {
			CallRestApi.getRest('assemblies/' + $scope.assemblyId, function (response) {
				if (!response.data.inspectionRounds) {
					response.data.inspectionRounds = [];
				}
				assemblyForm.assembly = response.data;
				if (assemblyForm.assembly.inspectionRounds.length > 0) {
					assemblyForm.isSubAssembly = true;
				}
				if (assemblyForm.assembly.product.id) {
					CallRestApi.getRest('assemblies?getBy=product&productId=' + assemblyForm.assembly.product.id + '&start=0&length=100&columns[1][data]=name&columns[1][name]=&columns[1][searchable]=true&columns[1][orderable]=true&columns[1][search][value]=&columns[1][search][regex]=false&order[0][column]=1&order[0][dir]=asc', function (response) {
						assemblyForm.assemblies = response.data.data;
					}, 'assemblyForm');
					assemblyForm.products.push({ id: assemblyForm.assembly.product.id, name: assemblyForm.assembly.product.name, ticked: true });
					assemblyForm.isUpdate = true;
				}
			}, 'assemblyForm');
		} else {
			CallRestApi.getRest('products?start=0&length=5000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
				angular.forEach(response.data.data, function (value, index) {
					value.name = value.name + ' - ' + value.drawingNumber;
				});
				assemblyForm.products = response.data.data;
			}, 'assemblyForm');
		}

		assemblyForm.submit = function () {
			if ($scope.assemblyId) {
				CallRestApi.putRest('assemblies', assemblyForm.assembly, function (response) {
					ngDialog.close();
				}, null, 'assemblyForm');
			} else {
				CallRestApi.postRest('assemblies', assemblyForm.assembly, function (response) {
					ngDialog.close();
				}, 'assemblyForm');
			}
		}

		/*Add new assembly from tree*/
		$scope.parentDiv = true;

		if ($scope.parentId) {
			assemblyForm.assembly.parent = {};
			assemblyForm.assembly.parent.id = $scope.parentId;
			$scope.parentDiv = false;
			assemblyForm.isSubAssembly = true;
		}

		assemblyForm.submitTree = function () {
			if ($scope.assemblyId) {
				CallRestApi.putRest('assemblies', assemblyForm.assembly, function (response) {
					ngDialog.close();
				}, null, 'assemblyForm');
			} else {
				CallRestApi.postRest('assemblies', assemblyForm.assembly, function (response) {
					ngDialog.close();
				}, 'assemblyForm');
			}
		}

		assemblyForm.fClick = function (data) {
			if (data.id) {
				assemblyForm.assembly.product = { id: data.id };
				CallRestApi.getRest('assemblies?getBy=product&productId=' + assemblyForm.assembly.product.id + '&start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
					assemblyForm.assemblies = response.data.data;
				}, 'assemblyForm');
			} else
				assemblyForm.assembly.product.id = null;
		}

		assemblyForm.fReset = function () {
			assemblyForm.assembly.product.id = null;
			angular.forEach(assemblyForm.products, function (value, index) {
				value.ticked = false;
			});
		}

		assemblyForm.serialNumberLengthKeydown = function (e) {
			if (e.which == 8 || e.which == 9 || e.which == 37 || e.which == 39)
				return;
			else if ((e.which < 48 || e.which > 57) && (e.which < 96 || e.which > 105))
				e.preventDefault();
		}

	});
