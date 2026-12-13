angular.module('Solidus.LogisticFormField').controller('FormFieldListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi, BASE_URL, Lightbox, UtilsService, ENVIRONMENT_TYPE) {
	
		var formFieldList = this;
		formFieldList.disableDeleteBtn = true;

		formFieldList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('<span id="select-all" onclick="selectAll(this);" ></span>').notSortable().renderWith(selectionHtml),
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("label").withTitle('Label'),
			DTColumnBuilder.newColumn("type").withTitle('Field Type').renderWith(fieldTypeHtml),
			DTColumnBuilder.newColumn("spotBuySubCategory").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand ? 'Commodity Category' : 'Category').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml)
		]

		var order = [1, 'desc'];
		DatatableService.createOTable(this, 'fields', formFieldList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		formFieldList.searchTable = function (index, query) {
			$rootScope.errors = [];
			formFieldList.tableInstance.columns(index).search(query).draw();
			selectNone();
		};

		formFieldList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			formFieldList.tableInstance = datatableObj;
		};

		function actionHtml(data, type, full, meta) {
			var html = '';
			html += '<a ng-click="formFieldList.saveOrUpdate(' + data + ')" title="Update" class="cursor-pointer" ><span class="icomoon-icon-pencil blue" aria-hidden="true"></span></a>';
			html += '<a ng-click="formFieldList.deleteItem(' + data + ')" title="Delete" class="cursor-pointer" ><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span></a>';
			return html;
		}
		function objectNameHtml(data, type, full, meta) {
			if (data)
				return data.name;
			return '';
		}
		function fieldTypeHtml(data, type, full, meta) {
			if (data === 'TEXTBOX')
				return 'Textbox / Normal';
			else if (data === 'TEXTAREA')
				return 'Textarea / Descriptive';
			else if (data === 'NUMERIC')
				return 'Numeric';
			else if (data === 'DATE')
				return 'Date';
			else if (data === 'SELECTOR')
				return 'Selector';
			else if (data === 'YES_NO')
				return 'Yes / No';
			return '';
		}
		function selectionHtml(data, type, full, meta) {
			if (data)
				return '<span class="select-single" data-id=' + data + ' onclick="selectClick(this)"></span>';
			return '';
		}

		formFieldList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		formFieldList.deleteItem = function (id) {
			if (id) {
				bootbox.confirm({
					message:"Are you sure you want to delete ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
        					CallRestApi.deleteRest('fields/' + id, function (response) {
        						formFieldList.tableInstance.draw();
        						selectNone();
        					});
	                	}
	            	}
				});
			}
		}
		
		formFieldList.deleteMultipleItems = function () {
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
        					CallRestApi.putRest('fields?operation=deleteMultiple', items, function (response) {
        						formFieldList.tableInstance.draw();
        						selectNone();
        					});
	                	}
	            	}
				});
			}
		}

		formFieldList.saveOrUpdate = function (id) {
			$scope.fieldId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/logistic-form-field/tmpl/form.html',
				controller: 'LogisticFormFieldFormCtrl',
				controllerAs: 'formFieldForm',
				scope: $scope
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			formFieldList.tableInstance.draw();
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
				formFieldList.disableDeleteBtn = true;
			}
		};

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
				formFieldList.disableDeleteBtn = false;
			else {
				$('#select-all').removeClass('checked');
				formFieldList.disableDeleteBtn = true;
			}

		};

		selectNone = function() {
			$('.select-single').each(function () {
				$(this).removeClass('checked');
			});
			$('#select-all').removeClass('checked');
			formFieldList.disableDeleteBtn = true;
		};

	});
