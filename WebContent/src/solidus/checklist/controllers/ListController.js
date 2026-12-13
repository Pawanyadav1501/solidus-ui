angular.module('Solidus.Employee').controller('CheckListListCtrl',
    function ($rootScope, $scope, $filter, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi, $window, UtilsService, ENVIRONMENT_TYPE) {

    	 var checkList=this;
		$rootScope.auditType = null;
    	
    	 checkList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("number").withTitle('Number'),
            DTColumnBuilder.newColumn("title").withTitle('Title').renderWith(titleHtml),
            DTColumnBuilder.newColumn("checkListRevision.revisionNumber").withTitle('Revision Number').renderWith(revisionHtml),
            DTColumnBuilder.newColumn("createdOn").withTitle('Date').renderWith(dateHtml),
            DTColumnBuilder.newColumn("assembly").withTitle('Assembly').renderWith(assemblyHtml),
            DTColumnBuilder.newColumn("assembly.drawingNumber").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Part Number' : (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) ? 'Part Code' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'Material Number' : 'Model Number').renderWith(modelNumberHtml),
            DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml)
        ]
    	
    	 var order = [0, 'desc'];
    	 DatatableService.createOTable(this,'checklists',checkList.dtColumns,DTOptionsBuilder,$rootScope, null, order);
    	
    	 checkList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             checkList.tableInstance = datatableObj;
    	 };
    	 
    	 checkList.searchTable = function(index, query){
			$rootScope.errors = [];
	        checkList.tableInstance.columns(index).search(query).draw();
    	 };
    	 
        function assemblyHtml(data, type, full, meta){
        	if(full.assembly)
        		return full.assembly.name;
     	   return '';
     	}
        function modelNumberHtml(data, type, full, meta){
        	if(data)
        		return data;
     	   return '';
     	}
        function dateHtml(data, type, full, meta){
        	if(data)
    			return $filter('date')(new Date(full.createdOn), 'dd-MM-yyyy');
 			else
 				return '';
 			}
        function titleHtml(data, type, full, meta){
        	return html ='<a title="View Details" href="javascript:void(0)" ng-click="checkList.viewDetail('+full.id+')">'+data+'</a>';
        }
        
        function revisionHtml(data, type, full, meta){
        	if(data)
        		return html ='<a title="View Revision History" href="javascript:void(0)" ng-click="checkList.viewRevisionHistory('+full.id+')">'+data+'</a>';
        	return '';
        }
        
   	 	function actionHtml(data, type, full, meta){
	   	 	var html='<div class="dropdown drop">';
				html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
				html+='</button>';
				html+='<ul class="dropdown-menu">';
					html+='<li><a title="Copy Check List" href="javascript:void(0)" ng-click="checkList.copyCheckList('+data+')"><span class="icomoon-icon-copy  green" aria-hidden="true"></span>Copy Check List</a></li>';
				html+='<li><a href="javascript:void(0)" ng-click="checkList.deleteCheckList('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
				html+='</ul>';
				html+='</div>';
			return html;
	    }
 	 
   	    checkList.dtOptions.withOption('fnRowCallback',function (nRow) {
 	        $compile(nRow)($scope);
 	    });
   	    
   	 checkList.deleteCheckList=function(id){
   		 if(id){
   			 if ($window.confirm("Are you sure you want to delete ?")) {
       			 CallRestApi.deleteRest('checklists/'+id,function(response){
       				 	checkList.tableInstance.draw();
        			});
   			 }
   		 }
   	 }
   	 
   	checkList.copyCheckList=function(id){
		 if(id){
			 $scope.checkListId=id;
			 $rootScope.errors =[];
	   		 ngDialog.open({
	   			templateUrl: 'src/solidus/checklist/tmpl/copy-checklist-form.html',
	   			controller:'CopyCheckListFormCtrl',
	   			controllerAs:'copyCheckListForm',
	   			scope: $scope,
	   			width: '29%'
	   			});
		 }
	 }
   	
   	checkList.viewRevisionHistory=function(id){
		$scope.checkListId=id;
		$rootScope.errors =[];
 		ngDialog.open({
 			templateUrl: 'src/solidus/checklist/tmpl/checklist-revision-history.html',
 			controller:'CheckListRevisionHistoryCtrl',
 			controllerAs:'checkListRevisionHistory',
 			scope: $scope,
 			width: '200%'
 			});
 	}
   	
   	checkList.viewDetail=function(id){
		$scope.checkListId=id;
		$rootScope.errors =[];
 		ngDialog.open({
 			templateUrl: 'src/solidus/checklist/tmpl/checklistdetail.html',
 			controller:'CheckListDetailCtrl',
 			controllerAs:'checkDetail',
 			scope: $scope,
 			width: '90%'
 			});
 	}
 	 
	$scope.$on('ngDialog.closed', function (e, $dialog) {
		checkList.tableInstance.draw();
	});
	
   });
