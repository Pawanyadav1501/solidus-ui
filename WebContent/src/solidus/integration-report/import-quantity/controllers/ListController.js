angular.module('Solidus.ImportQuantity').controller('ImportQuantityListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi, $filter) {

		var importQuantityList = this;
		
		importQuantityList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("date").withTitle('Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("category").withTitle('Category').renderWith(nameHtml),
			DTColumnBuilder.newColumn("distributor").withTitle('Supplier Code').renderWith(supplierCodeHtml),
			DTColumnBuilder.newColumn("supplierName").withTitle('Supplier Name'),
			DTColumnBuilder.newColumn("productLine").withTitle('Product Line').renderWith(nameHtml),
			DTColumnBuilder.newColumn("quantity").withTitle('Quantity'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Action').renderWith(actionHtml),
		]

		var order=[0, 'desc'];
		DatatableService.createOTable(this, 'importquantities', importQuantityList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		importQuantityList.dtInstanceCallback = function(dtInstance) {
			var datatableObj = dtInstance.DataTable;
			importQuantityList.tableInstance = datatableObj;
		};

		importQuantityList.searchTable = function(index, query) {
			$rootScope.errors = [];
			importQuantityList.tableInstance.columns(index).search(query).draw();
		};

		function dateHtml(data, type, full, meta) {
			if (data)
				return $filter('date')(new Date(data), "dd-MM-yyyy");
			return '';
		}
		function nameHtml(data, type, full, meta) {
			if (data)
				return data.name;
			return '';
		}
		function supplierCodeHtml(data, type, full, meta) {
			if (data)
				return data.supplierCode;
			return '';
		}
		function actionHtml(data, type, full, meta) {
			var html = '';
			html += '<a ng-click="importQuantityList.deleteItem(' + data + ')" title="Delete" class="cursor-pointer" ><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span></a>';
			return html;
		}

		importQuantityList.dtOptions.withOption('fnRowCallback', function(nRow) {
			$compile(nRow)($scope);
		});

		importQuantityList.deleteItem = function(id) {
			if(id) {
				bootbox.confirm({
					message:"Are you sure you want to delete ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
        					CallRestApi.deleteRest('importquantities/' + id, function (response) {
        						importQuantityList.tableInstance.draw();
        					});
	                	}
	            	}
				});
			}
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			importQuantityList.tableInstance.draw();
		});

	});
