angular.module('Solidus.IQC').controller('MyDefectPDIListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$filter,$location,$compile,$window,$route,$rootScope,$scope,CallRestApi) {

    	 var myDefectPDIList=this;
    	 myDefectPDIList.maxDate = new Date();
    	 
    	 myDefectPDIList.type = 'IQC';
 		 if($location.path().toLowerCase().includes('pdi'))
 			myDefectPDIList.type = 'PDI';
    	
    	 myDefectPDIList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('S. No.').renderWith(detailHtml),
            DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
            DTColumnBuilder.newColumn("spotBuy.spotBuySubCategory.modelNumber").withTitle('Model Number').renderWith(stringHtml),
            DTColumnBuilder.newColumn("spotBuy.lotCode").withTitle('Lot Number'),
            DTColumnBuilder.newColumn("sampleInspection.serialNumber").withTitle('Serial Number').renderWith(stringHtml),
            DTColumnBuilder.newColumn("spotBuy.receivedQuantity").withTitle('Lot Quantity'),
            DTColumnBuilder.newColumn("question.questionText").withTitle('Check Point'),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
        ]
    	 
    	 if (myDefectPDIList.type === 'IQC')
    		 myDefectPDIList.dtColumns[4].visible = false;
    	 
    	 var order=[0, 'desc'];
    	 DatatableService.createOTable(this, 'spotbuyanswers/getAllDefects?type=' + myDefectPDIList.type, myDefectPDIList.dtColumns,DTOptionsBuilder,$rootScope,null,order);
    	
    	 myDefectPDIList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             myDefectPDIList.tableInstance = datatableObj;
    	 };
    	 myDefectPDIList.nameSearchQuery='';
    	 
    	 myDefectPDIList.searchTable = function (index, query) {
 			$rootScope.errors = [];
 			myDefectPDIList.tableInstance.columns(index).search(query).draw();
 		};
 		
 		myDefectPDIList.datePickerOptions = {
 				singleDatePicker: false,
 				locale: {
 					format: 'DD-MM-YYYY',
 					cancelLabel: 'Clear'
 				},
 				eventHandlers: {
 					'cancel.daterangepicker': function (ev, picker) {
 						myDefectPDIList.date = { startDate: null, endDate: null };
 						myDefectPDIList.tableInstance.columns(1).search('').columns(0).search('').draw();
 					},
 					'apply.daterangepicker': function (ev, picker) {
 						if (myDefectPDIList.date.startDate && myDefectPDIList.date.endDate) {
 							$rootScope.errors = [];
 							var fromDate = $filter('date')(new Date(myDefectPDIList.date.startDate), 'dd-MM-yyyy');
 							var tillDate = $filter('date')(new Date(myDefectPDIList.date.endDate), 'dd-MM-yyyy');
 							myDefectPDIList.tableInstance.columns(1).search(fromDate).columns(0).search(tillDate).draw();
 						}
 					}
 				}
 		};
    	 
 		function detailHtml(data, type, full, meta) {
			return '<a href="javascript:void(0)" ng-click="myDefectPDIList.viewDefectDetails(' + data + ')">' + data + '</a>';
		}
    	 
    	 function actionHtml(data, type, full, meta){
    		 return '<a href="javascript:void(0)" ng-click="myDefectPDIList.resolve(' + data + ')">Resolve</a>';
    	 }
    	 
    	 function dateHtml(data, type, full, meta) {
 			if (data)
 				return $filter('date')(data, 'dd-MM-yyyy');
 			return '';
 		}
    	 
    	 function stringHtml(data, type, full, meta) {
 			if (data)
 				return data;
 			return '';
 		}
    	 
    	 myDefectPDIList.dtOptions.withOption('fnRowCallback',function (nRow) {
    	        $compile(nRow)($scope);
    	  });
    	 
    	 myDefectPDIList.viewDefectDetails = function (id) {
 			$scope.spotbuyAnswerId = id;
 			$rootScope.errors = [];
 			ngDialog.open({
 				templateUrl: 'src/solidus/iqc/tmpl/defect-detail.html',
 				controller: 'defectDetailPDICtrl',
 				controllerAs: 'defectDetailPDI',
 				scope: $scope
 			});
 		}
    	 
    	 myDefectPDIList.resolve = function (id) {
 			$scope.spotbuyAnswerId = id;
 			$scope.fromMydefect = true;
 			$rootScope.errors = [];
 			ngDialog.open({
 				templateUrl: 'src/solidus/iqc/tmpl/resolve-defect.html',
 				controller: 'ResolveDefectPDICtrl',
 				controllerAs: 'resolveDefectPDI',
 				scope: $scope
 			});
 		}
    	
 		$scope.$on('ngDialog.closed', function (e, $dialog) {
 			myDefectPDIList.tableInstance.draw();
		});
		
   });
