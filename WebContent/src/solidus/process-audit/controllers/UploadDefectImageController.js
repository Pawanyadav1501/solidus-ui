angular.module('Solidus.ProcessAudit').controller('UploadProcessAuditDefectImageCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, BASE_URL, $filter) {
	
		var uploadProcessAuditDefectImage = this;
		$scope.isWebUpload = false;
		uploadProcessAuditDefectImage.inspectors = [];
		uploadProcessAuditDefectImage.defectgroups = [];
		uploadProcessAuditDefectImage.selectedDefectGroup = [];

		CallRestApi.getRest('departments?get=allByOrder&start=0&length=1000', function (response) {
			uploadProcessAuditDefectImage.departments = response.data.data;
		}, 'uploadProcessAuditDefectImage');

		CallRestApi.getRest('ncstages?start=0&length=1000', function (response) {
			uploadProcessAuditDefectImage.ncstages = response.data.data;
		}, 'uploadProcessAuditDefectImage');

		
		uploadProcessAuditDefectImage.nonConformance = {};

		uploadProcessAuditDefectImage.minDate = new Date();

		uploadProcessAuditDefectImage.existingImage = 'assets/images/user_placeholder.png';

		if ($scope.answers[$scope.answerIndex].nonConformance) {
			uploadProcessAuditDefectImage.nonConformance = $scope.answers[$scope.answerIndex].nonConformance;
		}

		if ($scope.answers[$scope.answerIndex].path) {
			uploadProcessAuditDefectImage.existingImage = $rootScope.uploadedImage + $scope.answers[$scope.answerIndex].path;
		}
		
		CallRestApi.getRest('defectgroups?get=allByOrder&start=0&length=1000', function (response) {
			angular.forEach(response.data.data, function (value, index) {
				if(uploadProcessAuditDefectImage.nonConformance.defectGroup){
				    if(uploadProcessAuditDefectImage.nonConformance.defectGroup.id === value.id){
						value.ticked = true;
					}else{
						value.ticked = false;
					}
				}else{
					value.ticked = false;
				}
			});
			uploadProcessAuditDefectImage.defectgroups = response.data.data;
		}, 'uploadProcessAuditDefectImage');

		$('#takePhotoDiv').hide();
		$('#uploadProfilePicDiv').find('img#beforePreviewImage').attr('src', $('#profileImg').attr('src'));
		$('#uploadProfilePicDiv').find('img#beforePreviewImage').cropper('destroy');
		
		uploadProcessAuditDefectImage.onDepartmentChange = function(reset) {
			if(uploadProcessAuditDefectImage.nonConformance.department && uploadProcessAuditDefectImage.nonConformance.department.id) {
				if(reset)
					uploadProcessAuditDefectImage.fSelectNone();
				CallRestApi.getRest('nonconformanceteams?getByDepartment&departmentId=' + uploadProcessAuditDefectImage.nonConformance.department.id + '&start=0&length=1000', function (response) {
					uploadProcessAuditDefectImage.inspectors = [];
		    		 angular.forEach(response.data.members, function(value, index) {
		    			 value.name = value.firstName + ' ' + value.lastName + '-' + value.userName;
		    			 value.ticked = false;
		    			 if (uploadProcessAuditDefectImage.nonConformance) {
			  				if (uploadProcessAuditDefectImage.nonConformance.responsiblePersons) {
								angular.forEach(uploadProcessAuditDefectImage.nonConformance.responsiblePersons, function(responsiblePerson, index) {
									if(responsiblePerson.responsiblePerson.id === value.id)
										value.ticked = true;
								});
							}
		    			 }
		    			 uploadProcessAuditDefectImage.inspectors.push({id: value.id, name: value.name, ticked: value.ticked});
					 });
				}, 'uploadProcessAuditDefectImage');
			}
		}
		uploadProcessAuditDefectImage.onDepartmentChange(false);
		
		uploadProcessAuditDefectImage.fClickInspector = function (data) {
			if (data.id) {
				if(!uploadProcessAuditDefectImage.nonConformance)
					uploadProcessAuditDefectImage.nonConformance = {};
				
				uploadProcessAuditDefectImage.nonConformance.responsiblePersons = [];
				angular.forEach(uploadProcessAuditDefectImage.responsiblePersons, function(responsiblePerson, index) {
					uploadProcessAuditDefectImage.nonConformance.responsiblePersons.push({responsiblePerson: responsiblePerson});
				});

			}
		}
		
		uploadProcessAuditDefectImage.fSelectNone = function() {
			if(uploadProcessAuditDefectImage.nonConformance)
				uploadProcessAuditDefectImage.nonConformance.responsiblePersons = [];
		}
		
		uploadProcessAuditDefectImage.fResetInspector = function () {
			uploadProcessAuditDefectImage.nonConformance.responsiblePersons = [];
		}

		uploadProcessAuditDefectImage.fileUpload = function () {
			var files = $('#fileInput').get(0).files;
			if (files && files[0]) {
				var formData = new FormData();
				formData.append('file', $('#fileInput').get(0).files[0]);
				CallRestApi.postRestFile('files', formData, function (response) {
					Webcam.reset();
					$rootScope.uploadedImage = BASE_URL + 'files?start=0&length=100&fileKey=';
					$scope.answers[$scope.answerIndex].path = response.data.filePath;
					$scope.answers[$scope.answerIndex].nonConformance = uploadProcessAuditDefectImage.nonConformance;
					ngDialog.close();
				});

			} else {
				$scope.answers[$scope.answerIndex].nonConformance = uploadProcessAuditDefectImage.nonConformance;
				ngDialog.close();
			}
		}
		
		uploadProcessAuditDefectImage.defectGroupClick = function (data) {
			uploadProcessAuditDefectImage.nonConformance.defectGroup = { 'id': data.id };
		}
		
		uploadProcessAuditDefectImage.defectGroupReset = function () {
			uploadProcessAuditDefectImage.selectedDefectGroup = [];
			angular.forEach(uploadProcessAuditDefectImage.defectgroups, function (value, index) {
				value.ticked = false;
			});
		}
		
		uploadProcessAuditDefectImage.fSelectNoneDefectGroup = function () {
			uploadProcessAuditDefectImage.selectedDefectGroup = [];
			angular.forEach(uploadProcessAuditDefectImage.defectgroups, function (value, index) {
				value.ticked = false;
			});
		}

		uploadProcessAuditDefectImage.takePhoto = function () {
			$('#uploadProfilePicDiv').hide();
			$('#takePhotoDiv').show();

			Webcam.set({
				width: 200, height: 200, crop_height: 150, crop_width: 150, image_format: 'jpeg',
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

		uploadProcessAuditDefectImage.capturePhoto = function () {
			Webcam.snap(function (data_uri) {
				$('#webResultDiv').show();
				$('img#capturedImage').attr('src', data_uri);
				$('#capturebtn').text("ReCapture");
				$('#imageDataUri').val(data_uri);
			});
		}


		uploadProcessAuditDefectImage.webUpload = function () {
			var imageData = $('#imageDataUri').val();
			if (imageData !== '') {
				var formData = prePareFileFormData(imageData);
				CallRestApi.postRestFile('files', formData, function (response) {
					Webcam.reset();
					ngDialog.close();
					$rootScope.uploadedImage = BASE_URL + 'files?start=0&length=100&fileKey=';
					$scope.answers[$scope.answerIndex].path = response.data.filePath;
					$scope.answers[$scope.answerIndex].nonConformance = uploadProcessAuditDefectImage.nonConformance;
					if (uploadProcessAuditDefectImage.nonConformance.targetDate) {
						uploadProcessAuditDefectImage.nonConformance.targetDate = $filter('date')(new Date(uploadProcessAuditDefectImage.nonConformance.targetDate), 'dd-MM-yyyy');
					}
				});
			} else {
				$scope.answers[$scope.answerIndex].nonConformance = uploadProcessAuditDefectImage.nonConformance;
				if (uploadProcessAuditDefectImage.nonConformance.targetDate) {
					uploadProcessAuditDefectImage.nonConformance.targetDate = $filter('date')(new Date(uploadProcessAuditDefectImage.nonConformance.targetDate), 'dd-MM-yyyy');
				}
				ngDialog.close();
			}
		}

		uploadProcessAuditDefectImage.closeCamera = function () {
			Webcam.reset();
		}

		uploadProcessAuditDefectImage.removePhoto = function () {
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

	});
