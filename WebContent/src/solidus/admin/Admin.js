var admin=angular.module('Solidus.Admin', ['Solidus.Common']);
admin.directive('bulkModel', [ '$parse', function($parse) {
	return {
		restrict : 'A',
		link : function(scope, element, attrs) {
			var model = $parse(attrs.bulkModel);
			var modelSetter = model.assign;

			element.bind('change', function() {
				scope.$apply(function() {
					modelSetter(scope.$parent, element[0].files[0]);
					var position= element.data('index');
					var file = scope.bulkUploadFile;
					$('span#file-name-id').html(file.name);
					//scope.uploadImage(position);
				});
			});
		}
	};
} ]);