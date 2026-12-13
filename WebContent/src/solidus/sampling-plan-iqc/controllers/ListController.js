angular.module('Solidus.SamplingPlanIQC').controller('SamplingPlanIQCListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi,
			UtilsService, ENVIRONMENT_TYPE) {

		var samplingPlanIQCList = this;

		samplingPlanIQCList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("lotRangeLower").withTitle('Lot Size').renderWith(rangeHtml),
			DTColumnBuilder.newColumn("sampleSize").withTitle('Sample Size'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Action').renderWith(actionHtml),
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'samplingplansiqc', samplingPlanIQCList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		samplingPlanIQCList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			samplingPlanIQCList.tableInstance = datatableObj;
		};
		
		samplingPlanIQCList.searchTable = function (index, query) {
			$rootScope.errors = [];
			samplingPlanIQCList.tableInstance.columns(index).search(query).draw();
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
			html += '<a ng-click="samplingPlanIQCList.saveOrUpdate(' + data + ')" title="Update" class="cursor-pointer" ><span class="icomoon-icon-pencil blue" aria-hidden="true"></span></a>';
			html += '<a ng-click="samplingPlanIQCList.deleteItem(' + data + ')" title="Delete" class="cursor-pointer" ><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span></a>';
			return html;
		}

		samplingPlanIQCList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		samplingPlanIQCList.deleteItem = function (id) {
			if (id) {
				bootbox.confirm({
					message:"Are you sure you want to delete ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
                    		CallRestApi.deleteRest('samplingplansiqc/' + id, function (response) {
                    			samplingPlanIQCList.tableInstance.draw();
        					});
	                	}
	            	}
				});
			}
		}
		
		samplingPlanIQCList.saveOrUpdate = function (id) {
			$scope.samplingPlanId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/sampling-plan-iqc/tmpl/form.html',
				controller: 'SamplingPlanIQCFormCtrl',
				controllerAs: 'samplingPlanIQCForm',
				scope: $scope,
				width: '60%'
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			samplingPlanIQCList.tableInstance.draw();
		});

	});
