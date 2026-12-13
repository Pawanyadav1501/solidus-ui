angular.module('Solidus.SpotBuy').controller('SpotBuyDetailCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, BASE_URL, $routeParams, $location, Lightbox, UtilsService) {

		var spotBuyDetail = this;

		spotBuyDetail.review = {}
		spotBuyDetail.spotBuyId = $routeParams.spotBuyId;
		spotBuyDetail.observationsLength = 0;

		
		loadSpotBuy = function() {

			if (spotBuyDetail.spotBuyId) {
			
				CallRestApi.getRest('spotbuys/' + spotBuyDetail.spotBuyId, function (response) {
					
					spotBuyDetail.review = response.data;
					
					if(spotBuyDetail.review.status != 'SAVED')
						redirectPage();
						
					if(spotBuyDetail.review.spotBuyRequest) {
						
						var currency = response.data.spotBuyRequest.currency;
						spotBuyDetail.review.spotBuyRequest.currency = currency === 'INR' ? '&#x20B9;' : currency === 'USD' ? '$' : currency === 'EUR' ? '&euro;' : '';
						
						var requester = spotBuyDetail.review.spotBuyRequest.requestedBy;
						var requesterName = '';
						requesterName = requester.firstName;
						if(requester.middleName)
							requesterName += ' ' + requester.middleName;
						requesterName += ' ' + requester.lastName;
						spotBuyDetail.review.spotBuyRequest.requesterName = requesterName;
					}
					
					if(spotBuyDetail.review.spotBuyRequest.manufacture.vendorCode)
						spotBuyDetail.review.spotBuyRequest.manufacture.name += ' - ' + spotBuyDetail.review.spotBuyRequest.manufacture.vendorCode;

					var inspector = spotBuyDetail.review.inspectedBy;
					var inspectorName = '';
					inspectorName = inspector.firstName;
					if(inspector.middleName)
						inspectorName += ' ' + inspector.middleName;
					inspectorName += ' ' + inspector.lastName;
					spotBuyDetail.review.inspectorName = inspectorName;
					
					if(spotBuyDetail.review.coc)
						spotBuyDetail.review.coc = 'Yes';
					else if(spotBuyDetail.review.coc === false)
						spotBuyDetail.review.coc = 'No';
					if(spotBuyDetail.review.distributorReport)
						spotBuyDetail.review.distributorReport = 'Yes';
					else if(spotBuyDetail.review.distributorReport === false)
						spotBuyDetail.review.distributorReport = 'No';
					spotBuyDetail.review.number = padDigits(response.data.id, 7);
				}, 'spotBuyDetail');
			}
		}
		loadSpotBuy();

		loadSpotBuyAnswers = function() {
			if (spotBuyDetail.spotBuyId) {
				var time = 0;
				
				CallRestApi.getRest('spotbuyanswers?getBySpotBuy&start=0&length=100&spotBuyId=' + spotBuyDetail.spotBuyId, function (response) {
					response.data = response.data.sort(function (a, b) { return a.checklistQuestion.questionNumber - b.checklistQuestion.questionNumber });
					spotBuyDetail.observationsLength = 0;
					angular.forEach(response.data, function (answer, index) {
						if (answer.question.path)
							answer.question.imgUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + answer.question.path;
						else if(answer.goldenImage)
							answer.question.imgUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + answer.goldenImage;
	
						time = time + answer.time;
						if (answer.result.toLowerCase() === 'yes' && answer.resolved)
							answer.result = "Resolved";
						else if (answer.result.toLowerCase() === 'yes')
							answer.result = "OK";
						else if (answer.result.toLowerCase() === 'no')
							answer.result = "Defect";
	
						angular.forEach(answer.observations, function (observation, index) {
							if (observation.path)
								observation.imgUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + observation.path;
						});
						
						if(answer.observations.length > spotBuyDetail.observationsLength)
							spotBuyDetail.observationsLength = answer.observations.length;
					});
					$scope.tabs[0].content = response.data;
	
					var date = new Date(time);
					date.setMilliseconds(date.getMilliseconds() - 19800000);
					spotBuyDetail.review.formatedTime = timeFormat(date, "HH:MM:SS");
				}, 'spotBuyDetail');
			}
		}
		if (spotBuyDetail.spotBuyId) {
			$scope.tabs = [];
			$scope.tabs.push({ title: "Spot Buy Checkpoints Details", id: 1 });
			loadSpotBuyAnswers();
		}
		
		$scope.model = { name: 'Tabs' };

		spotBuyDetail.viewDefectDetail = function (id) {
			if (id) {
				$scope.spotBuyAnswerId = id;
				$rootScope.errors = [];
				ngDialog.open({
					templateUrl: 'src/solidus/spot-buy/tmpl/defect-detail.html',
					controller: 'SpotBuyDefectDetailCtrl',
					controllerAs: 'spotBuyDefectDetail',
					scope: $scope
				});
			}
		}
		
		spotBuyDetail.downloadFile = function (fileKey) {
			UtilsService.downloadFile(fileKey);
		}

		spotBuyDetail.editDetail = function () {
			if (spotBuyDetail.spotBuyId) {
				$scope.spotBuyId = spotBuyDetail.spotBuyId;
				$scope.editMode = 'detail';
				$rootScope.errors = [];
				ngDialog.open({
					templateUrl: 'src/solidus/spot-buy/tmpl/detail-form.html',
					controller: 'DetailFormCtrl',
					controllerAs: 'detailForm',
					scope: $scope
				});
			}
		}

		spotBuyDetail.editAnswer = function (id) {
			if(id) {
				$scope.spotBuyAnswerId = id;
				$scope.editMode = 'answer';
				$rootScope.errors = [];
				ngDialog.open({
					templateUrl: 'src/solidus/spot-buy/tmpl/answer-form.html',
					controller: 'AnswerFormCtrl',
					controllerAs: 'answerForm',
					scope: $scope,
					width: '70%'
				});
			}
		}

		spotBuyDetail.submit = function () {
			if(spotBuyDetail.spotBuyId) {
				var formData = {id: spotBuyDetail.spotBuyId};
				CallRestApi.putRest('spotbuys?operation=submit', formData, function (response) {
					redirectPage();
				}, null, 'detailForm');
			}
		}
		redirectPage = function() {
			var url = "/approvedspotbuyrequests";
			$location.path(url);
		}

		spotBuyDetail.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

		function padDigits(number, digits) {
			return Array(Math.max(digits - String(number).length + 1, 0)).join(0) + number;
		}

		function timeFormat(date, format) {
			// Calculate time parts and replace instances in format string accordingly
			format = format.replace("HH", (date.getHours() < 10 ? '0' : '') + date.getHours());
			format = format.replace("MM", (date.getMinutes() < 10 ? '0' : '') + date.getMinutes());
			format = format.replace("SS", (date.getSeconds() < 10 ? '0' : '') + date.getSeconds());
			return format;
		}
		
		$scope.$on('ngDialog.closed', function (e, $dialog) {
			if($scope.editMode === 'detail')
				loadSpotBuy();
			else if($scope.editMode === 'answer')
				loadSpotBuyAnswers();
		});
		
		spotBuyDetail.downloadFile = function (fileKey) {
			UtilsService.downloadFile(fileKey);
		}

	});
