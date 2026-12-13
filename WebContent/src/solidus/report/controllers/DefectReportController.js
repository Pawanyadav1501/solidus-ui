angular.module('Solidus.Report').controller('DefectReportCtrl',
    function (DatatableService, DTColumnBuilder, DTOptionsBuilder, $rootScope, $compile, $scope, ngDialog, $filter, CallRestApi, UtilsService, ENVIRONMENT_TYPE) {

    	 var defectReport=this;
    	 defectReport.maxDate=new Date(); 
    	 defectReport.date=null;

    	 defectReport.dtColumns = [
             DTColumnBuilder.newColumn("id").withTitle('S. No.'),
             DTColumnBuilder.newColumn("assignInspectionRound").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Part Number' : (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) ? 'Part Code' : 'Model Number').renderWith(modelNumberHtml),
             DTColumnBuilder.newColumn("stageInspection").withTitle('Product Serial No').renderWith(serialNumberHtml),
             DTColumnBuilder.newColumn("defectNote").withTitle('Defect Group'),
             DTColumnBuilder.newColumn("answerText").withTitle('Defect Description'),
             DTColumnBuilder.newColumn("correctionNote").withTitle('Action Taken'),
             DTColumnBuilder.newColumn("stageInspection.stage").withTitle('Stage').renderWith(stageHtml),
             DTColumnBuilder.newColumn("assignInspectionRound.assemblyInspectionRound").withTitle('100 %').renderWith(roundHundredHtml),
             DTColumnBuilder.newColumn("assignInspectionRound.assemblyInspectionRound").withTitle('200 %').renderWith(roundTwoHundredHtml),
             DTColumnBuilder.newColumn("reviewedBy").withTitle('QA'),
             DTColumnBuilder.newColumn("id").withTitle('Defect Info').notSortable().renderWith(actionsHtml)
        ]
    	
 	    	 DatatableService.createOTable(this,'reports?find=defcetReportForAdmin',defectReport.dtColumns,DTOptionsBuilder,$rootScope);
    	
    	 CallRestApi.getRest('factories?start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function(response){
    		 var factories=[{"id":'','name':'SelectOne'}];
    		 if(response.data.data){
    			 angular.forEach(response.data.data,function(value,index) {
    				 var factoryName= value.name;
        			 value.name=factoryName;
    				 factories.push(value);
    			 });
    		 }
    		 defectReport.factories=factories;
         },'defectReport');
    	 
    	 defectReport.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             defectReport.tableInstance = datatableObj;
    	 };
    	 
    	 defectReport.modelNumberSearchQuery='';
    	 defectReport.serialNumberSearchQuery='';
    	 defectReport.factorySearchQuery='';
    	 
    	 defectReport.modelNumberSearchTable = function(){
 	        var query = defectReport.modelNumberSearchQuery;
 	       defectReport.tableInstance.columns(1).search(query).draw();
    	 };
    	 
    	 defectReport.serialNumberSearchTable = function(){
   	        var query = defectReport.serialNumberSearchQuery;
   	       defectReport.tableInstance.columns(2).search(query).draw();
      	 };
      	 
      	defectReport.factorySearchTable = function(){
 	        var query = defectReport.factorySearchQuery;
 	       defectReport.tableInstance.columns(3).search(query).draw();
    	 };
      	 
     	defectReport.datePickerOptions = {
				singleDatePicker: false,
				locale: {
					format: 'DD-MM-YYYY',
					cancelLabel: 'Clear'
				},
				eventHandlers:{
					'cancel.daterangepicker': function(ev, picker) { 
						defectReport.date={startDate: null, endDate: null};
						defectReport.tableInstance.columns(0).search('').columns(4).search('').draw();
					},
					'apply.daterangepicker': function(ev, picker) { 
						if(defectReport.date.startDate && defectReport.date.endDate){
							var fromDate=$filter('date')(new Date(defectReport.date.startDate), 'dd-MM-yyyy');
							var tillDate=$filter('date')(new Date(defectReport.date.endDate), 'dd-MM-yyyy');
							defectReport.tableInstance.columns(0).search(fromDate).columns(4).search(tillDate).draw();
						}
					}
				}
				};
		
    	 function actionsHtml(data, type, full, meta){
    		 return '<a href="javascript:void(0)" ng-click="defectReport.viewDefectDetail('+data+')">Report</a>';
	     }
    	 
    	 function stageHtml(data, type, full, meta){
    		 if(data){
	       			return data.stageName;
	       		}
	       		return '';
    	 }
    	 
    	 function modelNumberHtml(data, type, full, meta){
    		 if(full.assignInspectionRound){
	       			return full.assignInspectionRound.inspection.serialNumber;
	       		}
	       		return '';
    	 }
    	 
    	 function serialNumberHtml(data, type, full, meta){
    		 if(full.assignInspectionRound){
	       			return full.assignInspectionRound.inspection.modelNumber;
	       		}
	       		return '';
    	 }
	 
    	 function roundHundredHtml(data, type, full, meta){
    		 if(data){
    			 if(data.inspectionRound.name === '100 %'){
    				 return full.assignInspectionRound.inspector.firstName+" "+full.assignInspectionRound.inspector.lastName;
    			 }
    			 return '';
	       		}
	       	return '';
	     }
    	 function roundTwoHundredHtml(data, type, full, meta){
    		 if(data){
    			 if(data.inspectionRound.name === '200 %'){
    				 return full.assignInspectionRound.inspector.firstName+" "+full.assignInspectionRound.inspector.lastName;
    			 }
    			 return '';
	       		}
	       	return '';
    	 }
     	 
     	defectReport.dtOptions.withOption('fnRowCallback',function (nRow) {
  	        $compile(nRow)($scope);
  	    });
     	
     	defectReport.viewDefectDetail=function(id){
     		$scope.answerId=id;
    		$rootScope.errors =[];
     		ngDialog.open({
     			templateUrl: 'src/solidus/inspection/tmpl/defect-detail.html',
     			controller:'DefectDetailCtrl',
     			controllerAs:'defectDetail',
     			scope: $scope
     			});
     	}
    	
		$scope.$on('ngDialog.closed', function (e, $dialog) {
			defectReport.tableInstance.draw();
		});
		
   });
