angular.module('Solidus.Satge').controller('StageListCtrl',
    function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, CallRestApi, UtilsService, ENVIRONMENT_TYPE) {

    	 var stageList=this;
    	 stageList.disableDeleteBtn = true;
    	 stageList.isStageCategory = (UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorVertiv && UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorTitan && UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorLuminous && UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorLegrand);
    	 
    	 stageList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('<span id="select-all" onclick="selectAll(this);" ></span>').notSortable().renderWith(selectionHtml),
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("stageName").withTitle('Name'),
            DTColumnBuilder.newColumn("assembly").withTitle('Assembly').renderWith(assemblyHtml),
            DTColumnBuilder.newColumn("assembly.product.drawingNumber").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Part Number' : (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) ? 'Part Code' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'Material Number' : 'Model Number'),
            DTColumnBuilder.newColumn("id").notSortable().withTitle('Actions').renderWith(actionHtml),
        ]
    	 
    	 var order=[1, 'desc'];
    	 DatatableService.createOTable(this,'stages',stageList.dtColumns,DTOptionsBuilder,$rootScope,null,order);
    	
    	 stageList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             stageList.tableInstance = datatableObj;
    	 };
    	 stageList.assemblyNameSearchQuery='';
    	 stageList.nameSearchQuery='';
    	 stageList.productModelNumberSearchQuery='';
    	 
    	 stageList.productModelNumberSearchTable = function(){
 	        var query = stageList.productModelNumberSearchQuery;
 	        stageList.tableInstance.columns(4).search(query).draw();
			selectNone();
    	 };
 	 
    	 stageList.assemblyNameSearchTable = function(){
    	        var query = stageList.assemblyNameSearchQuery;
    	        stageList.tableInstance.columns(3).search(query).draw();
    			selectNone();
    	 };
    	 
    	 stageList.nameSearchTable = function(){
 	        var query = stageList.nameSearchQuery;
 	        stageList.tableInstance.columns(2).search(query).draw();
			selectNone();
    	 };
    	 
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop2">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="stageList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
				html += '<li ng-if="stageList.isStageCategory"><a href="javascript:void(0)" ng-click="stageList.updateStageCategory(' + data + ')"><span class=" icomoon-icon-bookmark green" aria-hidden="true"></span>Update stage category</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="stageList.deleteStage('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="stageList.deleteIncompleteInspections('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete Incomplete Inspections</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	 }
    	 
    	 function assemblyHtml(data, type, full, meta){
    		 if(data){
    			 return data.name;
    		 }
  	        return '';
  	     }
    	 
 		function selectionHtml(data, type, full, meta) {
			if(data) {
				return '<span class="select-single" data-id=' + data + ' onclick="selectClick(this)"></span>';
			}
			return '';
		}
 		
    	 stageList.dtOptions.withOption('fnRowCallback',function (nRow) {
    	        $compile(nRow)($scope);
    	  });
    	 
    	 stageList.deleteStage=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('stages/'+id,function(response){
	    				 stageList.tableInstance.draw();
						selectNone();
	     			});
    			 }
    		 }
    	 }
    	 stageList.deleteIncompleteInspections = function(id) {
    		 if(id) {
 				CallRestApi.getRest('inspections?getIncompleteByStage&stageId=' + id + '&start=0&length=100', function(response) {
 					var totalInspections = response.data.length;
 					if(totalInspections === 0) {
 						bootbox.alert('No records found.');
 						return;
 					}
 					bootbox.confirm({
 						message: 'Are you sure you want to delete ' + totalInspections + ' records?',
 						title: 'Delete',
 		                callback: function(data) {
 		                	if(data) {
 		    					CallRestApi.deleteRest('inspections?operation=deleteIncompleteByStage&stageId=' + id, function (response) {
 		    						bootbox.alert('Incomplete inspections deleted successfully.');
 		    					});
 		                	}
 		            	}
 					});
				});
    		 }
    	 }
    	 stageList.deleteMultipleItems = function() {
			var items = [];
			if($window.confirm("Are you sure you want to delete multiple records?")) {
				$('.select-single').each(function() {
					var el = $(this);
					if(el.hasClass('checked')) {
						var item = { id: $(el).data('id') };
						items.push( item );
					}
				});
				CallRestApi.putRest('stages?operation=multipledelete', items, function(response) {
					stageList.tableInstance.draw();
					selectNone();
				});
			}
		}
    	 
    	 stageList.saveOrUpdate=function(id){
    		$scope.stageId=id;
    		$rootScope.errors =[];
      		 ngDialog.open({
      			templateUrl: 'src/solidus/stage/tmpl/form.html?key=vvvvv',
      			controller:'StageFormCtrl',
      			controllerAs:'stageForm',
      			scope: $scope,
      			width: '35%'
      			});
      	}
    	
    	 stageList.updateStageCategory = function(id) {
    		$scope.stageId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/stage/tmpl/stage-category.html',
				controller: 'UpdateStageCategoryFormCtrl',
				controllerAs: 'updateStageCategoryForm',
				scope: $scope,
				width: '30%'
			});
		}
   	
    	 $scope.$on('ngDialog.closed', function (e, $dialog) {
 			stageList.tableInstance.draw();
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
				stageList.disableDeleteBtn = true;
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
				stageList.disableDeleteBtn = false;
			else {
				$('#select-all').removeClass('checked');
				stageList.disableDeleteBtn = true;
			}
			
		}
		
		function selectNone() {
			$('.select-single').each(function() {
				$(this).removeClass('checked');
			});
			$('#select-all').removeClass('checked');
			stageList.disableDeleteBtn = true;
		}
		
   });
