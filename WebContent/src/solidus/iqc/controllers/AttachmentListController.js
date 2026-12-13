angular.module('Solidus.IQC').controller('AttachmentListCtrl',
	function ($rootScope, $scope, CallRestApi, BASE_URL, ngDialog, Lightbox, UtilsService) {

		var attachmentList = this;
		attachmentList.isImage =  false;
		if ($scope.faultIntimationId) {
			CallRestApi.getRest('faultintimations?start=0&length=10&getFaultIntimationAttachmentsByFins&id=' + $scope.faultIntimationId, function (response) {
				
				angular.forEach(response.data, function (value, index) {
					var attach;
					var attachment = "Attachment";
					index++;
					
						value.imageUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + value.attachment;
						
						if(value.attachment){
							if(value.attachment.includes("jpg") || value.attachment.includes("png"))
							  attachmentList.isImage =  true;
							
							value.attach = attachment +" "+ index + value.attachment.substr(21);
						}
						
						
						
				});
				attachmentList.attachments = response.data;
			});
		}
		
		attachmentList.downloadFile = function (fileKey) { 
			UtilsService.downloadFile(fileKey);
		}
		
		attachmentList.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

});
