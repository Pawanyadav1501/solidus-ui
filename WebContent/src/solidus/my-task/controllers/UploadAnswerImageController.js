angular.module('Solidus.Mytask')
    .controller('UploadAnswerImage',
        function ($rootScope,$scope,CallRestApi,ngDialog,$route,BASE_URL) {
    	 var uploadAnswerImage=this;
    	 $scope.isWebUpload=false;
    	 
		 $('#takePhotoDiv').hide();
		 $('#uploadProfilePicDiv').find('img#beforePreviewImage').attr('src',$('#profileImg').attr('src'));
		 $('#uploadProfilePicDiv').find('img#beforePreviewImage').cropper('destroy');
    	 
		if($scope.answers[$scope.answerIndex].answerImage)
			uploadAnswerImage.existingImage = BASE_URL + 'files?start=0&length=100&fileKey=' + $scope.answers[$scope.answerIndex].answerImage;
		else
			uploadAnswerImage.existingImage = 'assets/images/user_placeholder.png';
		
    	uploadAnswerImage.fileUpload=function(){
    		   var files=$('#fileInput').get(0).files;
    		   if (files &&files[0]) {
    			   		var formData = new FormData();
       					formData.append('file',$('#fileInput').get(0).files[0]);
		    			CallRestApi.postRestFile('files',formData,function(response){
		    				Webcam.reset();
		    				$rootScope.uploadedImage=BASE_URL+'files?start=0&length=100&fileKey=';
		    				$scope.answers[$scope.answerIndex].answerImage=response.data.filePath;
		    				ngDialog.close();
		           	 	});
		    			
    			 }else{
    				 ngDialog.close();
    			 }
    		  }
    	
    	uploadAnswerImage.takePhoto=function(){
    		 $('#uploadProfilePicDiv').hide();
    		 $('#takePhotoDiv').show();
    		
    		 Webcam.set({width: 250, height: 250, crop_height: 200, crop_width: 200,image_format: 'jpeg',
    			 jpeg_quality: 90,force_flash: false,flip_horiz: true, fps: 45
    		    });
    		
    		$('#webResultDiv').hide();
    		$('img#capturedImage').text("Capture");
    		$('.savebtn').attr('id','webUpload');	
    		$scope.isWebUpload=true;
    		Webcam.attach('div#liveCamera');
    		
    		Webcam.on( 'live', function() {
    			    $('#capturebtn').show(); 
    		     });
    	}
    	 
    	uploadAnswerImage.capturePhoto=function(){
    	  		Webcam.snap( function(data_uri) {
    	  			$('#webResultDiv').show();
    	  			$('img#capturedImage').attr('src',data_uri);
    	  					$('#capturebtn').text("ReCapture");
    	  					$('#imageDataUri').val(data_uri);
    	  		});
    	}
    	  
    	  
    	uploadAnswerImage.webUpload=function(){
    			 var imageData= $('#imageDataUri').val();
    			 if(imageData!==''){
	    			 var formData= prePareFileFormData(imageData);
	    			 CallRestApi.postRestFile('files',formData,function(response){
	        					  Webcam.reset();
	        					  ngDialog.close();
	        					  $rootScope.uploadedImage=BASE_URL+'files?start=0&length=100&fileKey=';
	        					  $scope.answers[$scope.answerIndex].answerImage=response.data.filePath;
	           	 	});
    			 }else{
    				 ngDialog.close();
    			 }
        }
    	  
        uploadAnswerImage.closeCamera=function(){
    		  Webcam.reset();
    	}
        
        uploadAnswerImage.cancel = function() {
			$scope.answers[$scope.answerIndex].answerImage = null;
			ngDialog.close();
        }
    	
    	uploadAnswerImage.removePhoto=function(){
    			$('.savebtn').attr('id','removePhoto');
    			$('body').find('input[name=profilePicPath]').val('');
    			$('body').find('input#profilePicName').val('');
    			$('#uploadProfilePicDiv').find('img#beforePreviewImage').cropper('destroy');
    			
    			var imgPath="assets/images/user_placeholder.png"; 
    			$('#uploadProfilePicDiv').find('img#beforePreviewImage').attr('src',imgPath);
    			$('#profileImg').attr('src',imgPath)
    			$('#uploadProfilePicDiv').show();
    			$('#takePhotoDiv').hide();
    	}
    	
    	function imagePreview($fileInput,$destination) {
    		var files=$fileInput.get(0).files;
    		 if (files &&files[0]) {
    			  var file= files[0];
    			  var  URL = window.URL || window.webkitURL,blobURL;
    			  blobURL = URL.createObjectURL(file);
    			  $destination.one('built.cropper', function () {
    	          }).cropper('reset').cropper('replace', blobURL);
    			 
    		    }
    		}
    	
    	function prePareFileFormData(imageData){
    		  var imageFormat = '';
    			if (imageData.match(/^data\:image\/(\w+)/)){
    				imageFormat = RegExp.$1;
    			}
    			var rawImageData = imageData.replace(/^data\:image\/\w+\;base64\,/, '');
    			var blob = new Blob( [Webcam.base64DecToArr(rawImageData) ], {type: 'image/'+imageFormat} );
    			var formData = new FormData();
    			formData.append('file', blob,"file."+imageFormat.replace(/e/, ''));
    		return 	formData;
    	}
    	
   });
