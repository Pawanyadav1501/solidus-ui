angular.module('Solidus.Assembly').controller('AssembliesListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, CallRestApi, UtilsService, ENVIRONMENT_TYPE) {

		var assembliesList = this;


		assembliesList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('Id'),
			DTColumnBuilder.newColumn("name").withTitle('Assembly Name'),
			DTColumnBuilder.newColumn("drawingNumber").withTitle('Assembly ' + (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'Material Number' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Part Number' : (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) ? 'Part Code' : 'Model Number')),
			DTColumnBuilder.newColumn("product").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'Material Group' : 'Product Name').renderWith(productHtml),
			DTColumnBuilder.newColumn("product.drawingNumber").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'Material Number' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Part Number' : (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) ? 'Part Code' : 'Model Number'),
			DTColumnBuilder.newColumn("parent").withTitle('Parent').renderWith(parentHtml),
			DTColumnBuilder.newColumn("revisionNumber").withTitle('Assembly Revision').notSortable(),
			DTColumnBuilder.newColumn("revision").withTitle('Revision').notSortable().renderWith(revisionHtml),
			DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml),
		]

		DatatableService.createOTable(this, 'assemblies', assembliesList.dtColumns, DTOptionsBuilder, $rootScope, '', "desc");

		assembliesList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			assembliesList.tableInstance = datatableObj;
		};
		assembliesList.nameSearchQuery = '';
		assembliesList.productSearchQuery = '';
		assembliesList.modelNumberSearchQuery = '';
		assembliesList.productModelNumberSearchQuery = '';

		assembliesList.nameSearchTable = function () {
			var query = assembliesList.nameSearchQuery;
			assembliesList.tableInstance.columns(1).search(query).draw();
		};
		assembliesList.modelNumberSearchTable = function () {
			var query = assembliesList.modelNumberSearchQuery;
			assembliesList.tableInstance.columns(2).search(query).draw();
		};
		assembliesList.productModelNumberSearchTable = function () {
			var query = assembliesList.productModelNumberSearchQuery;
			assembliesList.tableInstance.columns(4).search(query).draw();
		};
		assembliesList.productSearchTable = function () {
			var query = assembliesList.productSearchQuery;
			assembliesList.tableInstance.columns(3).search(query).draw();
		};

		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="assembliesList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="assembliesList.assignRevision(' + data + ')"><span class="icomoon-icon-redo-2  green" aria-hidden="true"></span>Assign Revision</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="assembliesList.deleteAssembly(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a>';
			if (!full.parent) {
				html += '<li><a href="javascript:void(0)" ng-click="assembliesList.stageAssemblyIntegration(' + data + ')"><span class="icon16 icomoon-icon-stats-up" aria-hidden="true"></span>Cofig Flow</a></li>';
			}
			html += '</ul>';
			html += '</div>';
			return html;
		}

		function productHtml(data, type, full, meta) {
			if (data) {
				return data.name;
			}
			return '';
		}

		function parentHtml(data, type, full, meta) {
			if (data) {
				return data.name;
			}
			return '';
		}

		function revisionHtml(data, type, full, meta) {
			if (data) {
				return data.revisionNumber;
			}
			return '';
		}

		assembliesList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		assembliesList.deleteAssembly = function (id) {
			if (id) {
				if ($window.confirm("Are you sure you want to delete ?")) {
					CallRestApi.deleteRest('assemblies/' + id, function (response) {
						assembliesList.tableInstance.draw();
					});
				}
			}
		}
		assembliesList.assignRevision = function (id) {
			$scope.assemblyId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/assembly/tmpl/assign-revision.html',
				size: 'modal-sm',
				controller: 'AssignRevisionFormCtrl',
				controllerAs: 'assignRevisionForm',
				scope: $scope,
				width: '35%'
			});
		}

		assembliesList.stageAssemblyIntegration = function (id) {
			$scope.assemblyId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/assembly/tmpl/assembly-stage-integration.html',
				controller: 'StageAsembleIntegrationCtrl',
				controllerAs: 'stageAsembleIntegration',
				scope: $scope,
			});
		}

		assembliesList.saveOrUpdate = function (id) {
			$scope.assemblyId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/assembly/tmpl/form.html',
				controller: 'AssemblyFormCtrl',
				controllerAs: 'assemblyForm',
				scope: $scope
			});
		}


		/*Tree View Start*/

		/*assembliesList.addTreeBranch = 1;
		var apple_selected, tree, treedata_avm;
		assembliesList.nameSearchTreeQuery = '';
		assembliesList.productSearchTreeQuery = '';*/

		/*$scope.my_data = [];
		CallRestApi.getRest('assemblies?getAll=parents&draw=0&columns[0][data]=createdOn&columns[0][name]=&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]=&columns[0][search][regex]=false&order[0][column]=0&order[0][dir]=desc&start=0&length=100&search[value]=&search[regex]=false', function (response) {
			assembliesList.products = response.data.data;
			treedata_avm = [];
			if (response.data.data.length > 0) {
				angular.forEach(response.data.data, function (value, index) {
					var assembly = { label: value.name, data: value.id };
					var children = [];
					CallRestApi.getRest('assemblies?get=childrens&start=0&length=100&assemblyId=' + value.id, function (response) {
						if (response.data.data.length > 0) {
							angular.forEach(response.data.data, function (value, index) {
								var child = { label: value.name, data: value.id };
								children.push(child);
							});

						}
					});
					assembly['children'] = children;
					treedata_avm.push(assembly);
				});
			} else {
				assembliesList.addTreeBranch = 0;
			}
			$scope.my_data = treedata_avm;
		});*/

		/*assembliesList.nameSearchTreeTable = function () {
			var query = assembliesList.nameSearchTreeQuery;
			var product = assembliesList.productSearchTreeQuery;
			CallRestApi.getRest('assemblies?getAll=parents&start=0&length=100&draw=0&columns[0][data]=name&columns[0][name]=&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]=' + query + '&columns[1][data]=product&columns[1][name]=&columns[1][searchable]=true&columns[1][orderable]=false&columns[1][search][value]=' + product, function (response) {
				assembliesList.products = response.data.data;
				treedata_avm = [];
				if (response.data.data.length > 0) {
					assembliesList.addTreeBranch = 1;
					angular.forEach(response.data.data, function (value, index) {
						var assembly = { label: value.name, data: value.id };
						treedata_avm.push(assembly);
					});
				} else {
					assembliesList.addTreeBranch = 0;
				}
				$scope.my_data = treedata_avm;
			});
		};*/
		/*assembliesList.productSearchTreeTable = function () {
			var name = assembliesList.nameSearchTreeQuery;
			var query = assembliesList.productSearchTreeQuery;
			CallRestApi.getRest('assemblies?getAll=parents&start=0&length=100&draw=0&columns[0][data]=product&columns[0][name]=&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]=' + query + '&columns[1][data]=name&columns[1][name]=&columns[0][searchable]=true&columns[1][orderable]=false&columns[1][search][value]=' + name, function (response) {
				assembliesList.products = response.data.data;
				treedata_avm = [];
				if (response.data.data.length > 0) {
					assembliesList.addTreeBranch = 1;
					angular.forEach(response.data.data, function (value, index) {
						var assembly = { label: value.name, data: value.id };
						treedata_avm.push(assembly);
					});
				} else {
					assembliesList.addTreeBranch = 0;
				}
				$scope.my_data = treedata_avm;
			});
		};*/

		/*$scope.my_tree = tree = {};

		$scope.my_tree_handler = function (branch) {
			if (!branch.children.length > 0) {
				CallRestApi.getRest('assemblies?get=childrens&start=0&length=100&assemblyId=' + branch.data, function (response) {
					if (response.data.data.length > 0) {
						var children = [];
						angular.forEach(response.data.data, function (value, index) {
							var child = { label: value.name, data: value.id, expanded: true };
							children.push(child);
						});
						branch['children'] = children;
						if (!branch.expanded) {
							branch['expanded'] = true;
						}
					}
				});
			} else {
				branch['expanded'] = true;
			}
		};*/
		/*$scope.try_adding_a_branch = function () {
			var b;
			b = tree.get_selected_branch();
			if (b) {
				$scope.assemblyId = null;
				$scope.parentId = b.data;
				$rootScope.errors = [];
				ngDialog.open({
					templateUrl: 'src/solidus/assembly/tmpl/form-tree.html',
					controller: 'AssemblyFormCtrl',
					controllerAs: 'assemblyForm',
					scope: $scope
				});
			} else {
				$window.alert("Please select assembly");
			}
		};*/

		/*assembliesList.assignRevisionTree = function () {
			var b;
			b = tree.get_selected_branch();
			if (b) {
				$scope.assemblyId = b.data;
				$rootScope.errors = [];
				ngDialog.open({
					templateUrl: 'src/solidus/assembly/tmpl/assign-revision.html',
					size: 'modal-sm',
					controller: 'AssignRevisionFormCtrl',
					controllerAs: 'assignRevisionForm',
					scope: $scope,
					width: '35%'
				});
			} else {
				$window.alert("Please select assembly");
			}
		}*/

		/*assembliesList.saveOrUpdateTree = function (id) {
			$scope.assemblyId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/assembly/tmpl/form-tree.html',
				controller: 'AssemblyFormCtrl',
				controllerAs: 'assemblyForm',
				scope: $scope
			});
		}*/

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			assembliesList.tableInstance.draw();

			/*$scope.my_data = [];
			var query = assembliesList.nameSearchTreeQuery;
			var product = assembliesList.productSearchTreeQuery;
			CallRestApi.getRest('assemblies?getAll=parents&start=0&length=100&draw=0&columns[0][data]=name&columns[0][name]=&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]=' + query + '&columns[1][data]=product&columns[1][name]=&columns[1][searchable]=true&columns[1][orderable]=false&columns[1][search][value]=' + product, function (response) {
				assembliesList.products = response.data.data;
				treedata_avm = [];
				if (response.data.data.length > 0) {
					angular.forEach(response.data.data, function (value, index) {
						var assembly = { label: value.name, data: value.id };
						var children = [];
						CallRestApi.getRest('assemblies?get=childrens&start=0&length=100&assemblyId=' + value.id, function (response) {
							if (response.data.data.length > 0) {
								angular.forEach(response.data.data, function (value, index) {
									var child = { label: value.name, data: value.id };
									children.push(child);
								});

							}
						});
						assembly['children'] = children;
						treedata_avm.push(assembly);
					});
				} else {
					assembliesList.addTreeBranch = 0;
				}
				$scope.my_data = treedata_avm;
			});*/

		});

	});
