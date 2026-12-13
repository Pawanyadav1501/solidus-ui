angular
		.module('Solidus.SpotBuy')
		.controller(
				'UploadSpotBuyDefectImage',
				function($rootScope, $scope, CallRestApi, BASE_URL, $location,
						UtilsService, ENVIRONMENT_TYPE) {

					var uploadSpotBuyDefectImage = this;

					$scope.isWebUpload = false;

					$('#takePhotoDiv').hide();
					$('#uploadProfilePicDiv').find('img#beforePreviewImage')
							.attr('src', $('#profileImg').attr('src'));
					$('#uploadProfilePicDiv').find('img#beforePreviewImage')
							.cropper('destroy');

					var type = 'SPOT_BUY';
					if ($location.path().toLowerCase().includes('iqc'))
						type = UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous ? $rootScope.spotBuyType
								: 'IQC';

					var defectsUrl = 'spotbuydefects/foranswers?spotBuyType='
							+ type + '&start=0&length=100';
					if ($scope.spotBuySubCategoryId
							&& (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv))
						defectsUrl += '&spotBuySubCategoryId='
								+ $scope.spotBuySubCategoryId;
					CallRestApi.getRest(defectsUrl, function(response) {
						uploadSpotBuyDefectImage.defects = response.data;
					}, 'uploadSpotBuyDefectImage');

					uploadSpotBuyDefectImage.fileUpload = function() {
						var files = $('#fileInput').get(0).files;
						if (files && files[0]) {
							var formData = new FormData();
							formData.append('file',
									$('#fileInput').get(0).files[0]);
							CallRestApi
									.postRestFile(
											'files',
											formData,
											function(response) {
												Webcam.reset();
												$rootScope.uploadedImage = BASE_URL
														+ 'files?start=0&length=100&fileKey=';
												$scope.answers[$scope.answerIndex].path = response.data.filePath;
												$scope.closeThisDialog();
											});

						} else {
							$scope.closeThisDialog();
						}
					}

					uploadSpotBuyDefectImage.takePhoto = function() {
						$('#uploadProfilePicDiv').hide();
						$('#takePhotoDiv').show();

						Webcam.set({
							width : 250,
							height : 250,
							crop_height : 200,
							crop_width : 200,
							image_format : 'jpeg',
							jpeg_quality : 90,
							force_flash : false,
							flip_horiz : true,
							fps : 45
						});

						$('#webResultDiv').hide();
						$('img#capturedImage').text("Capture");
						$('.savebtn').attr('id', 'webUpload');
						$scope.isWebUpload = true;
						Webcam.attach('div#liveCamera');

						Webcam.on('live', function() {
							$('#capturebtn').show();
						});
					}

					uploadSpotBuyDefectImage.capturePhoto = function() {
						Webcam.snap(function(data_uri) {
							$('#webResultDiv').show();
							$('img#capturedImage').attr('src', data_uri);
							$('#capturebtn').text("ReCapture");
							$('#imageDataUri').val(data_uri);
						});
					}

					uploadSpotBuyDefectImage.webUpload = function() {
						var imageData = $('#imageDataUri').val();
						if (imageData !== '') {
							var formData = prePareFileFormData(imageData);
							CallRestApi
									.postRestFile(
											'files',
											formData,
											function(response) {
												Webcam.reset();
												$scope.closeThisDialog();
												$rootScope.uploadedImage = BASE_URL
														+ 'files?start=0&length=100&fileKey=';
												$scope.answers[$scope.answerIndex].path = response.data.filePath;
											});
						} else {
							$scope.closeThisDialog();
						}
					}

					uploadSpotBuyDefectImage.closeCamera = function() {
						Webcam.reset();
					}

					uploadSpotBuyDefectImage.removePhoto = function() {
						$('.savebtn').attr('id', 'removePhoto');
						$('body').find('input[name=profilePicPath]').val('');
						$('body').find('input#profilePicName').val('');
						$('#uploadProfilePicDiv')
								.find('img#beforePreviewImage').cropper(
										'destroy');

						var imgPath = "assets/images/user_placeholder.png";
						$('#uploadProfilePicDiv')
								.find('img#beforePreviewImage').attr('src',
										imgPath);
						$('#profileImg').attr('src', imgPath)
						$('#uploadProfilePicDiv').show();
						$('#takePhotoDiv').hide();
					}

					$scope
							.$watch(
									'defect.id',
									function() {
										$scope.answers[$scope.answerIndex].defect = $scope.defect;
									});
					$scope
							.$watch(
									'defectNote',
									function() {
										$scope.answers[$scope.answerIndex].defectNote = $scope.defectNote;
									});

					$scope.defect = $scope.answers[$scope.answerIndex].defect;
					$scope.defectNote = $scope.answers[$scope.answerIndex].defectNote;

					function imagePreview($fileInput, $destination) {
						var files = $fileInput.get(0).files;
						if (files && files[0]) {
							var file = files[0];
							var URL = window.URL || window.webkitURL, blobURL;
							blobURL = URL.createObjectURL(file);
							$destination.one('built.cropper', function() {
							}).cropper('reset').cropper('replace', blobURL);

						}
					}

					function prePareFileFormData(imageData) {
						var imageFormat = '';
						if (imageData.match(/^data\:image\/(\w+)/)) {
							imageFormat = RegExp.$1;
						}
						var rawImageData = imageData.replace(
								/^data\:image\/\w+\;base64\,/, '');
						var blob = new Blob([ Webcam
								.base64DecToArr(rawImageData) ], {
							type : 'image/' + imageFormat
						});
						var formData = new FormData();
						formData.append('file', blob, "file."
								+ imageFormat.replace(/e/, ''));
						return formData;
					}

				});
