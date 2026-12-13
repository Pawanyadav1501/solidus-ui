angular.module('Solidus.CTQParamenter').controller('PreCTQParamenterFormCtrl',function ($rootScope,$scope,CallRestApi,$location,BASE_URL,ngDialog,$routeParams) {
     var preCTQParamenterForm=this;
     preCTQParamenterForm.ctqParamenter={};
     
     CallRestApi.getRest('processstages?start=0&length=1000',function(response){
    	 preCTQParamenterForm.processstages=response.data.data;
     },'preCTQParamenterForm');
     
     preCTQParamenterForm.submitt=function(){
        CallRestApi.putRest('ctqparameters?opertaion=preCTQParameter',preCTQParamenterForm.ctqParamenter,function(response){
        	var url;
        	if(response.data){
        		url="/ctqparameterforms/"+response.data.id;
        	}else{
        		url="/samplectqparameterforms/"+preCTQParamenterForm.ctqParamenter.processStage.id;
        	}
    		$location.path(url);
         },null,'preCTQParamenterForm');
     }
    	 
});
