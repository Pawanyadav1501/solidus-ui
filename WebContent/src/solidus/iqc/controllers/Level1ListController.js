angular.module('Solidus.IQC').controller('Level1IQCListCtrl',
	function ($rootScope, DatatableService, DTColumnBuilder, DTOptionsBuilder, CallRestApi, $compile, $scope, ngDialog, $filter, $location, UtilsService, ENVIRONMENT_TYPE) {

		var level1IQCList = this;
		level1IQCList.maxDate = new Date();
		level1IQCList.formMode = false;
		level1IQCList.actionItems = [];
		level1IQCList.actions = [];
		level1IQCList.confirmationOptions = [ {value: true, label: 'Yes'}, {value: false, label: 'No'} ];
    	level1IQCList.isItem = false;

    	level1IQCList.type = 'IQC';
		if($location.path().toLowerCase().includes('pdi'))
			level1IQCList.type = 'PDI';

        if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) {
        	level1IQCList.isItem = true;
        	level1IQCList.actions = [ {value: null, label: 'Select'}, {value: 'approve', label: 'Approve'}, {value: 'approveDeviation', label: 'Approve With Deviation'}, {value: 'reject', label: 'Reject'} ];
        } else
        	level1IQCList.actions = [ {value: null, label: 'Select'}, {value: 'approve', label: 'Approve'}, {value: 'reject', label: 'Reject'} ];

		CallRestApi.getRest('spotbuydefects/forinspections?spotBuyType=IQC&start=0&length=100', function (response) {
			level1IQCList.defects = response.data;
		}, 'level1IQCList');

		level1IQCList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('S. No.'),
			DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.part").withTitle('Part Number').renderWith(objectNumberHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.part.description").withTitle('Part Description').renderWith(stringHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.item").withTitle('Item Number').renderWith(objectNumberHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.item.description").withTitle('Item Description').renderWith(stringHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.distributor").withTitle('Supplier Name').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.manufacture").withTitle('Vendor').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("spotBuyRequest.manufacturingPart").withTitle(level1IQCList.isItem ? 'Preferred Manufacturer Part Number' : 'Manufacturing Part Number').renderWith(objectNumberHtml),
			DTColumnBuilder.newColumn("inspectionType").withTitle('Inspection Type'),
			DTColumnBuilder.newColumn("lotType").withTitle('Lot Type'),
			DTColumnBuilder.newColumn("responsiblePersons").withTitle('Responsible Persons').renderWith(responsiblePersonsHtml),
			DTColumnBuilder.newColumn("answerDefects").withTitle('Defect Details'),
			DTColumnBuilder.newColumn("result").withTitle('Result').renderWith(resultHtml),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Action').renderWith(formActionHtml),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Defect').renderWith(defectHtml),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('PRB Required').renderWith(prbRequiredHtml),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('PRB Number').renderWith(prbNumberHtml),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Comment').renderWith(commentHtml),
			DTColumnBuilder.newColumn("id").notSortable().renderWith(actionsHtml)
		]

        if(level1IQCList.isItem) {
        	level1IQCList.dtColumns[2].visible = false;
        	level1IQCList.dtColumns[3].visible = false;
        	level1IQCList.dtColumns[7].visible = false;
        	level1IQCList.dtColumns[9].visible = false;
        	level1IQCList.dtColumns[10].visible = false;
        	level1IQCList.dtColumns[11].visible = false;
        	level1IQCList.dtColumns[16].visible = false;
        	level1IQCList.dtColumns[17].visible = false;
        	if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo)
        		level1IQCList.dtColumns[8].visible = false;
        } else {
        	level1IQCList.dtColumns[4].visible = false;
        	level1IQCList.dtColumns[5].visible = false;
        	level1IQCList.dtColumns[6].visible = false;
        }

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'iqcs/level1?type=' + level1IQCList.type, level1IQCList.dtColumns, DTOptionsBuilder, $rootScope, null, order);
		
		level1IQCList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			level1IQCList.tableInstance = datatableObj;
		};
		
		level1IQCList.formModeChange = function(value) {
			level1IQCList.formMode = value;
			level1IQCList.dtColumns[14].visible = value;
			level1IQCList.dtColumns[15].visible = value;
			if(!level1IQCList.isItem) {
				level1IQCList.dtColumns[16].visible = value;
				level1IQCList.dtColumns[17].visible = value;
			}
			level1IQCList.dtColumns[18].visible = value;
		}
		level1IQCList.formModeChange(false);

		level1IQCList.searchTable = function (index, query) {
			$rootScope.errors = [];
			level1IQCList.tableInstance.columns(index).search(query).draw();
		};
		level1IQCList.datePickerOptions = {
			singleDatePicker: false,
			locale: {
				format: 'DD-MM-YYYY',
				cancelLabel: 'Clear'
			},
			eventHandlers: {
				'cancel.daterangepicker': function (ev, picker) {
					level1IQCList.date = { startDate: null, endDate: null };
					level1IQCList.tableInstance.columns(1).search('').columns(0).search('').draw();
				},
				'apply.daterangepicker': function (ev, picker) {
					if (level1IQCList.date.startDate && level1IQCList.date.endDate) {
						$rootScope.errors = [];
						var fromDate = $filter('date')(new Date(level1IQCList.date.startDate), 'dd-MM-yyyy');
						var tillDate = $filter('date')(new Date(level1IQCList.date.endDate), 'dd-MM-yyyy');
						level1IQCList.tableInstance.columns(1).search(fromDate).columns(0).search(tillDate).draw();
					}
				}
			}
		};


		level1IQCList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		function stringHtml(data, type, full, meta) {
			if (data)
				return data;
			return '';
		}
		function dateHtml(data, type, full, meta) {
			if (data)
				return $filter('date')(data, 'dd-MM-yyyy');
			return '';
		}

		function objectNameHtml(data, type, full, meta) {
			if (data)
				return data.name;
			return '';
		}

		function statusHtml(data, type, full, meta) {
			if (data === 'SUBMITTED')
				return '<span class="item-status incomplete">Submitted<span>';
			else if (data === 'RE_SUBMITTED')
				return '<span class="item-status pending">Resubmitted<span>';
			return '';
		}

		function objectNumberHtml(data, type, full, meta) {
			if (data)
				return data.number;
			return '';
		}
		
		function responsiblePersonsHtml(data, type, full, meta) {
			var str = '';
			angular.forEach(data, function (value, index) {
				str += value.responsiblePerson.firstName + ' ' + value.responsiblePerson.lastName;
				if(index < data.length - 1)
					str += ', ';
			});
			return str;
		}

		function resultHtml(data, type, full, meta) {
			return data === 'PASSED' ? 'Pass' : data === 'DEFECTED' ? 'Fail' : '';
		}

		function actionsHtml(data, type, full, meta) {
			level1IQCList.actionItems[data] = { spotBuy: {id: data}, action: null };
			return '<a href="javascript:void(0)" ng-click="level1IQCList.report(' + data + ')">Report</a>';
		}
		
		function formActionHtml(data, type, full, meta) {
			return '<select style="min-width: 100px;" ng-model="level1IQCList.actionItems[' + data + '].action" class="form-control" ng-options="option.value as option.label for option in level1IQCList.actions"></select>';
		}
		function defectHtml(data, type, full, meta) {
			return '<select style="min-width: 100px;" ng-model="level1IQCList.actionItems[' + data + '].defect.id" class="form-control" ng-if="level1IQCList.actionItems[' + data + '].action === \'reject\'" ng-options="defect.id as defect.name for defect in level1IQCList.defects"></select>';
		}
		function prbRequiredHtml(data, type, full, meta) {
			return '<select style="min-width: 100px;" ng-model="level1IQCList.actionItems[' + data + '].spotBuy.prbRequired" class="form-control" ng-options="option.value as option.label for option in level1IQCList.confirmationOptions"></select>';
		}
		function prbNumberHtml(data, type, full, meta) {
			return '<input type="text" style="min-width: 100px;" ng-model="level1IQCList.actionItems[' + data + '].spotBuy.prbNumber" ng-if="level1IQCList.actionItems[' + data + '].spotBuy.prbRequired === true" class="form-control" >';
		}
		function commentHtml(data, type, full, meta) {
			return '<textarea style="min-width: 150px;" ng-model="level1IQCList.actionItems[' + data + '].note" rows="2" class="form-control" ></textarea>';
		}
		
		level1IQCList.submit = function() {
			var formData = [];
			angular.forEach(level1IQCList.actionItems, function (actionItem, index) {
				if (actionItem.action)
					formData.push(actionItem);
			});
			if (formData.length > 0) {
				CallRestApi.putRest('iqcs?operation=multipleActions', formData, function (response) {
					level1IQCList.actionItems = [];
					var length = response.data.length;
					if(length > 0) {
						bootbox.alert('Action taken on ' + length + ' records.');
						level1IQCList.tableInstance.draw();
					} else
						bootbox.alert('No action taken.');
				}, null, null);
			} else 
				bootbox.alert('No data selected.');
		}
		
		level1IQCList.report = function (id) {
			$scope.spotBuyId = id;
			$scope.spotBuyReportMode = 'Level1';
			$scope.spotBuyFormMode = level1IQCList.formMode;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/iqc/tmpl/report.html',
				controller: 'IQCReportCtrl',
				controllerAs: 'iqcReport',
				scope: $scope,
				width: '100%'
			});
		}

		if($rootScope.spotBuyId && $rootScope.spotBuyAction)
			level1IQCList.report(parseInt($rootScope.spotBuyId));

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			if(!level1IQCList.formMode)
				level1IQCList.tableInstance.draw();
		});

	});
