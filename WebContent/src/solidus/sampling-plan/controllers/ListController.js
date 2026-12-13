angular.module('Solidus.SamplingPlan').controller('SamplingPlanListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi,
			UtilsService, ENVIRONMENT_TYPE) {

		var samplingPlanList = this;

		samplingPlanList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("level").withTitle('Inspection Level'),
			DTColumnBuilder.newColumn("spotBuySubCategory").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand ? 'Inspection Level' :  'Commodity Category').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("lotRangeLower").withTitle('Lot Size').renderWith(rangeHtml),
			DTColumnBuilder.newColumn("sampleSize").withTitle('Sample Size'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Action').renderWith(actionHtml),
		]

		if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo)
			samplingPlanList.dtColumns[1].visible = false;
		else if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous) {
			samplingPlanList.dtColumns[1].visible = false;
			samplingPlanList.dtColumns[2].visible = false;
		} else
			samplingPlanList.dtColumns[2].visible = false;

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'samplingplans', samplingPlanList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		samplingPlanList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			samplingPlanList.tableInstance = datatableObj;
		};
		
		samplingPlanList.searchTable = function (index, query) {
			$rootScope.errors = [];
			samplingPlanList.tableInstance.columns(index).search(query).draw();
		};
		
		function objectNameHtml(data, type, full, meta) {
			if (data)
				return data.name;
			return '';
		}
		function rangeHtml(data, type, full, meta) {
			var html = '';
			if (data) {
				html = data;
				if(full.lotRangeUpper)
					html += ' - ' + full.lotRangeUpper;
			}
			return html;
		}
		function actionHtml(data, type, full, meta) {
			var html = '';
			html += '<a ng-click="samplingPlanList.saveOrUpdate(' + data + ')" title="Update" class="cursor-pointer" ><span class="icomoon-icon-pencil blue" aria-hidden="true"></span></a>';
			html += '<a ng-click="samplingPlanList.deleteItem(' + data + ')" title="Delete" class="cursor-pointer" ><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span></a>';
			return html;
		}

		samplingPlanList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		samplingPlanList.deleteItem = function (id) {
			if (id) {
				bootbox.confirm({
					message:"Are you sure you want to delete ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
                    		CallRestApi.deleteRest('samplingplans/' + id, function (response) {
                    			samplingPlanList.tableInstance.draw();
        					});
	                	}
	            	}
				});
			}
		}
		
		samplingPlanList.saveOrUpdate = function (id) {
			$scope.samplingPlanId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/sampling-plan/tmpl/form.html',
				controller: 'SamplingPlanFormCtrl',
				controllerAs: 'samplingPlanForm',
				scope: $scope,
				width: '60%'
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			samplingPlanList.tableInstance.draw();
		});

	});
