angular.module('Solidus.RedirectSSO').controller('RedirectSSOCtrl',
    function ($scope, $rootScope, $window, $localStorage, uuid) {
        var redirectSSO =this;
      
        $rootScope.$broadcast('onCurrentUser',$localStorage.logedInUser);
        
        var code_challenge=uuid.v4()+'-'+uuid.v4();
        var state=uuid.v4()+'-'+uuid.v4();
        $localStorage.code_challenge=code_challenge;
        $localStorage.state=state;
        var url = 'https://ping-sso.schneider-electric.com/as/authorization.oauth2?scope=openid profile&response_type=code&client_id=qdisc_prod&redirect_uri=https://qdisc.gladminds.co/authentication&' + 'code_challenge=' + code_challenge + '&' + 'acr_values=urn:acr:form&' + 'state=' + state;
        $window.location.href =url;
    });
