angular.module('Solidus.IQC').controller('IncompleteSkippedIQCListCtrl',
	function ($rootScope, DatatableService, DTColumnBuilder, DTOptionsBuilder, $compile, $scope, ngDialog, $filter, $window) {

		var incompleteSkippedIQCList = this;
		incompleteSkippedIQCList.maxDate = new Date();
		incompleteSkippedIQCList.disableSubmitBtn = true;

		incompleteSkippedIQCList.dtColumns = [
  			DTColumnBuilder.newColumn("id").withTitle('<span id="select-all" onclick="selectAll(this);" ></span>').notSortable().renderWith(selectionHtml),
			DTColumnBuilder.newColumn("id").withTitle('S. No.'),
			DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("sap.date").withTitle('SAP Date').renderWith(dateHtml),
			DTColumnBuilder.newColumn("sap.lotNumber").withTitle('Inspection Lot'),
			DTColumnBuilder.newColumn("sap.materialGroup").withTitle('Material Group'),
			DTColumnBuilder.newColumn("sap.materialNumber").withTitle('Material Number'),
			DTColumnBuilder.newColumn("sap.materialDescription").withTitle('Material Description'),
			DTColumnBuilder.newColumn("sap.vendorCode").withTitle('Vendor'),
			DTColumnBuilder.newColumn("sapReference").withTitle('QDisc Number'),
			DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionsHtml)
		]

		var order = [0, 'desc'];
		DatatableService.createOTable(this, 'iqcs/incompleteskipped', incompleteSkippedIQCList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		incompleteSkippedIQCList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			incompleteSkippedIQCList.tableInstance = datatableObj;
		};

		incompleteSkippedIQCList.searchTable = function (index, query) {
			$rootScope.errors = [];
			incompleteSkippedIQCList.tableInstance.columns(index).search(query).draw();
		};
		incompleteSkippedIQCList.datePickerOptions = {
			singleDatePicker: false,
			locale: {
				format: 'DD-MM-YYYY',
				cancelLabel: 'Clear'
			},
			eventHandlers: {
				'cancel.daterangepicker': function (ev, picker) {
					incompleteSkippedIQCList.date = { startDate: null, endDate: null };
					incompleteSkippedIQCList.tableInstance.columns(2).search('').columns(1).search('').draw();
				},
				'apply.daterangepicker': function (ev, picker) {
					if (incompleteSkippedIQCList.date.startDate && incompleteSkippedIQCList.date.endDate) {
						$rootScope.errors = [];
						var fromDate = $filter('date')(new Date(incompleteSkippedIQCList.date.startDate), 'dd-MM-yyyy');
						var tillDate = $filter('date')(new Date(incompleteSkippedIQCList.date.endDate), 'dd-MM-yyyy');
						incompleteSkippedIQCList.tableInstance.columns(2).search(fromDate).columns(1).search(tillDate).draw();
					}
				}
			}
		};


		incompleteSkippedIQCList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		function selectionHtml(data, type, full, meta) {
			if(data)
				return '<span class="select-single" data-id=' + data + ' onclick="selectClick(this)"></span>';
			return '';
		}

		function dateHtml(data, type, full, meta) {
			if (data)
				return $filter('date')(data, 'dd-MM-yyyy');
			return '';
		}

		function actionsHtml(data, type, full, meta) {
			return '<a ng-click="incompleteSkippedIQCList.continueIQC(' + data + ')">Submit SAP Codes</a>';
		}

		incompleteSkippedIQCList.continueIQC = function (id, inspectionSkipped) {
			if (id) {
				$rootScope.errors = [];
				$scope.spotBuyId = id;
				$scope.submitMode = 'submit';
				ngDialog.open({
					templateUrl: 'src/solidus/iqc/tmpl/summary-form.html',
					controller: 'SummaryFormCtrl',
					controllerAs: 'summaryForm',
					scope: $scope,
					width: '90%'
				});
			}
		}

		incompleteSkippedIQCList.submitMultipleItems = function() {
			var iqcs = [];
			if($window.confirm("Are you sure you want to submit multiple records?")) {
				$('.select-single').each(function() {
					var el = $(this);
					if(el.hasClass('checked')) {
						var iqc = { id: $(el).data('id') };
						iqcs.push( iqc );
					}
				});
				$rootScope.errors = [];
				$scope.iqcs = iqcs;
				ngDialog.open({
					templateUrl: 'src/solidus/iqc/tmpl/multiple-sap-code-form.html',
					controller: 'MultipleSAPCodeFormCtrl',
					controllerAs: 'multipleSAPCodeForm',
					scope: $scope,
					width: '90%'
				});
			}
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			incompleteSkippedIQCList.tableInstance.draw();
			selectNone();
		});

		selectAll = function(el) {
			$(el).toggleClass('checked');
			if( $(el).hasClass('checked') ) {
				$('.select-single').each(function() {
					$(this).addClass('checked');
				});
				selectClick();
			} else {
				$('.select-single').each(function() {
					$(this).removeClass('checked');
				});
				incompleteSkippedIQCList.disableSubmitBtn = true;
			}
		}
		selectClick = function(el) {
			var total = 0;
			var checked = 0;
			$(el).toggleClass('checked');
			$('.select-single').each(function() {
				if($(this).hasClass('checked'))
					checked++;
				total++;
			});
			if(checked == total)
				$('#select-all').addClass('checked');
			else
				$('#select-all').removeClass('checked');
			if(checked > 0)
				incompleteSkippedIQCList.disableSubmitBtn = false;
			else {
				$('#select-all').removeClass('checked');
				incompleteSkippedIQCList.disableSubmitBtn = true;
			}
		}
		function selectNone() {
			$('.select-single').each(function() {
				$(this).removeClass('checked');
			});
			$('#select-all').removeClass('checked');
			incompleteSkippedIQCList.disableSubmitBtn = true;
		}
		

	});
