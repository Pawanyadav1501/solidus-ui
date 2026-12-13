angular.module('Solidus.Employee')
    .controller('DisabledEmployeeListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,CallRestApi,$window,$route) {

    	 var disabledEmployeeList=this;
    	 disabledEmployeeList.disableDeleteBtn = true;
    	
    	 disabledEmployeeList.dtColumns = [
   			DTColumnBuilder.newColumn("id").withTitle('<span id="select-all" onclick="selectAll(this);" ></span>').notSortable().renderWith(selectionHtml),
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("firstName").withTitle('Name').renderWith(nameHtml),
            DTColumnBuilder.newColumn("email").withTitle('Email'),
            DTColumnBuilder.newColumn("mobile").withTitle('Mobile'),
            DTColumnBuilder.newColumn("userName").withTitle('Employee User Name'),
            DTColumnBuilder.newColumn("factory").withTitle('Factory').renderWith(factoryHtml),
            DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml)
        ]
    	
    	 var order=[1, "desc"];
    	 DatatableService.createOTable(this,'appusers?get=disabledUsers',disabledEmployeeList.dtColumns,DTOptionsBuilder,$rootScope, null, order);
    	
    	 disabledEmployeeList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             disabledEmployeeList.tableInstance = datatableObj;
    	 };
    	 disabledEmployeeList.nameSearchQuery='';
    	 disabledEmployeeList.emailSearchQuery='';
    	 disabledEmployeeList.mobileSearchQuery='';
    	 disabledEmployeeList.employeeIdSearchQuery='';
    	 
    	 disabledEmployeeList.nameSearchTable = function(){
    	        var query = disabledEmployeeList.nameSearchQuery;
    	        disabledEmployeeList.tableInstance.columns(2).search(query).draw();
    			selectNone();
    	 };
    	 
    	 disabledEmployeeList.employeeIdSearchTable = function(){
 	        var query = disabledEmployeeList.employeeIdSearchQuery;
 	        disabledEmployeeList.tableInstance.columns(5).search(query).draw();
			selectNone();
    	 };
    	 disabledEmployeeList.emailSearchTable = function(){
 	        var query = disabledEmployeeList.emailSearchQuery;
 	        disabledEmployeeList.tableInstance.columns(3).search(query).draw();
			selectNone();
    	 };
    	 disabledEmployeeList.mobileSearchTable = function(){
	        var query = disabledEmployeeList.mobileSearchQuery;
	        disabledEmployeeList.tableInstance.columns(4).search(query).draw();
			selectNone();
    	 };
    	 
        function nameHtml(data, type, full, meta){
     	        return full.firstName+" "+full.lastName;
     	}
   	 	function actionHtml(data, type, full, meta){
	   	 	var html='<div class="dropdown drop">';
				html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
				html+='</button>';
				html+='<ul class="dropdown-menu">';
				html+='<li><a href="javascript:void(0)" ng-click="disabledEmployeeList.enableEmployee('+data+')"><span class="icomoon-icon-user-plus" aria-hidden="true"></span>Active</a></li>';
				html+='<li><a href="javascript:void(0)" ng-click="disabledEmployeeList.deleteEmployee('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
				html+='</ul>';
				html+='</div>';
			return html;
	    }
   	 	
	   	 function factoryHtml(data, type, full, meta) {
			 if(data)
	  			return data.name;
	  		return '';
		 }
 	 
 		function selectionHtml(data, type, full, meta) {
			if(data) {
				return '<span class="select-single" data-id=' + data + ' onclick="selectClick(this)"></span>';
			}
			return '';
		}
 		
   	    disabledEmployeeList.dtOptions.withOption('fnRowCallback',function (nRow) {
 	        $compile(nRow)($scope);
 	    });
   	    
      	 disabledEmployeeList.enableEmployee=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to active?")) {
        			 CallRestApi.putRest('appusers/'+id + '?operation=enable', null, function(response) {
        				 disabledEmployeeList.tableInstance.draw();
         				selectNone();
         			});
    			 }
    		 }
    	 }
      	 
   	 disabledEmployeeList.deleteEmployee=function(id){
		 if(id){
			 if ($window.confirm("Are you sure you want to delete ?")) {
    			 CallRestApi.deleteRest('appusers/'+id,function(response){
    				 disabledEmployeeList.tableInstance.draw();
     				selectNone();
     			});
			 }
		 }
	 }
	 disabledEmployeeList.deleteMultipleItems = function() {
			var items = [];
			if($window.confirm("Are you sure you want to delete multiple records?")) {
				$('.select-single').each(function() {
					var el = $(this);
					if(el.hasClass('checked')) {
						var item = { id: $(el).data('id') };
						items.push( item );
					}
				});
				CallRestApi.putRest('appusers?operation=multipledelete', items, function(response) {
					disabledEmployeeList.tableInstance.draw();
					selectNone();
				});
			}
		}
   	 
		$scope.$on('ngDialog.closed', function (e, $dialog) {
			disabledEmployeeList.tableInstance.draw();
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
				disabledEmployeeList.disableDeleteBtn = true;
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
				disabledEmployeeList.disableDeleteBtn = false;
			else {
				$('#select-all').removeClass('checked');
				disabledEmployeeList.disableDeleteBtn = true;
			}
			
		}
		
		function selectNone() {
			$('.select-single').each(function() {
				$(this).removeClass('checked');
			});
			$('#select-all').removeClass('checked');
			disabledEmployeeList.disableDeleteBtn = true;
		}
		
   });
