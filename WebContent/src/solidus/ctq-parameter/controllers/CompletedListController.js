angular.module('Solidus.CTQParamenter').controller('CompletedCTQParamenterListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi) {

		var completedCtqParamenterList = this;
		completedCtqParamenterList.factories = [];
		completedCtqParamenterList.factoryId = '';
		completedCtqParamenterList.processStages = [];
		completedCtqParamenterList.years = [];
		completedCtqParamenterList.months = [{ value: '', text: 'Month' }, { value: 1, text: 'January' },
			{ value: 2, text: 'February' }, { value: 3, text: 'March' }, { value: 4, text: 'April' },
			{ value: 5, text: 'May' }, { value: 6, text: 'June' }, { value: 7, text: 'July' },
			{ value: 8, text: 'August' }, { value: 9, text: 'September' }, { value: 10, text: 'October' },
			{ value: 11, text: 'November' }, { value: 12, text: 'December' }];
		completedCtqParamenterList.processStageSearchQuery='';
		completedCtqParamenterList.monthSearchQuery='';
		completedCtqParamenterList.yearSearchQuery='';
		
		var year = new Date().getFullYear();
		var range = [{value: '', text: 'Year'}, {value: year, text: year}];
		for (var i = 1; i < 10; i++) {
			range.push({value: year - i, text: year - i});
		}
		completedCtqParamenterList.years = range;

		CallRestApi.getRest('factories?start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function(response) {
			completedCtqParamenterList.factories = [{id: '', name: 'Select Factory'}];
			angular.forEach(response.data.data, function(factory, index) {
				completedCtqParamenterList.factories.push({id: factory.id, name: factory.name});
			});
		});
	    	 
 		completedCtqParamenterList.loadProcessStages = function() {
 	    	CallRestApi.getRest('processstages?start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true'
 	 	  			+ '&columns[1][data]=id&columns[1][searchable]=true&columns[1][search][value]=' + completedCtqParamenterList.factoryId + '&order[0][column]=0&order[0][dir]=asc', function(response) {
 	    		var processStages = [{value: '', text: 'Process Stage'}];
 	    		angular.forEach(response.data.data, function(processStage, index){
 	        		processStages.push({value: processStage.name, text: processStage.name});
 	    		});
 	    		completedCtqParamenterList.processStages = processStages;
 	    		completedCtqParamenterList.processStageSearchQuery = '';
 				var query = completedCtqParamenterList.processStageSearchQuery;
 				completedCtqParamenterList.tableInstance.columns(1).search(query).draw();
 	    		
 	    	});
 		}
 		completedCtqParamenterList.loadProcessStages();
 		
		completedCtqParamenterList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("processStage").withTitle('Process Stage').renderWith(processStageHtml),
			DTColumnBuilder.newColumn("parameter").withTitle('Parameter'),
			DTColumnBuilder.newColumn("cellNumber").withTitle('Cell Number'),
			DTColumnBuilder.newColumn("month").withTitle('Month').renderWith(monthHtml),
			DTColumnBuilder.newColumn("year").withTitle('Year'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'ctqparameters', completedCtqParamenterList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		completedCtqParamenterList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			completedCtqParamenterList.tableInstance = datatableObj;
		};
		
		completedCtqParamenterList.processStageSearchQuery = '';
		completedCtqParamenterList.monthSearchQuery = '';
		completedCtqParamenterList.yearSearchQuery = '';

		completedCtqParamenterList.processStageSearchTable = function () {
			var query = completedCtqParamenterList.processStageSearchQuery;
			completedCtqParamenterList.tableInstance.columns(1).search(query).draw();
		};
		completedCtqParamenterList.monthSearchTable = function () {
			var query = completedCtqParamenterList.monthSearchQuery;
			completedCtqParamenterList.tableInstance.columns(4).search(query).draw();
		};
		completedCtqParamenterList.yearSearchTable = function () {
			var query = completedCtqParamenterList.yearSearchQuery;
			completedCtqParamenterList.tableInstance.columns(5).search(query).draw();
		};

		function processStageHtml(data, type, full, meta) {
			if (data)
				return data.name;
			return '';
		}

		function monthHtml(data, type, full, meta) {
			if (data)
				return completedCtqParamenterList.months[data].text;
			return '';
		}

		function actionHtml(data, type, full, meta) {
			var html = '';
			html += '<a ng-click="completedCtqParamenterList.update(' + data + ')" title="Update" class="cursor-pointer" ><span class="icomoon-icon-pencil blue" aria-hidden="true"></span></a>';
			return html;
		}

		completedCtqParamenterList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		completedCtqParamenterList.update = function (id) {
			$scope.ctqParamenterId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/ctq-parameter/tmpl/report.html',
				controller: 'CtqParameterReportCtrl',
				controllerAs: 'ctqParameterReport',
				scope: $scope,
				width: '100%'
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			completedCtqParamenterList.tableInstance.draw();
		});

	});
