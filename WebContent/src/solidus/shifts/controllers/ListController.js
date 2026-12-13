angular.module('Solidus.Shifts')
    .controller('ShiftsListCtrl',
        function ($rootScope,$scope,DatatableService,DTColumnBuilder,DTOptionsBuilder,ngDialog,$compile,$filter,CallRestApi,$window,$route) {

    	 var shiftsList=this;
    	
    	 shiftsList.dtColumns = [
            DTColumnBuilder.newColumn("id").withTitle('ID'),
            DTColumnBuilder.newColumn("name").withTitle('Name'),
            DTColumnBuilder.newColumn('startTime').withTitle('Start Time').renderWith(timeHtml),
            DTColumnBuilder.newColumn("endTime").withTitle('End Time').renderWith(timeHtml),
            DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml)
        ]
    	
    	 DatatableService.createOTable(this,'shifts',shiftsList.dtColumns,DTOptionsBuilder,$rootScope);
    	
    	 shiftsList.dtInstanceCallback = function(dtInstance){
             var datatableObj = dtInstance.DataTable;
             shiftsList.tableInstance = datatableObj;
    	 };
    	 shiftsList.nameSearchQuery='';
    	 
    	 shiftsList.nameSearchTable = function(){
    	        var query = shiftsList.nameSearchQuery;
    	        shiftsList.tableInstance.columns(1).search(query).draw();
    	 };
    	
    	 function timeHtml(data, type, full, meta){
  	        return getTimeWithAmPm(data);
  	      }
    	 
    		 function getTimeWithAmPm(time){
    				var date = new Date(time);
    				//date.setHours(date.getHours() - 5); // set Hours to 5 hours later
    	    		// date.setMinutes(date.getMinutes() - 30);
    				date = new Date(date.getTime() + date.getTimezoneOffset() * 60 * 1000);
    				var minutes=date.getMinutes();
    				if(date.getMinutes()<10){
    					minutes = '0'+date.getMinutes();
    				}
    				
    				if(date.getHours() < 12 &&  date.getHours() > 0){
    					return date.getHours()+':'+minutes+' AM';
    				}else if(date.getHours() == 0){
    					return '12:'+minutes+'  AM';
    				}else if(date.getHours() == 12){
    					return date.getHours()+':'+minutes+'  PM';
    				}
    				return '0'+date.getHours()-12+':'+minutes+' PM';
    			}
    	 
    	 function actionHtml(data, type, full, meta){
    		 var html='<div class="dropdown drop2">';
	 			html+='<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';   	 			
	 			html+='</button>';
	 			html+='<ul class="dropdown-menu">';
	 			html+='<li><a href="javascript:void(0)" ng-click="shiftsList.saveOrUpdate('+data+')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
	 			html+='<li><a href="javascript:void(0)" ng-click="shiftsList.deleteShift('+data+')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
	 			html+='</ul>';
	 			html+='</div>';
	 		return html;
    	  }
     	 
    	 shiftsList.dtOptions.withOption('fnRowCallback',function (nRow) {
  	        $compile(nRow)($scope);
     	 });
    	 
    	 shiftsList.deleteShift=function(id){
    		 if(id){
    			 if ($window.confirm("Are you sure you want to delete ?")) {
	    			 CallRestApi.deleteRest('shifts/'+id,function(response){
	    	    			shiftsList.tableInstance.draw();
	     			});
    			 }
    		 }
    	 }
     	 
    	 shiftsList.saveOrUpdate=function(id){
      		$scope.shiftsId=id;
      		$rootScope.errors =[];
        		 ngDialog.open({
        			templateUrl: 'src/solidus/shifts/tmpl/form.html',
        			controller:'ShiftFormCtrl',
        			controllerAs:'shiftForm',
        			scope: $scope
        			});
        	}
     	 
    		$scope.$on('ngDialog.closed', function (e, $dialog) {
    			shiftsList.tableInstance.draw();
    		});
    		
   });
