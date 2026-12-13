angular.module('Solidus.Common')
    .service('DatatableService',function(DatatableConfig,$http) {
            var service = this;
            
            service.createOTable=function(vm,urlSuffix,aoColumns,DTOptionsBuilder,$rootScope,length,order){
            	DatatableConfig.createDefaultOTable(vm,urlSuffix,aoColumns,DTOptionsBuilder,$rootScope,length,$http,order);
             }

          
        }
    );
