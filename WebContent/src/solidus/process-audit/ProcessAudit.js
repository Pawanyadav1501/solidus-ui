angular.module('Solidus.ProcessAudit', ['Solidus.Common'])
.directive('fileModel', [ '$parse','$timeout', function($parse,$timeout) {
	return {
		restrict : 'A',
		link : function(scope, element, attrs) {
			var model = $parse(attrs.fileModel);
			var modelSetter = model.assign;

			element.bind('click', function() {
				scope.$apply(function() {
					$timeout(function() {
						$('#fileInput').click();
                    })
				});
			});
		}
	};
} ]).directive('imageModel', [ '$parse', function($parse) {
	return {
		restrict : 'A',
		link : function(scope, element, attrs) {
			var model = $parse(attrs.imageModel);
			var modelSetter = model.assign;

			element.bind('change', function() {
				scope.$apply(function() {
					scope.isWebUpload=false;
					$('#uploadProfilePicDiv').show();
		    		 $('#takePhotoDiv').hide();
		    	     $('.savebtn').attr('id','fileUpload');
					
					var files=$('#fileInput').get(0).files;
					 if (files &&files[0]) {
						  var file= files[0];
						  var  URL = window.URL || window.webkitURL,blobURL;
						  blobURL = URL.createObjectURL(file)
						  ,$('#uploadProfilePicDiv').find('img#beforePreviewImage').attr('src',blobURL);
						  $('img#capturedImage').attr('src',blobURL);
						  $('#imageDataUri').val(blobURL);
					    }
				});
			});
		}
	};
} ]).config(function (LightboxProvider) {
  LightboxProvider.fullScreenMode = true;
});
