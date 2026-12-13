angular.module('Solidus.IQC').controller('AllSAPCodeListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, $compile, $filter,
		CallRestApi, UtilsService, $location) {

    	 var allSapCodeList=this;
    	 allSapCodeList.maxDate = new Date();
    	 allSapCodeList.date = null;
    	 allSapCodeList.types = [ {value: '', label: 'Code Group Type'}, {value: 'UD_CODE', label: 'UD Code'}, {value: 'DEFECT_CODE', label: 'Defect Code'} ];

    	 if($location.path().toLowerCase().includes('pending'))
    		 allSapCodeList.isPending = true;

    	 allSapCodeList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('S. No.'),
            DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
            DTColumnBuilder.newColumn("sap.referenceNumber").withTitle('QDisc Number'),
            DTColumnBuilder.newColumn("sap.materialGroup").withTitle('Material Group'),
            DTColumnBuilder.newColumn("sap.materialNumber").withTitle('Material Number'),
            DTColumnBuilder.newColumn("sap.vendorCode").withTitle('Vendor Code'),
            DTColumnBuilder.newColumn("sap.lotNumber").withTitle('Inspection Lot'),
            DTColumnBuilder.newColumn("type").withTitle('Code Type').renderWith(typeHtml),
            DTColumnBuilder.newColumn("codeGroup").withTitle('Code Group').renderWith(objectNameHtml),
            DTColumnBuilder.newColumn("code").withTitle('Code').renderWith(objectNameHtml),
            DTColumnBuilder.newColumn("quantity").withTitle('Quantity'),
            DTColumnBuilder.newColumn("code.description").withTitle('Description')
        ]
    	 
    	    allSapCodeList.dtColumns[3].visible = false;
    	    allSapCodeList.dtColumns[4].visible = false;
    	    allSapCodeList.dtColumns[5].visible = false;

    	 var order=[0, 'desc'];
    	 DatatableService.createOTable(this, allSapCodeList.isPending ? 'sapcodes?getPendingExport' : 'sapcodes', allSapCodeList.dtColumns,DTOptionsBuilder,$rootScope,null,order);
    	
    	 allSapCodeList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             allSapCodeList.tableInstance = datatableObj;
    	 };
 		
    	 allSapCodeList.typeSearchQuery='';
    	 
    	 allSapCodeList.searchTable = function (index, query) {
 			$rootScope.errors = [];
 			allSapCodeList.tableInstance.columns(index).search(query).draw();
 		};
 		
 		allSapCodeList.datePickerOptions = {
 				singleDatePicker: false,
 				locale: {
 					format: 'DD-MM-YYYY',
 					cancelLabel: 'Clear'
 				},
 				eventHandlers: {
 					'cancel.daterangepicker': function (ev, picker) {
 						allSapCodeList.date = { startDate: null, endDate: null };
 						allSapCodeList.tableInstance.columns(1).search('').columns(0).search('').draw();
 					},
 					'apply.daterangepicker': function (ev, picker) {
 						if (allSapCodeList.date.startDate && allSapCodeList.date.endDate) {
 							$rootScope.errors = [];
 							var fromDate = $filter('date')(new Date(allSapCodeList.date.startDate), 'dd-MM-yyyy');
 							var tillDate = $filter('date')(new Date(allSapCodeList.date.endDate), 'dd-MM-yyyy');
 							allSapCodeList.tableInstance.columns(1).search(fromDate).columns(0).search(tillDate).draw();
 						}
 					}
 				}
 			};
    	 
    	 allSapCodeList.dtOptions.withOption('fnRowCallback',function (nRow) {
    	        $compile(nRow)($scope);
    	  });
    	 
    	 function typeHtml(data, type, full, meta){
    		 var typeString = data === 'UD_CODE' ? 'UD Code' : data === 'DEFECT_CODE' ? ' Defect Code' : '';
    		return typeString; 
    	 }
    	 
    	 function objectNameHtml(data, type, full, meta) {
 			if (data)
 				return data.name;
 			return '';
 		}
    	 
    	 function dateHtml(data, type, full, meta) {
 			if (data)
 				return $filter('date')(data, 'dd-MM-yyyy');
 			return '';
 		}
    	 
    	 allSapCodeList.downloadSAPCodes = function(){
 			$rootScope.errors =[];
 			UtilsService.downloadExcel(patchFilters(allSapCodeList.isPending ? 'excel?download=pendingSapCodes' : 'excel?download=sapCodeReport'));
 		}
    	 
    	 function patchFilters(url) {
 			var filterCount = 0;
 			if(allSapCodeList.date) {
 				if(allSapCodeList.date.startDate && allSapCodeList.date.endDate) {
 					var fromDate = $filter('date')(new Date(allSapCodeList.date.startDate), 'dd-MM-yyyy');
 					var tillDate = $filter('date')(new Date(allSapCodeList.date.endDate), 'dd-MM-yyyy');
 					url += generateFilterString('createdOn', filterCount++, fromDate);
 					url += generateFilterString('id', filterCount++, tillDate);
 				}
 			}
 			if(allSapCodeList.referenceNumberSearchQuery)
 				url += generateFilterString('sap.referenceNumber', filterCount++, allSapCodeList.referenceNumberSearchQuery);
 			if(allSapCodeList.materialGroupSearchQuery)
 				url += generateFilterString('sap.materialGroup', filterCount++, allSapCodeList.materialGroupSearchQuery);
 			if(allSapCodeList.materialNumberSearchQuery)
 				url += generateFilterString('sap.materialNumber', filterCount++, allSapCodeList.materialNumberSearchQuery);
 			if(allSapCodeList.vendorCodeSearchQuery)
 				url += generateFilterString('sap.vendorCode', filterCount++, allSapCodeList.vendorCodeSearchQuery);
 			if(allSapCodeList.lotNumberSearchQuery)
 				url += generateFilterString('sap.lotNumber', filterCount++, allSapCodeList.lotNumberSearchQuery);
 			if(allSapCodeList.typeSearchQuery)
 				url += generateFilterString('type', filterCount++, allSapCodeList.typeSearchQuery);
 			return url;
 		}
 		function generateFilterString(field, index, value) {
 			var generatedString = '';
 			generatedString += '&columns[' + index + '][data]=' + field;
 			generatedString += '&columns[' + index + '][searchable]=true';
 			generatedString += '&columns[' + index + '][search][value]=' + value;
 			return generatedString;
 		}

   });
