angular.module('Solidus.SSCRule').controller('SSCRuleListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi) {

		var sscRuleList = this;

		sscRuleList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("materialGroup").withTitle('Material Group').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("modRule").withTitle('Dyn Mod Rule'),
			DTColumnBuilder.newColumn("stageOneQuantity").notSortable().withTitle('Stage 1'),
			DTColumnBuilder.newColumn("stageTwoQuantity").notSortable().withTitle('Stage 2'),
			DTColumnBuilder.newColumn("stageThreeQuantity").notSortable().withTitle('Stage 3'),
			DTColumnBuilder.newColumn("stageFourQuantity").notSortable().withTitle('Stage 4'),
			DTColumnBuilder.newColumn("stageFiveQuantity").notSortable().withTitle('Stage 5'),
			DTColumnBuilder.newColumn("stageSixQuantity").notSortable().withTitle('Stage 6'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Action').renderWith(actionHtml),
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'sscrules', sscRuleList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		sscRuleList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			sscRuleList.tableInstance = datatableObj;
		};
		
		sscRuleList.searchTable = function (index, query) {
			$rootScope.errors = [];
			sscRuleList.tableInstance.columns(index).search(query).draw();
		};
		
		function objectNameHtml(data, type, full, meta) {
			if (data)
				return data.name;
			return '';
		}
		function actionHtml(data, type, full, meta) {
			var html = '';
			html += '<a ng-click="sscRuleList.saveOrUpdate(' + data + ')" title="Update" class="cursor-pointer" ><span class="icomoon-icon-pencil blue" aria-hidden="true"></span></a>';
			html += '<a ng-click="sscRuleList.deleteItem(' + data + ')" title="Delete" class="cursor-pointer" ><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span></a>';
			return html;
		}

		sscRuleList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		sscRuleList.deleteItem = function (id) {
			if (id) {
				bootbox.confirm({
					message:"Are you sure you want to delete ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
                    		CallRestApi.deleteRest('sscrules/' + id, function (response) {
                    			sscRuleList.tableInstance.draw();
        					});
	                	}
	            	}
				});
			}
		}
		
		sscRuleList.saveOrUpdate = function (id) {
			$scope.sscRuleId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/ssc-rule/tmpl/form.html',
				controller: 'SSCRuleFormCtrl',
				controllerAs: 'sscRuleForm',
				scope: $scope,
				width: '60%'
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			sscRuleList.tableInstance.draw();
		});

	});
