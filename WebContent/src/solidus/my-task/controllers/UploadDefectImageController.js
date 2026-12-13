angular.module('Solidus.Mytask').controller('UploadDefectImage',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, BASE_URL, UtilsService, ENVIRONMENT_TYPE) {
		var uploadDefectImage = this;
		uploadDefectImage.appusers = [];
		uploadDefectImage.inspectors = [];
		uploadDefectImage.stages = [];
		uploadDefectImage.selectedStages = [];
		uploadDefectImage.isDefectCategory = false;
		$scope.isWebUpload = false;
		
		if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
			uploadDefectImage.isDefectCategory = true;

		if($scope.answers[$scope.answerIndex].path)
			uploadDefectImage.existingImage = BASE_URL + 'files?start=0&length=100&fileKey=' + $scope.answers[$scope.answerIndex].path;
		else
			uploadDefectImage.existingImage = 'assets/images/user_placeholder.png';
		
		$('#takePhotoDiv').hide();
		$('#uploadProfilePicDiv').find('img#beforePreviewImage').attr('src', $('#profileImg').attr('src'));
		$('#uploadProfilePicDiv').find('img#beforePreviewImage').cropper('destroy');

		CallRestApi.getRest('appusers?get=allInspectors&start=0&length=8000', function (response) {
			angular.forEach(response.data.data, function (value, index) {
				value['name'] = value.firstName + ' ' + value.lastName + '-' + value.userName;
				if ($scope.answers[$scope.answerIndex].defectOwner) {
					if ($scope.answers[$scope.answerIndex].defectOwner.id == value.id) {
						value.ticked = true;
					} else {
						value.ticked = false;
					}

				} else {
					value.ticked = false;
				}
			});
			uploadDefectImage.appusers = response.data.data;
		}, 'uploadDefectImage');

		CallRestApi.getRest('defects?start=0&length=1000&columns[0][data]=name&columns[0][name]=&columns[0][searchable]=true&columns[0][orderable]=true&columns[0][search][value]=&columns[0][search][regex]=false&order[0][column]=0&order[0][dir]=asc', function (response) {
			uploadDefectImage.defects = response.data.data;
			if($scope.defect)
				uploadDefectImage.onDefectChange($scope.defect.id);
		}, 'uploadDefectImage');

		if ($scope.assemblyId) {
			CallRestApi.getRest('stages?getBy=assembly&start=0&length=1000&assemblyId=' + $scope.assemblyId, function (response) {
				angular.forEach(response.data.data, function (value, index) {
					if ($scope.answers[$scope.answerIndex].stage) {
						if ($scope.answers[$scope.answerIndex].stage.id == value.id) {
							value.ticked = true;
						} else {
							value.ticked = false;
						}

					} else {
						value.ticked = false;
					}
				});
				uploadDefectImage.stages = response.data.data;
			}, 'uploadDefectImage');
		}

		uploadDefectImage.fileUpload = function () {
			var files = $('#fileInput').get(0).files;
			if (files && files[0]) {
				var formData = new FormData();
				formData.append('file', $('#fileInput').get(0).files[0]);
				CallRestApi.postRestFile('files', formData, function (response) {
					Webcam.reset();
					$rootScope.uploadedImage = BASE_URL + 'files?start=0&length=100&fileKey=';
					$scope.answers[$scope.answerIndex].path = response.data.filePath;
					ngDialog.close();
				});

			} else {
				ngDialog.close();
			}
		}

		uploadDefectImage.takePhoto = function () {
			$('#uploadProfilePicDiv').hide();
			$('#takePhotoDiv').show();

			Webcam.set({
				width: 250, height: 250, crop_height: 200, crop_width: 200, image_format: 'jpeg',
				jpeg_quality: 90, force_flash: false, flip_horiz: true, fps: 45
			});

			$('#webResultDiv').hide();
			$('img#capturedImage').text("Capture");
			$('.savebtn').attr('id', 'webUpload');
			$scope.isWebUpload = true;
			Webcam.attach('div#liveCamera');

			Webcam.on('live', function () {
				$('#capturebtn').show();
			});
		}

		uploadDefectImage.capturePhoto = function () {
			Webcam.snap(function (data_uri) {
				$('#webResultDiv').show();
				$('img#capturedImage').attr('src', data_uri);
				$('#capturebtn').text("ReCapture");
				$('#imageDataUri').val(data_uri);
			});
		}

		uploadDefectImage.webUpload = function () {
			var imageData = $('#imageDataUri').val();
			if (imageData !== '') {
				var formData = prePareFileFormData(imageData);
				CallRestApi.postRestFile('files', formData, function (response) {
					Webcam.reset();
					ngDialog.close();
					$rootScope.uploadedImage = BASE_URL + 'files?start=0&length=100&fileKey=';
					$scope.answers[$scope.answerIndex].path = response.data.filePath;
				});
			} else {
				ngDialog.close();
			}
		}

		uploadDefectImage.closeCamera = function () {
			Webcam.reset();
		}

		uploadDefectImage.removePhoto = function () {
			$('.savebtn').attr('id', 'removePhoto');
			$('body').find('input[name=profilePicPath]').val('');
			$('body').find('input#profilePicName').val('');
			$('#uploadProfilePicDiv').find('img#beforePreviewImage').cropper('destroy');

			var imgPath = "assets/images/user_placeholder.png";
			$('#uploadProfilePicDiv').find('img#beforePreviewImage').attr('src', imgPath);
			$('#profileImg').attr('src', imgPath)
			$('#uploadProfilePicDiv').show();
			$('#takePhotoDiv').hide();
		}

		$scope.$watch('defect.id', function () {
			$scope.answers[$scope.answerIndex].defect = $scope.defect;
			if($scope.defect) {
				angular.forEach(uploadDefectImage.defects, function (value, index) {
					if(value.id === $scope.defect.id)
						$scope.answers[$scope.answerIndex].defectNote = value.name;
				});
			}
		});

		$scope.$watch('correctionNote', function () {
			$scope.answers[$scope.answerIndex].correctionNote = $scope.correctionNote;
		});
		$scope.$watch('faultType', function () {
			$scope.answers[$scope.answerIndex].faultType = $scope.faultType;
		});
		$scope.$watch('severity', function () {
			$scope.answers[$scope.answerIndex].severity = $scope.severity;
		});
		$scope.$watch('defectCategory', function () {
			$scope.answers[$scope.answerIndex].defectCategory = $scope.defectCategory;
		});

		$scope.$watch('remarks', function () {
			$scope.answers[$scope.answerIndex].remarks = $scope.remarks;
		});

		$scope.defectCategory = $scope.answers[$scope.answerIndex].defectCategory;
		$scope.correctionNote = $scope.answers[$scope.answerIndex].correctionNote;
		$scope.defect = $scope.answers[$scope.answerIndex].defect;
		$scope.remarks = $scope.answers[$scope.answerIndex].remarks;
		$scope.severity = $scope.answers[$scope.answerIndex].severity;
		$scope.faultType = $scope.answers[$scope.answerIndex].faultType;

		function imagePreview($fileInput, $destination) {
			var files = $fileInput.get(0).files;
			if (files && files[0]) {
				var file = files[0];
				var URL = window.URL || window.webkitURL, blobURL;
				blobURL = URL.createObjectURL(file);
				$destination.one('built.cropper', function () {
				}).cropper('reset').cropper('replace', blobURL);

			}
		}
		
		uploadDefectImage.onDefectChange = function(id) {
			var defectName = '';
			angular.forEach(uploadDefectImage.defects, function (defect, index) {
				if(id === defect.id)
					defectName = defect.name;
			});
			if(defectName.toLowerCase() === 'other')
				uploadDefectImage.showRemarks = true;
			else {
				uploadDefectImage.showRemarks = false;
				$scope.remarks = null;
			}
		}

		function prePareFileFormData(imageData) {
			var imageFormat = '';
			if (imageData.match(/^data\:image\/(\w+)/)) {
				imageFormat = RegExp.$1;
			}
			var rawImageData = imageData.replace(/^data\:image\/\w+\;base64\,/, '');
			var blob = new Blob([Webcam.base64DecToArr(rawImageData)], { type: 'image/' + imageFormat });
			var formData = new FormData();
			formData.append('file', blob, "file." + imageFormat.replace(/e/, ''));
			return formData;
		}

		uploadDefectImage.fClickInspector = function (data) {
			if (data.id) {
				$scope.answers[$scope.answerIndex].defectOwner = { 'id': data.id };
			}

		}

		uploadDefectImage.fSelectNoneInspector = function () {
			$scope.answers[$scope.answerIndex].defectOwner = null;
			uploadDefectImage.inspectors = [];
			angular.forEach(uploadDefectImage.appusers, function (value, index) {
				value.ticked = false;
			});
		}

		uploadDefectImage.fResetInspector = function () {
			$scope.answers[$scope.answerIndex].defectOwner = null;
			uploadDefectImage.inspectors = [];

			angular.forEach(uploadDefectImage.appusers, function (value, index) {
				value.ticked = false;
			});
		}

		uploadDefectImage.fClickStage = function (data) {
			if (data.id) {
				$scope.answers[$scope.answerIndex].stage = { 'id': data.id };
			}

		}

		uploadDefectImage.fSelectNoneStage = function () {
			$scope.answers[$scope.answerIndex].defectOwner = null;
			uploadDefectImage.selectedStages = [];
			angular.forEach(uploadDefectImage.stages, function (value, index) {
				value.ticked = false;
			});
		}

		uploadDefectImage.fResetStage = function () {
			$scope.answers[$scope.answerIndex].stage = null;
			uploadDefectImage.selectedStages = [];

			angular.forEach(uploadDefectImage.stages, function (value, index) {
				value.ticked = false;
			});
		}

	});
