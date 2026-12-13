angular.module('Solidus.ProcessAudit').controller('PreProcessAuditFormCtrl',
  function ($rootScope,$scope,CallRestApi,$location,BASE_URL,ngDialog,$routeParams) {
     var preProcessAuditForm=this;
     preProcessAuditForm.inspection={};
		$rootScope.errors = [];
     
     CallRestApi.getRest('factories?start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc',function(response){
    	 preProcessAuditForm.factories=response.data.data;
			if (preProcessAuditForm.factories.length === 1)
				preProcessAuditForm.inspection.factory = { id: preProcessAuditForm.factories[0].id };
     },'preProcessAuditForm');
     
          CallRestApi.getRest('sectors?start=0&length=1000', function (response) {
    	 preProcessAuditForm.sectors=response.data.data;
     },'preProcessAuditForm');
     
		if ($routeParams.auditType) {
			preProcessAuditForm.inspection.auditType = $routeParams.auditType;

			CallRestApi.getRest('auditareas?start=0&length=500&getBy=auditType&auditType=' + preProcessAuditForm.inspection.auditType +
				'&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
    	 preProcessAuditForm.auditareas=response.data.data;
					if (preProcessAuditForm.auditareas.length === 1)
						preProcessAuditForm.inspection.auditArea = { id: preProcessAuditForm.auditareas[0].id };
     },'preProcessAuditForm');
		}
     
     preProcessAuditForm.submitt=function(){
			$rootScope.errors = [];
        CallRestApi.putRest('processaudits?opertaion=preProcessAudit',preProcessAuditForm.inspection,function(response){
        	var url="/processaudits/"+response.data.checkListId+"/"+response.data.id+"/"+response.data.frequency;
    		$location.path(url);
         },null,'preProcessAuditForm');
     }
    	 
});
