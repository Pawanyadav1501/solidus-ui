angular.module('Solidus.Assembly').controller('StageAsembleIntegrationCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	
    	var stageAsembleIntegration=this;
    	stageAsembleIntegration.integration={};
    	stageAsembleIntegration.assembly={};
    	stageAsembleIntegration.form={};
    	stageAsembleIntegration.assembly={'id':$scope.assemblyId};
    	stageAsembleIntegration.subassemblysettings = {dynamicTitle: true,enableSearch: true,scrollableHeight:"200px",scrollable: true,buttonDefaultText: 'Select Sub Assembly'};
    	stageAsembleIntegration.subAssemblies=[];
    	stageAsembleIntegration.stageAsembleIntegrations=[];
    	
    	if($scope.assemblyId)
    	{
    		CallRestApi.getRest('assemblies/'+$scope.assemblyId,function(response){
    			stageAsembleIntegration.integration=response.data;
       	 },'stageAsembleIntegration');
    		
    		CallRestApi.getRest('stages?getBy=assembly&start=0&length=100&assemblyId='+$scope.assemblyId + '&columns[0][data]=ordering&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]=&order[0][column]=0&order[0][dir]=asc',function(response){
    			stageAsembleIntegration.stages=response.data.data;
    			var stageAsembleIntegrations=[];
               	 angular.forEach(response.data.data,function(value,index) {
               		stageAsembleIntegrations.push({'stage':{'id':value.id,'stageName':value.stageName},"assemblies":[]});
                 });
               	stageAsembleIntegration.stageAsembleIntegrations=stageAsembleIntegrations;
               	CallRestApi.getRest('stages?start=0&length=100&getBy=stageSubAssemblyIntegrations&assemblyId='+$scope.assemblyId,function(response){
               		angular.forEach(response.data,function(value,index) {
               			angular.forEach(stageAsembleIntegration.stageAsembleIntegrations,function(stageAsembleIntegration,index) {
                       		if(stageAsembleIntegration.stage.id===value.stage.id)
                       		{
                       			stageAsembleIntegration.assemblies=value.assemblies;
                       		}
                         });
                     });
           	 	},'stageAsembleIntegration');
       	 },'stageAsembleIntegration'); 
       	 
       	CallRestApi.getRest('assemblies?get=childrensForSubAssemblyIntegration&start=0&length=100&assemblyId='+$scope.assemblyId,function(response){
			 var subAssemblies=[];
           	 angular.forEach(response.data.data,function(value,index) {
           		subAssemblies.push({id: value.id, label: value.name});
                  });
           	stageAsembleIntegration.subAssemblieDatas=subAssemblies;
   	 },'stageAsembleIntegration'); 
    	}
    	
    	 stageAsembleIntegration.submit=function(){
    			CallRestApi.postRest('stages?operation=stageSubAssemblyIntegration',stageAsembleIntegration.stageAsembleIntegrations,function(response){
    				ngDialog.close();
    			},null,'stageAsembleIntegration');
    	}
    	 
    	
    	 stageAsembleIntegration.clickOnDropDown = function(){
             dropDownFixPosition($('button'),$('.dropdown-menu'));
             console.log('test--->');
         }
 function dropDownFixPosition(button,dropdown){
       var dropDownTop = button.offset().top + button.outerHeight();
       console.log('test--->'+dropDownTop);
         dropdown.css('top', dropDownTop + "px");
         dropdown.css('left', button.offset().left + "px");
 }
    });
