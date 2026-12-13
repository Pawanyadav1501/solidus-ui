angular.module('Solidus.Employee')
    .controller('EmployeeListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,CallRestApi,$window,$route) {

    	 var employeeList=this;
    	 employeeList.disableDeleteBtn = true;
    	
    	 employeeList.dtColumns = [
   			DTColumnBuilder.newColumn("id").withTitle('<span id="select-all" onclick="selectAll(this);" ></span>').notSortable().renderWith(selectionHtml),
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("firstName").withTitle('Name').renderWith(nameHtml),
            DTColumnBuilder.newColumn("email").withTitle('Email'),
            DTColumnBuilder.newColumn("mobile").withTitle('Mobile'),
            DTColumnBuilder.newColumn("userName").withTitle('Employee User Name'),
            DTColumnBuilder.newColumn("roles").withTitle('Employee Roles').renderWith(roleHtml),
            DTColumnBuilder.newColumn("factory").withTitle('Factory').renderWith(factoryHtml),
            DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml)
        ]
    	
    	 var order=[1, "desc"];
    	 DatatableService.createOTable(this,'appusers',employeeList.dtColumns,DTOptionsBuilder,$rootScope, null, order);
    	
    	 employeeList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             employeeList.tableInstance = datatableObj;
    	 };
    	 employeeList.nameSearchQuery='';
    	 employeeList.emailSearchQuery='';
    	 employeeList.mobileSearchQuery='';
    	 employeeList.employeeIdSearchQuery='';
    	 
    	 employeeList.nameSearchTable = function(){
    	        var query = employeeList.nameSearchQuery;
    	        employeeList.tableInstance.columns(2).search(query).draw();
    			selectNone();
    	 };
    	 
    	 employeeList.employeeIdSearchTable = function(){
 	        var query = employeeList.employeeIdSearchQuery;
 	        employeeList.tableInstance.columns(5).search(query).draw();
			selectNone();
    	 };
    	 employeeList.emailSearchTable = function(){
 	        var query = employeeList.emailSearchQuery;
 	        employeeList.tableInstance.columns(3).search(query).draw();
			selectNone();
    	 };
    	 employeeList.mobileSearchTable = function(){
	        var query = employeeList.mobileSearchQuery;
	        employeeList.tableInstance.columns(4).search(query).draw();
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
				html+='<li><a href="javascript:void(0)" ng-click="employeeList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
				html+='<li><a title="Resend Crediental" href="javascript:void(0)" ng-click="employeeList.resendCreandital('+data+')"><span class="fa fa-envelope-o green" aria-hidden="true"></span> Resend Crediental</a></li>';
				html+='<li><a title="Reset Crediental" href="javascript:void(0)" ng-click="employeeList.viewCreandital('+data+')"><span class="icomoon-icon-key-2 yellow" aria-hidden="true"></span>Reset Crediental</a></li>';
				html+='<li><a href="javascript:void(0)" ng-click="employeeList.disableEmployee('+data+')"><span class="icomoon-icon-user-block" aria-hidden="true"></span>Inactive</a></li>';
				html+='<li><a href="javascript:void(0)" ng-click="employeeList.deleteEmployee('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
				html+='</ul>';
				html+='</div>';
			return html;
	    }
   	 	
	   	 function factoryHtml(data, type, full, meta) {
			 if(data)
	  			return data.name;
	  		return '';
		 }
	   	 
	   	function roleHtml(data, type, full, meta) {
			var roles = ''
			if(data) {
				for(var i = 0; i < data.length; i++) {
					if(i != 0)
						roles += ', ';
					roles = roles + data[i].displayName;
					}
			}
			return roles;
		} 
	  
 		function selectionHtml(data, type, full, meta) {
			if(data) {
				return '<span class="select-single" data-id=' + data + ' onclick="selectClick(this)"></span>';
			}
			return '';
		}
 		
   	    employeeList.dtOptions.withOption('fnRowCallback',function (nRow) {
 	        $compile(nRow)($scope);
 	    });
   	    
   	 employeeList.disableEmployee=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to inactive?")) {
        			 CallRestApi.putRest('appusers/'+id + '?operation=disable', null, function(response) {
        				 employeeList.tableInstance.draw();
         				selectNone();
         			});
    			 }
    		 }
    	 }
      	 
   	 employeeList.deleteEmployee=function(id){
		 if(id){
			 if ($window.confirm("Are you sure you want to delete ?")) {
    			 CallRestApi.deleteRest('appusers/'+id,function(response){
    				 employeeList.tableInstance.draw();
     				selectNone();
     			});
			 }
		 }
	 }
	 employeeList.deleteMultipleItems = function() {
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
					employeeList.tableInstance.draw();
					selectNone();
				});
			}
		}
   	 
   	employeeList.resendCreandital=function(id){
		 if(id){
			 if ($window.confirm("Are you sure do you want to resend password ?")) {
   			 CallRestApi.postRest('appusers/resendcredentials?appUserId='+id,null,function(response){
					employeeList.tableInstance.draw();
					selectNone();
    			});
			 }
		 }
	 }
   	
   	employeeList.viewCreandital=function(id){
		 if(id){
			 $scope.employeeId=id;
			 $rootScope.errors =[];
	   		 ngDialog.open({
	   			templateUrl: 'src/solidus/employee/tmpl/view-password.html',
	   			controller:'ViewPasswordFormCtrl',
	   			controllerAs:'viewPasswordForm',
	   			scope: $scope,
	   			width: '29%'
	   			});
		 }
	 }
 	 
   	 employeeList.saveOrUpdate=function(id){
 		$scope.employeeId=id;
 		$rootScope.errors =[];
   		 ngDialog.open({
   			templateUrl: 'src/solidus/employee/tmpl/form.html',
   			controller:'EmployeeFormCtrl',
   			controllerAs:'employeeForm',
   			scope: $scope,
   			});
   	}
    	
		$scope.$on('ngDialog.closed', function (e, $dialog) {
			employeeList.tableInstance.draw();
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
				employeeList.disableDeleteBtn = true;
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
				employeeList.disableDeleteBtn = false;
			else {
				$('#select-all').removeClass('checked');
				employeeList.disableDeleteBtn = true;
			}
			
		}
		
		function selectNone() {
			$('.select-single').each(function() {
				$(this).removeClass('checked');
			});
			$('#select-all').removeClass('checked');
			employeeList.disableDeleteBtn = true;
		}
		
   });
