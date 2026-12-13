angular.module('Solidus.SpotBuyRequest').controller('SpotBuyRequestDetailCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, UtilsService, USER_ROLE, $location, $filter) {

		var spotBuyRequestDetail = this;
		
		spotBuyRequestDetail.data = {}
		spotBuyRequestDetail.spotBuyRequestId = $scope.spotBuyRequestId;
		spotBuyRequestDetail.isVisibleApprove = false;
		spotBuyRequestDetail.isVisibleReject = false;
		spotBuyRequestDetail.isVisibleUpdate = false;
		spotBuyRequestDetail.isVisibleInspect = false;
		spotBuyRequestDetail.leadTime = [];

		if (spotBuyRequestDetail.spotBuyRequestId) {

			CallRestApi.getRest('spotbuyrequests/' + spotBuyRequestDetail.spotBuyRequestId, function (response) {
				
				spotBuyRequestDetail.data = response.data;
				
				var currency = response.data.currency;
				spotBuyRequestDetail.data.currency = currency === 'INR' ? '&#x20B9;' : currency === 'USD' ? '$' : currency === 'EUR' ? '&euro;' : '';
				
				var requester = spotBuyRequestDetail.data.requestedBy;
				var requesterName = '';
				requesterName = requester.firstName;
				if(requester.middleName)
					requesterName += ' ' + requester.middleName;
				requesterName += ' ' + requester.lastName;
				spotBuyRequestDetail.data.requesterName = requesterName;
				
				var responsiblePerson = spotBuyRequestDetail.data.responsiblePerson;
				var responsiblePersonName = null;
				if(responsiblePerson != null) {
					responsiblePersonName = responsiblePerson.firstName;
					if(responsiblePerson.middleName)
						responsiblePersonName += ' ' + responsiblePerson.middleName;
					responsiblePersonName += ' ' + responsiblePerson.lastName;
					spotBuyRequestDetail.data.responsiblePersonName = responsiblePersonName;
				}
				
				if(spotBuyRequestDetail.data.manufacture.vendorCode)
					spotBuyRequestDetail.data.manufacture.name += ' - '+ spotBuyRequestDetail.data.manufacture.vendorCode;
				
				if(spotBuyRequestDetail.data.notes.length > 0) {
					
					if(spotBuyRequestDetail.data.createdOn)
						var requestedDate = new Date(spotBuyRequestDetail.data.createdOn);
					
					if(spotBuyRequestDetail.data.notes[0]){
						var date1 = new Date(spotBuyRequestDetail.data.notes[0].createdOn);
						var hours = parseInt(Math.abs(date1 - requestedDate) / 36e5);
						
						var differenceTime  = Math.abs(date1 - requestedDate);
						var minutes = Math.round(((differenceTime % 86400000) % 3600000) / 60000);
						if(minutes == 0){
							minutes += 1;
						}
						var totalTime1 = hours + " : " + minutes;
					}
					
					if(spotBuyRequestDetail.data.notes[1]){
						var date2 = new Date(spotBuyRequestDetail.data.notes[1].createdOn);
						var hours = parseInt(Math.abs(date2 - date1) / 36e5);
						
						var differenceTime  = Math.abs(date2 - date1);
						var minutes = Math.round(((differenceTime % 86400000) % 3600000) / 60000);
						if(minutes == 0){
							minutes += 1;
						}
						var totalTime2 = hours + " : " + minutes;
					}
							
					if(spotBuyRequestDetail.data.notes[2]){
						var date3 = new Date(spotBuyRequestDetail.data.notes[2].createdOn);
						var hours = parseInt(Math.abs(date3 - date2) / 36e5);
						
						var differenceTime  = Math.abs(date3 - date2);
						var minutes = Math.round(((differenceTime % 86400000) % 3600000) / 60000);
						if(minutes == 0){
							minutes += 1;
						}
						var totalTime3 = hours + " : " + minutes;
					}

					if(spotBuyRequestDetail.data.notes[3]){
						var date4 = new Date(spotBuyRequestDetail.data.notes[3].createdOn);
						var hours = parseInt(Math.abs(date4 - date3) / 36e5);
						
						var differenceTime  = Math.abs(date3 - date2);
						var minutes = Math.round(((differenceTime % 86400000) % 3600000) / 60000);
						if(minutes == 0){
							minutes += 1;
						}
						var totalTime4 = hours + " : " + minutes;

					}

					if(totalTime1){
						spotBuyRequestDetail.leadTime.push(totalTime1);
					}
					
					if(totalTime2){
						spotBuyRequestDetail.leadTime.push(totalTime2);
					}
					
					if(totalTime3){
						spotBuyRequestDetail.leadTime.push(totalTime3);
					}
					if(totalTime4){
						spotBuyRequestDetail.leadTime.push(totalTime4);
					}
					
					var index = 0;
					angular.forEach(spotBuyRequestDetail.data.notes, function (value, index) {
						var leadTime;
						
						index++;
						if(index == 1){
							value.leadTime = spotBuyRequestDetail.leadTime[0];
						}else if(index == 2){
							value.leadTime = spotBuyRequestDetail.leadTime[1];
						}else if(index == 3){
							value.leadTime = spotBuyRequestDetail.leadTime[2];
						}else if(index == 4){
							value.leadTime = spotBuyRequestDetail.leadTime[3];
						}
						
						
						if(value.createdOn){
							value.createdOn =  $filter('date')(value.createdOn, 'dd-MM-yyyy h:mm a');
							
						}
						
						if(value.status === 'LEVEL1_APPROVED') {
							value.actionTaken = 'Approved @ Level 1';
							value.cssClass = 'completed';
						} else if(value.status === 'LEVEL1_REJECTED') {
							value.actionTaken = 'Rejected @ Level 1';
							value.cssClass = 'pending';
						} else if(value.status === 'LEVEL2_APPROVED') {
							value.actionTaken = 'Approved @ Level 2';
							value.cssClass = 'completed';
						} else if(value.status === 'LEVEL2_REJECTED') {
							value.actionTaken = 'Rejected @ Level 2';
							value.cssClass = 'pending';
						} else if(value.status === 'LEVEL3_APPROVED') {
							value.actionTaken = 'Approved @ Level 3';
							value.cssClass = 'completed';
						} else if(value.status === 'LEVEL3_REJECTED') {
							value.actionTaken = 'Rejected @ Level 3';
							value.cssClass = 'pending';
						} else if(value.status === 'APPROVED') {
							value.actionTaken = 'Approved';
							value.cssClass = 'completed';
						} else if(value.status === 'LEVEL4_REJECTED') {
							value.actionTaken = 'Rejected @ Level 4';
							value.cssClass = 'pending';
						} else if(value.status === 'RE_SUBMITTED') {
							value.actionTaken = 'Re Submitted';
							value.cssClass = 'incomplete';
						}
						
						value.performerName = value.performer.firstName;
						if(value.performer.middleName)
							value.performerName += ' ' + value.performer.middleName;
						value.performerName += ' ' + value.performer.lastName;
						
						var nextLevelResponsiblePerson = value.nextLevelResponsiblePerson;
						var nextLevelResponsiblePersonName = null;
						if(nextLevelResponsiblePerson != null) {
							nextLevelResponsiblePersonName = nextLevelResponsiblePerson.firstName;
							if(nextLevelResponsiblePerson.middleName)
								nextLevelResponsiblePersonName += ' ' + nextLevelResponsiblePerson.middleName;
							nextLevelResponsiblePersonName += ' ' + nextLevelResponsiblePerson.lastName;
							value.nextLevelResponsiblePersonName = nextLevelResponsiblePersonName;
						}
						
					});
				}
				
				if (UtilsService.containsUserRole(USER_ROLE.supervisor)) {
					if($scope.spotBuyRequestMode === 'level1') {
						spotBuyRequestDetail.isVisibleApprove = true;
						spotBuyRequestDetail.isVisibleReject = true;
						spotBuyRequestDetail.approvalUrl = 'spotbuyrequests?operation=approveLevel1';
						spotBuyRequestDetail.rejectionUrl = 'spotbuyrequests?operation=rejectLevel1';
						spotBuyRequestDetail.teamUrl = 'spotbuyteams?getByTypeAndLevel&type=SPOT_BUY_REQUEST_TEAM&level=LEVEL_2&start=0&length=100';
					} else if($scope.spotBuyRequestMode === 'level2') {
						spotBuyRequestDetail.isVisibleApprove = true;
						spotBuyRequestDetail.isVisibleReject = true;
						spotBuyRequestDetail.approvalUrl = 'spotbuyrequests?operation=approveLevel2';
						spotBuyRequestDetail.rejectionUrl = 'spotbuyrequests?operation=rejectLevel2';
						spotBuyRequestDetail.teamUrl = 'spotbuyteams?getByTypeAndLevel&type=SPOT_BUY_REQUEST_TEAM&level=LEVEL_3&start=0&length=100';
					} else if($scope.spotBuyRequestMode === 'level3') {
						spotBuyRequestDetail.isVisibleApprove = true;
						spotBuyRequestDetail.isVisibleReject = true;
						spotBuyRequestDetail.approvalUrl = 'spotbuyrequests?operation=approveLevel3';
						spotBuyRequestDetail.rejectionUrl = 'spotbuyrequests?operation=rejectLevel3';
						spotBuyRequestDetail.teamUrl = 'spotbuyteams?getByTypeAndLevel&type=SPOT_BUY_REQUEST_TEAM&level=LEVEL_4&start=0&length=100';
					} else if($scope.spotBuyRequestMode === 'level4') {
						spotBuyRequestDetail.isVisibleApprove = true;
						spotBuyRequestDetail.isVisibleReject = true;
						spotBuyRequestDetail.approvalUrl = 'spotbuyrequests?operation=approveLevel4';
						spotBuyRequestDetail.rejectionUrl = 'spotbuyrequests?operation=rejectLevel4';
						spotBuyRequestDetail.teamUrl = null;
					}
					
					if($rootScope.spotBuyRequestAction && !(spotBuyRequestDetail.data.status === 'APPROVED' || spotBuyRequestDetail.data.status === 'REJECTED')) {
						if($rootScope.spotBuyRequestAction === 'apr')
							spotBuyRequestDetail.approve();
						else if($rootScope.spotBuyRequestAction === 'rej')
							spotBuyRequestDetail.reject();
					}
				}
				if (UtilsService.getCurrentUserRole() === USER_ROLE.inspector) {
					if (spotBuyRequestDetail.data.spotBuy === null)
						spotBuyRequestDetail.isVisibleInspect = true;
				} else if (UtilsService.getCurrentUserRole() === USER_ROLE.spotbuyrequester && spotBuyRequestDetail.data.status === 'REJECTED')
					spotBuyRequestDetail.isVisibleUpdate = true;

			}, 'spotBuyRequestDetail');
		}

		spotBuyRequestDetail.approve = function () {
			$scope.spotBuyRequestApprovalUrl = spotBuyRequestDetail.approvalUrl;
			$scope.spotBuyRequestTeamUrl = spotBuyRequestDetail.teamUrl;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy-request/tmpl/approve-form.html',
				controller: 'SpotBuyRequestApproveFormCtrl',
				controllerAs: 'spotBuyRequestApproveForm',
				scope: $scope
			});
		}
		spotBuyRequestDetail.reject = function () {
			$scope.spotBuyRequestRejectionUrl = spotBuyRequestDetail.rejectionUrl;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy-request/tmpl/reject-form.html',
				controller: 'SpotBuyRequestRejectFormCtrl',
				controllerAs: 'spotBuyRequestRejectForm',
				scope: $scope
			});
		}
		spotBuyRequestDetail.edit = function () {
			var url = '/spotbuyrequest/' + spotBuyRequestDetail.spotBuyRequestId;
			$location.path(url);
			ngDialog.close();
		}
		spotBuyRequestDetail.inspect = function () {
			var url = '/prespotbuys/' + spotBuyRequestDetail.spotBuyRequestId;
			$location.path(url);
			ngDialog.close();
		}
		
		spotBuyRequestDetail.downloadFile = function (fileKey) {
			UtilsService.downloadFile(fileKey);
		}
		
	});
