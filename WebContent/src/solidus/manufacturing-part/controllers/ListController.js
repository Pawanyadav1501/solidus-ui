angular.module('Solidus.ManufacturingPart').controller('ManufacturingPartListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi) {

		var manufacturingPartList = this;

		manufacturingPartList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("number").withTitle('Number'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'manufacturingparts', manufacturingPartList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		manufacturingPartList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			manufacturingPartList.tableInstance = datatableObj;
		};

		manufacturingPartList.searchTable = function (index, query) {
			$rootScope.errors = [];
			manufacturingPartList.tableInstance.columns(index).search(query).draw();
		};

		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop2">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="manufacturingPartList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="manufacturingPartList.deleteItem(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		manufacturingPartList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		manufacturingPartList.saveOrUpdate = function (id) {
			$scope.manufacturingPartId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/manufacturing-part/tmpl/form.html',
				controller: 'ManufacturingPartFormCtrl',
				controllerAs: 'manufacturingPartForm',
				scope: $scope,
				width: '35%'
			});
		}

		manufacturingPartList.deleteItem = function (id) {
			$rootScope.errors =[];
			if (id) {
				bootbox.confirm({
					message:"Are you sure you want to delete ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
	    					CallRestApi.deleteRest('manufacturingparts/' + id, function (response) {
	    						manufacturingPartList.tableInstance.draw();
	    					});
	                	}
	            	}
				});
			}
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			manufacturingPartList.tableInstance.draw();
		});

	});
