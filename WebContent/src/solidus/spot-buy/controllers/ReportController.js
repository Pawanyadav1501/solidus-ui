angular.module('Solidus.SpotBuy').controller('SpotBuyReportCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, BASE_URL, Lightbox, UtilsService, USER_ROLE) {

		var spotBuyReport = this;
		
		spotBuyReport.report = {}
		spotBuyReport.spotBuyId = $scope.spotBuyId;
		spotBuyReport.isVisibleEdit = false;
		spotBuyReport.isVisibleNotes = false;
		spotBuyReport.isVisibleApprove = false;
		spotBuyReport.isVisibleReject = false;
		spotBuyReport.observationsLength = 0;
		spotBuyReport.isVisibleExport = false;
		spotBuyReport.isAuthorisedDistributor = false;

		loadSpotBuy = function() {
			if (spotBuyReport.spotBuyId) {
				
				CallRestApi.getRest('spotbuys/' + spotBuyReport.spotBuyId, function (response) {
					
					spotBuyReport.report = response.data;
					
					if(spotBuyReport.report.spotBuyRequest) {
						
						var currency = response.data.spotBuyRequest.currency;
						spotBuyReport.report.spotBuyRequest.currency = currency === 'INR' ? '&#x20B9;' : currency === 'USD' ? '$' : currency === 'EUR' ? '&euro;' : '';
						
						var requester = spotBuyReport.report.spotBuyRequest.requestedBy;
						var requesterName = '';
						requesterName = requester.firstName;
						if(requester.middleName)
							requesterName += ' ' + requester.middleName;
						requesterName += ' ' + requester.lastName;
						spotBuyReport.report.spotBuyRequest.requesterName = requesterName;
						
						angular.forEach(spotBuyReport.report.spotBuyRequest.notes, function (value) {
							if(value.authorisedDistributor == true){
								spotBuyReport.isAuthorisedDistributor = true;
							}
						});
					}
					
					var inspector = spotBuyReport.report.inspectedBy;
					var inspectorName = '';
					inspectorName = inspector.firstName;
					if(inspector.middleName)
						inspectorName += ' ' + inspector.middleName;
					inspectorName += ' ' + inspector.lastName;
					spotBuyReport.report.inspectorName = inspectorName;
					
					if(spotBuyReport.report.coc)
						spotBuyReport.report.coc = 'Yes';
					else if(spotBuyReport.report.coc === false)
						spotBuyReport.report.coc = 'No';
					if(spotBuyReport.report.distributorReport)
						spotBuyReport.report.distributorReport = 'Yes';
					else if(spotBuyReport.report.distributorReport === false)
						spotBuyReport.report.distributorReport = 'No';
					spotBuyReport.report.number = padDigits(response.data.id, 7);
					
					if(spotBuyReport.report.spotBuyNotes.length > 0)
						spotBuyReport.isVisibleNotes = true;
					
					if(spotBuyReport.report.status === 'REJECTED' && UtilsService.getCurrentUserRole() === USER_ROLE.inspector)
						spotBuyReport.isVisibleEdit = true;
					if(spotBuyReport.report.status === 'APPROVED')
						spotBuyReport.isVisibleExport = true;
					
					if($rootScope.spotBuyAction && !(spotBuyReport.report.status === 'APPROVED' || spotBuyReport.report.status === 'REJECTED')) {
						if($rootScope.spotBuyAction === 'apr')
							spotBuyReport.approveSpotBuy();
						else if($rootScope.spotBuyAction === 'rej')
							spotBuyReport.rejectSpotBuy();
					}
					
					if(spotBuyReport.report.spotBuyRequest.manufacture.vendorCode)
						spotBuyReport.report.spotBuyRequest.manufacture.name += ' - ' + spotBuyReport.report.spotBuyRequest.manufacture.vendorCode;

				}, 'spotBuyReport');

				if (UtilsService.containsUserRole(USER_ROLE.supervisor)) {
					if($scope.spotBuyReportMode === 'Level1') {
						spotBuyReport.isVisibleApprove = true;
						spotBuyReport.isVisibleReject = true;
						spotBuyReport.approvalUrl = 'spotbuys?operation=approveLevel1';
						spotBuyReport.rejectionUrl = 'spotbuys?operation=rejectLevel1';
					} else if($scope.spotBuyReportMode === 'Level2') {
						spotBuyReport.isVisibleApprove = true;
						spotBuyReport.isVisibleReject = true;
						spotBuyReport.approvalUrl = 'spotbuys?operation=approveLevel2';
						spotBuyReport.rejectionUrl = 'spotbuys?operation=rejectLevel2';
					}
				}
				
			}
		}
		loadSpotBuy();
		
		loadSpotBuyAnswers = function() {
			if (spotBuyReport.spotBuyId) {
				
				var time = 0;

				CallRestApi.getRest('spotbuyanswers?getBySpotBuy&start=0&length=100&spotBuyId=' + spotBuyReport.spotBuyId, function (response) {
					response.data = response.data.sort(function (a, b) { return a.checklistQuestion.questionNumber - b.checklistQuestion.questionNumber });
					spotBuyReport.observationsLength = 0;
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
						
						if(answer.observations.length > spotBuyReport.observationsLength)
							spotBuyReport.observationsLength = answer.observations.length;
					});
					$scope.tabs[0].content = response.data;

					var date = new Date(time);
					date.setMilliseconds(date.getMilliseconds() - 19800000);
					spotBuyReport.report.formatedTime = timeFormat(date, "HH:MM:SS");
				}, 'spotBuyReport');
				
			}
		}
		if (spotBuyReport.spotBuyId) {
			$scope.tabs = [];
			$scope.tabs.push({ title: "Spot Buy Checkpoints Details", id: 1 });
			loadSpotBuyAnswers();
		}
		

		$scope.model = { name: 'Tabs' };

		spotBuyReport.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

		spotBuyReport.viewDefectDetail = function (id) {
			$scope.spotBuyAnswerId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/defect-detail.html',
				controller: 'SpotBuyDefectDetailCtrl',
				controllerAs: 'spotBuyDefectDetail',
				scope: $scope
			});
		}
		spotBuyReport.approveSpotBuy = function () {
			$scope.spotBuyApprovalUrl = spotBuyReport.approvalUrl;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/approve-form.html',
				controller: 'SpotBuyApproveFormCtrl',
				controllerAs: 'spotBuyApproveForm',
				scope: $scope
			});
		}
		spotBuyReport.rejectSpotBuy = function () {
			$scope.spotBuyRejectionUrl = spotBuyReport.rejectionUrl;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/reject-form.html',
				controller: 'SpotBuyRejectFormCtrl',
				controllerAs: 'spotBuyRejectForm',
				scope: $scope
			});
		}
		spotBuyReport.viewNotessList = function () {
			if(spotBuyReport.report.spotBuyNotes.length > 0) {
				$scope.spotBuyNotes = spotBuyReport.report.spotBuyNotes;
				$scope.createdOn = spotBuyReport.report.createdOn;
				$rootScope.errors = [];
				ngDialog.open({
					templateUrl: 'src/solidus/spot-buy/tmpl/notes-list.html',
					controller: 'SpotBuyNoteListCtrl',
					controllerAs: 'spotBuyNoteList',
					scope: $scope
				});
			}
		}

		spotBuyReport.editDetail = function () {
			if (spotBuyReport.spotBuyId) {
				$scope.spotBuyId = spotBuyReport.spotBuyId;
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

		spotBuyReport.editAnswer = function (id) {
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

		spotBuyReport.reSubmit = function () {
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy/tmpl/resubmit-form.html',
				controller: 'ResubmitFormCtrl',
				controllerAs: 'resubmitForm',
				scope: $scope
			});
		}
		
		spotBuyReport.downloadFile = function (fileKey) {
			UtilsService.downloadFile(fileKey);
		}
		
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
		
		spotBuyReport.downloadFile = function (fileKey) {
			UtilsService.downloadFile(fileKey);
		}

		spotBuyReport.downloadReport=function(){
			$rootScope.errors =[];
    		if(spotBuyReport.report.id)
    			UtilsService.downloadExcel('excel?download=spotBuyReport&type=SPOT_BUY&spotBuyId=' + spotBuyReport.report.id);
		}
		
		spotBuyReport.downloadPdfReport=function(){
			$rootScope.errors =[];
    		if(spotBuyReport.report.id)
    			UtilsService.downloadPdf('pdf?download=spotBuyReport&type=SPOT_BUY&spotBuyId=' + spotBuyReport.report.id);
		}
		
	});
