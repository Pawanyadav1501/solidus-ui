angular.module('Solidus.Item').controller('ItemListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi, UtilsService, ENVIRONMENT_TYPE) {

		var itemList = this;
		itemList.disableDeleteBtn = true;

		itemList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('<span id="select-all" onclick="selectAll(this);" ></span>').notSortable().renderWith(selectionHtml),
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("number").withTitle('Item Number'),
			DTColumnBuilder.newColumn("description").withTitle('Description').renderWith(descriptionHtml),
			DTColumnBuilder.newColumn("partCategory").withTitle('Product Family').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("productRating").withTitle('Product Rating').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("commodity").withTitle('ERP Commodity').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("drawingNumber").withTitle('Drawing Number'),
			DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml)
		]
		
		itemList.dtColumns[7].visible = false;
		if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
			itemList.dtColumns[7].visible = true;

		if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) {
			itemList.dtColumns[4].visible = false;
			itemList.dtColumns[5].visible = false;
			itemList.dtColumns[6].visible = false;
		}
		
		var order = [1, 'desc'];
		DatatableService.createOTable(this, 'items', itemList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		itemList.searchTable = function (index, query) {
			$rootScope.errors =[];
			itemList.tableInstance.columns(index).search(query).draw();
			selectNone();
		};

		itemList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			itemList.tableInstance = datatableObj;
		};

		function actionHtml(data, type, full, meta) {
			var html = '';
			html += '<a ng-click="itemList.saveOrUpdate(' + data + ')" title="Update" class="cursor-pointer" ><span class="icomoon-icon-pencil blue" aria-hidden="true"></span></a>';
			html += '<a ng-click="itemList.deleteItem(' + data + ')" title="Delete" class="cursor-pointer" ><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span></a>';
			return html;
		}

		function descriptionHtml(data, type, full, meta) {
			if (data)
				return '<pre class="question-text">' + data + '</pre>';
			return '';
		}

		function objectNameHtml(data, type, full, meta) {
			if (data)
				return data.name;
			return '';
		}

		function selectionHtml(data, type, full, meta) {
			if (data)
				return '<span class="select-single" data-id=' + data + ' onclick="selectClick(this)"></span>';
			return '';
		}

		itemList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		itemList.deleteItem = function (id) {
			$rootScope.errors =[];
			if (id) {
				bootbox.confirm({
					message:"Are you sure you want to delete ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
	    					CallRestApi.deleteRest('items/' + id, function (response) {
	    						itemList.tableInstance.draw();
        						selectNone();
	    					});
	                	}
	            	}
				});
			}
		}
		itemList.deleteMultipleItems = function () {
			$rootScope.errors =[];
			var items = [];
			$('.select-single').each(function () {
				var el = $(this);
				if (el.hasClass('checked')) {
					var item = { id: $(el).data('id') };
					items.push(item);
				}
			});
			if(items.length > 0) {
				bootbox.confirm({
					message:"Are you sure you want to delete multiple ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
        					CallRestApi.putRest('items?operation=deleteMultiple', items, function (response) {
        						itemList.tableInstance.draw();
        						selectNone();
        					});
	                	}
	            	}
				});
			}
		}

		itemList.saveOrUpdate = function (id) {
			$scope.itemId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/item/tmpl/form.html',
				controller: 'ItemFormCtrl',
				controllerAs: 'itemForm',
				scope: $scope
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			itemList.tableInstance.draw();
			selectNone();
		});

		selectAll = function (el) {
			$(el).toggleClass('checked');
			if ($(el).hasClass('checked')) {
				$('.select-single').each(function () {
					$(this).addClass('checked');
				});
				selectClick();
			} else {
				$('.select-single').each(function () {
					$(this).removeClass('checked');
				});
				itemList.disableDeleteBtn = true;
			}
		}

		selectClick = function (el) {
			var total = 0;
			var checked = 0;

			$(el).toggleClass('checked');

			$('.select-single').each(function () {
				if ($(this).hasClass('checked'))
					checked++;
				total++;
			});

			if (checked == total)
				$('#select-all').addClass('checked');
			else
				$('#select-all').removeClass('checked');

			if (checked > 0)
				itemList.disableDeleteBtn = false;
			else {
				$('#select-all').removeClass('checked');
				itemList.disableDeleteBtn = true;
			}

		}

		function selectNone() {
			$('.select-single').each(function () {
				$(this).removeClass('checked');
			});
			$('#select-all').removeClass('checked');
			itemList.disableDeleteBtn = true;
		}

	});
