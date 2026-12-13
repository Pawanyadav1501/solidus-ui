angular.module('Solidus.SAP').controller('SAPListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi, $filter,
			UtilsService, USER_ROLE, $location) {

		var sapList = this;
		
		sapList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID').renderWith(idHtml),
			DTColumnBuilder.newColumn("date").withTitle('Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("lotNumber").withTitle('Inspection Lot'),
			DTColumnBuilder.newColumn("materialGroup").withTitle('Material Group'),
			DTColumnBuilder.newColumn("materialNumber").withTitle('Material Number'),
			DTColumnBuilder.newColumn("modRule").withTitle('Dyn Mod rule'),
			DTColumnBuilder.newColumn("lotStatus").withTitle('Lot Status'),
			DTColumnBuilder.newColumn("referenceNumber").withTitle('QDisc Number'),
			DTColumnBuilder.newColumn("inspectionType").notSortable().withTitle('QDisc Lot Status'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Action').renderWith(actionHtml),
		]

		var order=[0, 'desc'];
		DatatableService.createOTable(this, 'saps', sapList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		if (!UtilsService.containsUserRole(USER_ROLE.inspector))
			sapList.dtColumns[9].visible = false;

		sapList.dtInstanceCallback = function(dtInstance) {
			var datatableObj = dtInstance.DataTable;
			sapList.tableInstance = datatableObj;
		};
		
		sapList.searchTable = function(index, query) {
			$rootScope.errors = [];
			sapList.tableInstance.columns(index).search(query).draw();
		};

		function idHtml(data, type, full, meta) {
			return '<a href="javascript:void(0)" ng-click="sapList.detail(' + data + ')">' + data + '</a>';
		}

		function dateHtml(data, type, full, meta) {
			if (data)
				return $filter('date')(new Date(data), "dd-MM-yyyy");
			return '';
		}

		function actionHtml(data, type, full, meta) {
			var html = '';
/*			//html += '<a ng-click="sapList.saveOrUpdate(' + data + ')" title="Update" class="cursor-pointer" ><span class="icomoon-icon-pencil blue" aria-hidden="true"></span></a>';
			html += '<a ng-click="sapList.deleteItem(' + data + ')" title="Delete" class="cursor-pointer" ><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span></a>';*/
			html += '<a href="javascript:void(0)" ng-click="sapList.inspect(\'' + full.referenceNumber + '\')">Inspect Now</a>';
			return html;
		}

		sapList.dtOptions.withOption('fnRowCallback', function(nRow) {
			$compile(nRow)($scope);
		});

		sapList.saveOrUpdate = function(id) {
			$scope.sapId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/sap/tmpl/form.html',
				controller: 'SAPFormCtrl',
				controllerAs: 'sapForm',
				scope: $scope,
				width: '70%'
			});
		}

		sapList.detail = function (id) {
			$scope.sapId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/sap/tmpl/detail.html',
				controller: 'SAPDetailCtrl',
				controllerAs: 'sapDetail',
				scope: $scope
			});
		}

		sapList.deleteItem = function(id) {
			if(id) {
				bootbox.confirm({
					message:"Are you sure you want to delete ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
        					CallRestApi.deleteRest('saps/' + id, function (response) {
        						sapList.tableInstance.draw();
        					});
	                	}
	            	}
				});
			}
		}

		sapList.inspect = function (referenceNumber) {
			if (referenceNumber) {
				CallRestApi.putRest('iqcs?operation=SAPIQC', { referenceNumber: referenceNumber }, function (response) {
					if (response.data.skipInspection) {
						//bootbox.alert('This IQC has been skipped as per SSC rule..');
						$rootScope.errors = [];
						sapList.tableInstance.draw();
						/*$scope.spotBuyId = response.data.id;
						$scope.submitMode = 'submit';
						$scope.redirectUrl = '/saps';
						ngDialog.open({
							templateUrl: 'src/solidus/iqc/tmpl/summary-form.html',
							controller: 'SummaryFormCtrl',
							controllerAs: 'summaryForm',
							scope: $scope,
							width: '90%'
						});*/
					} else if (response.data.categories) {
						if (response.data.categories.length > 0) {
							$scope.iqcId = null;
							$scope.categories = response.data.categories;
							$scope.referenceNumber = referenceNumber;
							$rootScope.errors = [];
							ngDialog.open({
								templateUrl: 'src/solidus/iqc/tmpl/pre-iqc-choice.html',
								controller: 'PreIQCChoiceFormCtrl',
								controllerAs: 'preIQCChoiceForm',
								scope: $scope,
								width: '30%'
							});
						} else {
							var url = '/iqcs/' + response.data.checklistId + '/' + response.data.id + '/' + null + '/' + response.data.categoryInspectionId;
							$location.path(url);
						}
					} else {
						var url = '/iqcs/' + response.data.checklistId + '/' + response.data.id + '/' + null + '/' + response.data.categoryInspectionId;
						$location.path(url);
					}
				});
			}
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			sapList.tableInstance.draw();
		});

	});
