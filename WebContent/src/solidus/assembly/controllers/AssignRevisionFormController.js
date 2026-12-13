angular.module('Solidus.Assembly')
    .controller('AssignRevisionFormCtrl',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route) {
    	
    	var assignRevisionForm=this;
    	assignRevisionForm.assembly={};
    	assignRevisionForm.assembly={'id':$scope.assemblyId};
    	 
    	 CallRestApi.getRest('revisions?getBy=assembly&assemblyId='+$scope.assemblyId+'&start=0&length=100&columns[2][data]=revisionNumber&columns[2][name]=&columns[2][searchable]=true&columns[2][orderable]=true&columns[2][search][value]=&columns[2][search][regex]=false&order[0][column]=2&order[0][dir]=asc',function(response){
    		 assignRevisionForm.revisions=response.data.data;
    	 },'assignRevisionForm');
    	
    	 assignRevisionForm.submit=function(){
    			CallRestApi.putRest('assemblies/assignrevision',assignRevisionForm.assembly,function(response){
    				ngDialog.close();
    			},null,'assignRevisionForm');
    	}
    	 
    	
    });
