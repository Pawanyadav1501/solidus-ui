angular.module('Solidus.Code').controller('CodeListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,$window,$route,CallRestApi,$routeParams) {

    	 var codeList=this;
    	 
    	 codeList.types = [ {value: '', label: 'Code Group Type'}, {value: 'UD_CODE', label: 'UD Code'}, {value: 'DEFECT_CODE', label: 'Defect Code'} ];
    	
    	 codeList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("name").withTitle('Name'),
            DTColumnBuilder.newColumn("description").withTitle('Description'),
            DTColumnBuilder.newColumn("codeGroup").withTitle('Code Group').renderWith(codeGroupHtml),
            DTColumnBuilder.newColumn("codeGroup.type").withTitle('Code Group Type').renderWith(typeHtml),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
        ]
    	 
    	 var order=[0, 'desc'];
    	 DatatableService.createOTable(this,'codes',codeList.dtColumns,DTOptionsBuilder,$rootScope,null,order);
    	
    	 codeList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             codeList.tableInstance = datatableObj;
    	 };
    	 codeList.typeSearchQuery='';
    	 codeList.searchTable = function(index, query){
    		 $rootScope.errors = [];
    	     codeList.tableInstance.columns(index).search(query).draw();
    	 };
  
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop2">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="codeList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="codeList.deleteCode('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	 }
    	 
    	 codeList.dtOptions.withOption('fnRowCallback',function (nRow) {
    	        $compile(nRow)($scope);
    	  });
    	 
    	 function typeHtml(data, type, full, meta){
    		 var typeString = data === 'UD_CODE' ? 'UD Code' : data === 'DEFECT_CODE' ? ' Defect Code' : '';
    		return typeString; 
    	 }
    	 
    	 function codeGroupHtml(data, type, full, meta) {
 			if(data)
 				return data.name;
 			return '';
 		}
   
    	 codeList.deleteCode=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('codes/'+id,function(response){
	    		 			codeList.tableInstance.draw();
	     			});
    			 }
    		 }
    	 }
    	 
    	 codeList.saveOrUpdate=function(id){
    		$scope.codeId=id;
    		$rootScope.errors =[];
      		 ngDialog.open({
      			templateUrl: 'src/solidus/code/tmpl/form.html?key=vvvvv',
      			controller:'CodeFormCtrl',
      			controllerAs:'codeForm',
      			scope: $scope,
      			width: '35%'
      			});
      	}
    	
 		$scope.$on('ngDialog.closed', function (e, $dialog) {
 			codeList.tableInstance.draw();
		});
 		
 		function selectNone() {
			$('.select-single').each(function() {
				$(this).removeClass('checked');
			});
			$('#select-all').removeClass('checked');
			questionList.disableDeleteBtn = true;
		}
		
   });
