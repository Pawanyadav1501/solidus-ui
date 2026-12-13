angular.module('Solidus.SpotBuyReport').controller('SpotBuyReportListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi, UtilsService, USER_ROLE) {

		var spotBuyReportList = this;
		spotBuyReportList.showButton = false;

		if (UtilsService.getCurrentUserRole() === USER_ROLE.admin)
			spotBuyReportList.showButton = true;
		
		spotBuyReportList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("partNumber").withTitle('Part Number'),
			DTColumnBuilder.newColumn("trackingNumber").withTitle('Tracking Number'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'spotbuyreports', spotBuyReportList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		spotBuyReportList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			spotBuyReportList.tableInstance = datatableObj;
		};

		spotBuyReportList.searchTable = function (index, query) {
			$rootScope.errors = [];
			spotBuyReportList.tableInstance.columns(index).search(query).draw();
		};

		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop2">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="spotBuyReportList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click=spotBuyReportList.downloadFile("' + full.path + '") ><span class="icomoon-icon-download-2" aria-hidden="true"></span>Download</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="spotBuyReportList.deleteItem(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		spotBuyReportList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		spotBuyReportList.saveOrUpdate = function (id) {
			$scope.spotBuyReportId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy-report/tmpl/form.html',
				controller: 'SpotBuyReportFormCtrl',
				controllerAs: 'spotBuyReportForm',
				scope: $scope,
				width: '35%'
			});
		}

		spotBuyReportList.deleteItem = function (id) {
			if (id) {
				bootbox.confirm({
					message:"Are you sure you want to delete ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
	    					CallRestApi.deleteRest('spotbuyreports/' + id, function (response) {
	    						spotBuyReportList.tableInstance.draw();
	    					});
	                	}
	            	}
				});
			}
		}

		spotBuyReportList.downloadFile = function (fileKey) {
			UtilsService.downloadFile(fileKey);
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			spotBuyReportList.tableInstance.draw();
		});

	});
