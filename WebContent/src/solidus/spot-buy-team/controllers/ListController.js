angular.module('Solidus.SpotBuyTeam').controller('SpotBuyTeamListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi) {

		var spotBuyTeamList = this;

		spotBuyTeamList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("name").withTitle('Name'),
			DTColumnBuilder.newColumn("type").withTitle('Type').renderWith(typeHtml),
			DTColumnBuilder.newColumn("level").withTitle('Level').renderWith(levelHtml),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'spotbuyteams', spotBuyTeamList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		spotBuyTeamList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			spotBuyTeamList.tableInstance = datatableObj;
		};

		spotBuyTeamList.searchTable = function (index, query) {
			spotBuyTeamList.tableInstance.columns(index).search(query).draw();
		};

		function typeHtml(data, type, full, meta) {
			if(data === 'SPOT_BUY_TEAM')
				return 'Spot Buy Team';
			else if(data === 'SPOT_BUY_REQUEST_TEAM')
				return 'Spot Buy Request Team';
			return '';
		}
		function levelHtml(data, type, full, meta) {
			if(data === 'LEVEL_1')
				return 'Level 1';
			else if(data === 'LEVEL_2')
				return 'Level 2';
			else if(data === 'LEVEL_3')
				return 'Level 3';
			else if(data === 'LEVEL_4')
				return 'Level 4';
			return '';
		}
		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop2">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="spotBuyTeamList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="spotBuyTeamList.deleteNonConformanceTeam(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		spotBuyTeamList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		spotBuyTeamList.deleteNonConformanceTeam = function (id) {
			$rootScope.errors =[];
			if (id) {
				bootbox.confirm({
					message:"Are you sure you want to delete ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
	    					CallRestApi.deleteRest('spotbuyteams/' + id, function (response) {
	    						partCategoryList.tableInstance.draw();
	    					});
	                	}
	            	}
				});
			}
		}

		spotBuyTeamList.saveOrUpdate = function (id) {
			$scope.spotBuyTeamId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy-team/tmpl/form.html',
				controller: 'SpotBuyTeamFormCtrl',
				controllerAs: 'spotBuyTeamForm',
				scope: $scope,
				width: '35%'
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			spotBuyTeamList.tableInstance.draw();
		});

	});
