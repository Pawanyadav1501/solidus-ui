angular.module('Solidus.SpotBuyRequest').controller('SpotBuyRequestListCtrl',
	function ($rootScope, DatatableService, DTColumnBuilder, DTOptionsBuilder, CallRestApi, $compile, $scope, ngDialog, $filter, UtilsService) {

		var spotBuyRequestList = this;
		spotBuyRequestList.statuses = [{ value: '', label: 'Status' }, { value: 'PENDING', label: 'Pending' },
		{ value: 'REJECTED', label: 'Rejected' }, { value: 'APPROVED', label: 'Approved' }];
		spotBuyRequestList.maxDate = new Date();
		spotBuyRequestList.date = null;
		spotBuyRequestList.totalTime;
		var currentdate = new Date();
		var requestedDate = '';

		spotBuyRequestList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('S. No.'),
			DTColumnBuilder.newColumn("createdOn").withTitle('Requested Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("spotBuyNumber").withTitle('Spot Buy Number'),
			DTColumnBuilder.newColumn("part").withTitle('Part Number').renderWith(objectNumberHtml),
			DTColumnBuilder.newColumn("part.description").withTitle('Part Description'),
			DTColumnBuilder.newColumn("manufacture").withTitle('Manufacturer Name').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("manufacturingPart").withTitle('Manufacturing Part Number').renderWith(objectNumberHtml),
			DTColumnBuilder.newColumn("distributor").withTitle('Distributor').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("requestQuantity").withTitle('Qty'),
			DTColumnBuilder.newColumn("requestedBy").withTitle('Requester').renderWith(requesterHtml),
			DTColumnBuilder.newColumn("status").withTitle('Status').renderWith(statusHtml),
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'spotbuyrequests', spotBuyRequestList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		spotBuyRequestList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			spotBuyRequestList.tableInstance = datatableObj;
		};

		spotBuyRequestList.statusSearchQuery = '';
		spotBuyRequestList.searchTable = function (index, query) {
			$rootScope.errors = [];
			spotBuyRequestList.tableInstance.columns(index).search(query).draw();
		};
		spotBuyRequestList.datePickerOptions = {
			singleDatePicker: false,
			locale: {
				format: 'DD-MM-YYYY',
				cancelLabel: 'Clear'
			},
			eventHandlers: {
				'cancel.daterangepicker': function (ev, picker) {
					spotBuyRequestList.date = { startDate: null, endDate: null };
					spotBuyRequestList.tableInstance.columns(1).search('').columns(0).search('').draw();
				},
				'apply.daterangepicker': function (ev, picker) {
					if (spotBuyRequestList.date.startDate && spotBuyRequestList.date.endDate) {
						$rootScope.errors = [];
						var fromDate = $filter('date')(new Date(spotBuyRequestList.date.startDate), 'dd-MM-yyyy');
						var tillDate = $filter('date')(new Date(spotBuyRequestList.date.endDate), 'dd-MM-yyyy');
						spotBuyRequestList.tableInstance.columns(1).search(fromDate).columns(0).search(tillDate).draw();
					}
				}
			}
		};

		spotBuyRequestList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		function dateHtml(data, type, full, meta) {
			if (data)
				return $filter('date')(data, 'dd-MM-yyyy');
			return '';
		}

		function objectNumberHtml(data, type, full, meta) {
			if (data)
				return data.number;
			return '';
		}
		function objectNameHtml(data, type, full, meta) {
			if (data)
				return data.name;
			return '';
		}

		function requesterHtml(data, type, full, meta) {
			var user = '';
			if (data) {
				user += data.firstName + ' ';
				if (data.middleName)
					user += data.middleName + ' ';
				user += data.lastName;
			}
			return user;
		}
		
		spotBuyRequestList.exportToExcel=function(){
			$rootScope.errors =[];
			UtilsService.downloadExcel(patchFilters('excel?download=spotBuyRequestReports'));
		}
		
		function patchFilters(url) {
			var filterCount = 0;
			if(spotBuyRequestList.date) {
				if(spotBuyRequestList.date.startDate && spotBuyRequestList.date.endDate) {
					var fromDate = $filter('date')(new Date(spotBuyRequestList.date.startDate), 'dd-MM-yyyy');
					var tillDate = $filter('date')(new Date(spotBuyRequestList.date.endDate), 'dd-MM-yyyy');
					url += generateFilterString('createdOn', filterCount++, fromDate);
					url += generateFilterString('id', filterCount++, tillDate);
				}
			}
			if(spotBuyRequestList.spotBuyNumberSearchQuery)
				url += generateFilterString('spotBuyNumber', filterCount++, spotBuyRequestList.spotBuyNumberSearchQuery);
			
			if(spotBuyRequestList.partNumberSearchQuery)
				url += generateFilterString('part', filterCount++, spotBuyRequestList.partNumberSearchQuery);
			
			if(spotBuyRequestList.partDescriptionSearchQuery)
				url += generateFilterString('part.description', filterCount++, spotBuyRequestList.partDescriptionSearchQuery);
			
			if(spotBuyRequestList.manufactureNameSearchQuery)
				url += generateFilterString('manufacture', filterCount++, spotBuyRequestList.manufactureNameSearchQuery);
			
			if(spotBuyRequestList.manufacturingPartSearchQuery)
				url += generateFilterString('manufacturingPart', filterCount++, spotBuyRequestList.manufacturingPartSearchQuery);
			
			if(spotBuyRequestList.distributorSearchQuery)
				url += generateFilterString('distributor', filterCount++, spotBuyRequestList.distributorSearchQuery);
			
			if(spotBuyRequestList.requesterSearchQuery)
				url += generateFilterString('requestedBy', filterCount++, spotBuyRequestList.requesterSearchQuery);
			
			if(spotBuyRequestList.statusSearchQuery)
				url += generateFilterString('status', filterCount++, spotBuyRequestList.statusSearchQuery);
			return url;
		}
		function generateFilterString(field, index, value) {
			var generatedString = '';
			generatedString += '&columns[' + index + '][data]=' + field;
			generatedString += '&columns[' + index + '][searchable]=true';
			generatedString += '&columns[' + index + '][search][value]=' + value;
			return generatedString;
		}
		
		function statusHtml(data, type, full, meta) {
			if (data === 'APPROVED')
				return '<span class="item-status completed cursor-pointer" ng-click="spotBuyRequestList.detail(' + full.id + ')">Approved<span>';
			else if (data === 'REJECTED')
				return '<span class="item-status pending cursor-pointer" ng-click="spotBuyRequestList.detail(' + full.id + ')">Rejected<span>';
			else {
				var userStr = '';
				var dateStr = '';
				var dateStrTime = '';
				if(full.notes.length > 0) {
					var note = full.notes[0];
					if(note.nextLevelResponsiblePerson)
						userStr = ' with ' + note.nextLevelResponsiblePerson.firstName + " " + note.nextLevelResponsiblePerson.lastName;
					dateStr = ' from ' + $filter('date')(note.createdOn, 'dd-MM-yyyy h:mm a');
				}
				else if(full.responsiblePerson) {
					userStr = ' with ' + full.responsiblePerson.firstName + " " + full.responsiblePerson.lastName;
					dateStr = ' from ' + $filter('date')(full.createdOn, 'dd-MM-yyyy h:mm a');
				}
				var levelStr = ' @ ';
				levelStr += full.status === 'SUBMITTED' ? 'Level 1' : full.status === 'LEVEL1_APPROVED' ? 'Level 2' : full.status === 'LEVEL2_APPROVED' ? 'Level 3' : full.status === 'LEVEL3_APPROVED' ? 'Level 4' : '';
				
				
				if(full.status === 'SUBMITTED'){
					if(full.notes.length > 0) {
						
						if(full.notes[0].createdOn != null){
							requestedDate = new Date(full.notes[0].createdOn);
						}else if(full.notes[1].createdOn != null){
							requestedDate = new Date(full.notes[1].createdOn);
						}else if(full.notes[2].createdOn != null){
							requestedDate = new Date(full.notes[2].createdOn);
						}else if(full.notes[3].createdOn != null){
							requestedDate = new Date(full.notes[3].createdOn);
						}else{
							requestedDate = new Date(full.createdOn);
						}
					
					}else{
						requestedDate = new Date(full.createdOn);
					}
					
					spotBuyRequestList.diffenceTime(currentdate, requestedDate);
					
				}else if(full.status === 'LEVEL1_APPROVED'){
					if(full.notes.length > 0) {
						requestedDate = new Date(full.notes[0].createdOn);
						spotBuyRequestList.diffenceTime(currentdate, requestedDate);
					}	
				}else if(full.status === 'LEVEL2_APPROVED'){
					if(full.notes.length > 0) {
						requestedDate = new Date(full.notes[0].createdOn);
						spotBuyRequestList.diffenceTime(currentdate, requestedDate);
					}	
				}else if(full.status === 'LEVEL3_APPROVED'){
					if(full.notes.length > 0) {
						requestedDate = new Date(full.notes[0].createdOn);
						spotBuyRequestList.diffenceTime(currentdate, requestedDate);
					}
				}else {
					spotBuyRequestList.totalTime = null;
				}
				
				if(spotBuyRequestList.totalTime != null)
					var statusStr = 'Pending' + levelStr + userStr + dateStr + ' (Hrs - ' + spotBuyRequestList.totalTime + ')';
				else
					var statusStr = 'Pending' + levelStr + userStr + dateStr;
				return '<span class="item-status incomplete cursor-pointer" ng-click="spotBuyRequestList.detail(' + full.id + ')" style="min-width: 150px;" >' + statusStr + '<span>';
			}
			return '';
		}
		
		spotBuyRequestList.diffenceTime = function(currentdate, requestedDate){
			var hours = parseInt(Math.abs(currentdate - requestedDate) / 36e5);
			var differenceTime  = Math.abs(currentdate - requestedDate);
			var minutes = Math.round(((differenceTime % 86400000) % 3600000) / 60000);
			
			if(minutes == 0){
				minutes += 1;
			}
			spotBuyRequestList.totalTime = hours + " : " + minutes;
			return spotBuyRequestList.totalTime;
		}

		spotBuyRequestList.detail = function (id) {
			$scope.spotBuyRequestId = id;
			$scope.spotBuyRequestMode = null;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy-request/tmpl/detail.html',
				controller: 'SpotBuyRequestDetailCtrl',
				controllerAs: 'spotBuyRequestDetail',
				scope: $scope
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			spotBuyRequestList.tableInstance.draw();
		});

	});
