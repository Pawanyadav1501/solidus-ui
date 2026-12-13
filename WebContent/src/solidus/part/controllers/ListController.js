angular.module('Solidus.Part').controller('PartListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi, $location) {

		var partList = this;
		partList.disableDeleteBtn = true;
		partList.isSpotBuy = true;

		var type = 'SPOT_BUY';
		if($location.path().toLowerCase().includes('iqc')) {
			type = 'IQC';
			partList.isSpotBuy = false;
		}
		$scope.spotBuyType = type;

		partList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('<span id="select-all" onclick="selectAll(this);" ></span>').notSortable().renderWith(selectionHtml),
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("number").withTitle('Part Number'),
			DTColumnBuilder.newColumn("description").withTitle('Part Description').renderWith(descriptionHtml),
			DTColumnBuilder.newColumn("partCategory").withTitle('Part Category').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("commodity").withTitle('Commodity').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("commodity").withTitle('Star Commodity').renderWith(starCommodityHtml),
			DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml)
		]
		
		if(!partList.isSpotBuy) {
			partList.dtColumns[4].visible = false;
			partList.dtColumns[5].visible = false;
			partList.dtColumns[6].visible = false;
		}

		var order = [1, 'desc'];
		DatatableService.createOTable(this, 'parts?type=' + type, partList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		partList.searchTable = function (index, query) {
			$rootScope.errors =[];
			partList.tableInstance.columns(index).search(query).draw();
			selectNone();
		};

		partList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			partList.tableInstance = datatableObj;
		};

		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="partList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="partList.deleteItem(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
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

		function starCommodityHtml(data, type, full, meta) {
			if (data)
				return data.starCommodity;
			return '';
		}

		function selectionHtml(data, type, full, meta) {
			if (data)
				return '<span class="select-single" data-id=' + data + ' onclick="selectClick(this)"></span>';
			return '';
		}

		partList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		partList.deleteItem = function (id) {
			$rootScope.errors =[];
			if (id) {
				bootbox.confirm({
					message:"Are you sure you want to delete ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
	    					CallRestApi.deleteRest('parts/' + id, function (response) {
	    						partList.tableInstance.draw();
        						selectNone();
	    					});
	                	}
	            	}
				});
			}
		}
		partList.deleteMultipleItems = function () {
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
        					CallRestApi.putRest('parts?operation=deleteMultiple', items, function (response) {
        						partList.tableInstance.draw();
        						selectNone();
        					});
	                	}
	            	}
				});
			}
		}

		partList.saveOrUpdate = function (id) {
			$scope.partId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/part/tmpl/form.html',
				controller: 'PartFormCtrl',
				controllerAs: 'partForm',
				scope: $scope
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			partList.tableInstance.draw();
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
				partList.disableDeleteBtn = true;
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
				partList.disableDeleteBtn = false;
			else {
				$('#select-all').removeClass('checked');
				partList.disableDeleteBtn = true;
			}

		}

		function selectNone() {
			$('.select-single').each(function () {
				$(this).removeClass('checked');
			});
			$('#select-all').removeClass('checked');
			partList.disableDeleteBtn = true;
		}

	});
