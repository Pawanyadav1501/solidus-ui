angular.module('Solidus.SpotBuy').controller('SpotBuyNoteListCtrl',
	function ($scope, ngDialog, $filter, UtilsService, ENVIRONMENT_TYPE) {

		var spotBuyNoteList = this;
		spotBuyNoteList.leadTime = [];
		spotBuyNoteList.isVisible = false;
		
		spotBuyNoteList.spotBuyNotes = {};
		
		if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.itbu)
			spotBuyNoteList.isVisible = true;
			
		if($scope.createdOn){
			var requestedDate = new Date($scope.createdOn);
			
			if($scope.spotBuyNotes[0]){
				var date1 = new Date($scope.spotBuyNotes[0].createdOn);
				var hours = parseInt(Math.abs(date1 - requestedDate) / 36e5);
				
				var differenceTime  = Math.abs(date1 - requestedDate);
				var minutes = Math.round(((differenceTime % 86400000) % 3600000) / 60000);
				if(minutes == 0)
					minutes += 1;
				
				var totalTime1 = hours + " : " + minutes;
				spotBuyNoteList.leadTime.push(totalTime1);
				
			} 
			
			if($scope.spotBuyNotes[1]){
				var date2 = new Date($scope.spotBuyNotes[1].createdOn);
				var hours = parseInt(Math.abs(date2 - date1) / 36e5);
				
				var differenceTime  = Math.abs(date2 - date1);
				var minutes = Math.round(((differenceTime % 86400000) % 3600000) / 60000);
				if(minutes == 0)
					minutes += 1;
				
				var totalTime2 = hours + " : " + minutes;
				spotBuyNoteList.leadTime.push(totalTime2);
			}
			
			if($scope.spotBuyNotes[2]){
				var date3 = new Date($scope.spotBuyNotes[2].createdOn);
				var hours = parseInt(Math.abs(date3 - date2) / 36e5);
				
				var differenceTime  = Math.abs(date3 - date2);
				var minutes = Math.round(((differenceTime % 86400000) % 3600000) / 60000);
				if(minutes == 0)
					minutes += 1;
				
				var totalTime3 = hours + " : " + minutes;
				spotBuyNoteList.leadTime.push(totalTime3);
			}
			
			if($scope.spotBuyNotes[3]){
				var date4 = new Date($scope.spotBuyNotes[3].createdOn);
				var hours = parseInt(Math.abs(date4 - date3) / 36e5);
				
				var differenceTime  = Math.abs(date4 - date3);
				var minutes = Math.round(((differenceTime % 86400000) % 3600000) / 60000);
				if(minutes == 0)
					minutes += 1;
				
				var totalTime4 = hours + " : " + minutes;
				spotBuyNoteList.leadTime.push(totalTime4);
			}
			
			if($scope.spotBuyNotes[4]){
				var date5 = new Date($scope.spotBuyNotes[4].createdOn);
				var hours = parseInt(Math.abs(date5 - date4) / 36e5);
				
				var differenceTime  = Math.abs(date5 - date4);
				var minutes = Math.round(((differenceTime % 86400000) % 3600000) / 60000);
				if(minutes == 0)
					minutes += 1;
				
				var totalTime5 = hours + " : " + minutes;
				spotBuyNoteList.leadTime.push(totalTime5);
			}
			
			if($scope.spotBuyNotes[5]){
				var date6 = new Date($scope.spotBuyNotes[5].createdOn);
				var hours = parseInt(Math.abs(date6 - date5) / 36e5);
				
				var differenceTime  = Math.abs(date6 - date5);
				var minutes = Math.round(((differenceTime % 86400000) % 3600000) / 60000);
				if(minutes == 0)
					minutes += 1;
				
				var totalTime6 = hours + " : " + minutes;
				spotBuyNoteList.leadTime.push(totalTime6);
			}
			
			if($scope.spotBuyNotes[6]){
				var date7 = new Date($scope.spotBuyNotes[6].createdOn);
				var hours = parseInt(Math.abs(date7 - date6) / 36e5);
				
				var differenceTime  = Math.abs(date7 - date6);
				var minutes = Math.round(((differenceTime % 86400000) % 3600000) / 60000);
				if(minutes == 0)
					minutes += 1;
				
				var totalTime7 = hours + " : " + minutes;
				spotBuyNoteList.leadTime.push(totalTime7);
			}
			
			if($scope.spotBuyNotes[7]){
				var date8 = new Date($scope.spotBuyNotes[7].createdOn);
				var hours = parseInt(Math.abs(date8 - date7) / 36e5);
				
				var differenceTime  = Math.abs(date8 - date7);
				var minutes = Math.round(((differenceTime % 86400000) % 3600000) / 60000);
				if(minutes == 0)
					minutes += 1;
				
				var totalTime8 = hours + " : " + minutes;
				spotBuyNoteList.leadTime.push(totalTime8);
			}
		}

		if ($scope.spotBuyNotes) {
			var index = 0;
			angular.forEach($scope.spotBuyNotes, function (value, index) {
				var leadTime;
				index++;
				
				if(index == 1){
					value.leadTime = spotBuyNoteList.leadTime[0];
				}else if(index == 2){
					value.leadTime = spotBuyNoteList.leadTime[1];
				}else if(index == 3){
					value.leadTime = spotBuyNoteList.leadTime[2];
				}else if(index == 4){
					value.leadTime = spotBuyNoteList.leadTime[3];
				}else if(index == 5){
					value.leadTime = spotBuyNoteList.leadTime[4];
				}else if(index == 6){
					value.leadTime = spotBuyNoteList.leadTime[5];
				}else if(index == 7){
					value.leadTime = spotBuyNoteList.leadTime[6];
				}else if(index == 8){
					value.leadTime = spotBuyNoteList.leadTime[7];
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
				} else if(value.status === 'APPROVED') {
					value.actionTaken = 'Approved';
					value.cssClass = 'completed';
				} else if(value.status === 'LEVEL2_REJECTED') {
					value.actionTaken = 'Rejected @ Level 2';
					value.cssClass = 'pending';
				} else if(value.status === 'REJECTED') {
					value.actionTaken = 'Rejected';
					value.cssClass = 'pending';
				} else if(value.status === 'RE_SUBMITTED') {
					value.actionTaken = 'Resubmitted';
					value.cssClass = 'incomplete';
				} else if(value.status === 'APPROVED_DEVIATION') {
					value.actionTaken = 'Approved With Deviation';
					value.cssClass = 'completed';
				}
				
				value.performerName = value.performer.firstName;
				if(value.performer.middleName)
					value.performerName += ' ' + value.performer.middleName;
				value.performerName += ' ' + value.performer.lastName;
				
			});
			spotBuyNoteList.spotBuyNotes = $scope.spotBuyNotes;
		}

	});
