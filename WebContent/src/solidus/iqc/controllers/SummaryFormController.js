angular.module('Solidus.IQC').controller('SummaryFormCtrl',
	function ($scope, CallRestApi, ngDialog, $location, UtilsService, ENVIRONMENT_TYPE, $window) {

		var summaryForm = this;

		summaryForm.formData = { id: $scope.spotBuyId };
		summaryForm.submitMode = $scope.submitMode;
		summaryForm.title = $scope.submitMode === 'resubmit' ? 'Resubmit' : $scope.submitMode === 'submit' ? 'Submit' : '';
		summaryForm.aqlSamplingSizesSetA = [{value: 'NORMAL', label: 'Normal Inspection 0.40 AQL, C=0'}, {value: 'TIGHTEN15', label: 'Tighten Inspection 0.15 AQL, C=0'},
		                                      	{value: 'TIGHTEN25', label: 'Tighten Inspection 0.25 AQL, C=0'}, {value: 'ENTIRE', label: '100 % Inspection'}, {value: 'NA', label: 'NA'}];
		summaryForm.aqlSamplingSizesSetB = [{value: 'S1', label: 'S1, 2.5 AQL, C=0'}, {value: 'NA', label: 'NA'}];
		summaryForm.inspectionTypes = [ {value: 'Normal Inspection', label: 'Normal Inspection'}, {value: 'Tighten Inspection', label: 'Tighten Inspection'},
		                                {value: 'Skip Inspection', label: 'Skip Inspection'}, {value: 'Ship to Stock', label: 'Ship to Stock'}];
		summaryForm.lotTypes = [ {value: '1st Lot', label: '1st Lot'}, {value: '2nd Lot', label: '2nd Lot'}, {value: '3rd Lot', label: '3rd Lot'},
		                         {value: '4th Lot', label: '4th Lot'}, {value: '5th Lot', label: '5th Lot'}, {value: '6th Lot', label: '6th Lot'}];
		summaryForm.lotInspectionTypes = [ {value: '1st Lot Inspection', label: '1st Lot Inspection'}, {value: '2nd Lot Skip Inspection', label: '2nd Lot Skip Inspection'},
		                                   {value: '3rd Lot Inspection', label: '3rd Lot Inspection'}, {value: '4th Lot Skip Inspection', label: '4th Lot Skip Inspection'},
		                         {value: '5th Lot Inspection', label: '5th Lot Inspection'}, {value: '6th Lot Skip Inspection', label: '6th Lot Skip Inspection'}];
		summaryForm.appusers = [];
		summaryForm.codeTypes = [{value: 'UD_CODE', label: 'UD Code'}, {value: 'DEFECT_CODE', label: 'Defect Code'}];
		summaryForm.codeGroups = [];
		summaryForm.codes = [];
		summaryForm.checks = [];

		if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan) {
			summaryForm.formData.sapCodes = [{}];
			CallRestApi.getRest('saps?getAllByIQC&start=0&length=100&iqcId=' + summaryForm.formData.id, function(response) {
				summaryForm.saps = response.data;
			}, 'summaryForm');
			CallRestApi.getRest('codegroups?getBy=codeType&codeType=UD_CODE&start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function(response) {
				summaryForm.udCodes = response.data.data;
			}, 'summaryForm');
			CallRestApi.getRest('codegroups?getBy=codeType&codeType=DEFECT_CODE&start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function(response) {
				summaryForm.defectCodes = response.data.data;
			}, 'summaryForm');
		} else if(summaryForm.formData.id) {
			CallRestApi.getRest('appusers?getAllSupervisors&start=0&length=1000', function(response) {
				angular.forEach(response.data, function(value, index) {
					value.name = value.firstName + ' ' + value.lastName + '-' + value.userName;
					value.ticked = false;
				});
				summaryForm.appusers = response.data;

				CallRestApi.getRest('iqcs/' + summaryForm.formData.id, function (response) {

					var spotBuy = response.data;
					
					angular.forEach(summaryForm.appusers, function(appuser, index) {
						angular.forEach(spotBuy.responsiblePersons, function(value, index) {
							if(value.responsiblePerson.id === appuser.id)
								appuser.ticked = true;
						});
					});
					
					summaryForm.formData.visualSummary = spotBuy.visualSummary;
					summaryForm.formData.dimensionalSummary = spotBuy.dimensionalSummary;
					summaryForm.formData.functionalSummary = spotBuy.functionalSummary;
					summaryForm.formData.prbRequired = spotBuy.prbRequired;
					summaryForm.formData.prbNumber = spotBuy.prbNumber;
					summaryForm.formData.inspectionType = spotBuy.inspectionType;
					summaryForm.formData.lotType = spotBuy.lotType;
					summaryForm.formData.lotInspectionType = spotBuy.lotInspectionType;
					summaryForm.formData.remark = spotBuy.remark;
					summaryForm.formData.responsiblePersons = spotBuy.responsiblePersons;
				}, 'summaryForm');
			},'summaryForm');
		}
		
		summaryForm.submit = function () {
			if (summaryForm.formData.id && summaryForm.submitMode) {
				CallRestApi.putRest('iqcs?operation=' + summaryForm.submitMode, summaryForm.formData, function (response) {
					ngDialog.close();
					if($scope.redirectUrl)
						$location.path($scope.redirectUrl);
				}, null, 'summaryForm');
			}
		}

		summaryForm.fClick = function( data ) {
			if(data.id) {
				summaryForm.formData.responsiblePersons = [];
				angular.forEach(summaryForm.responsiblePersons, function(responsiblePerson, index) {
					summaryForm.formData.responsiblePersons.push({responsiblePerson: responsiblePerson});
				});
			}
		}    
		summaryForm.fSelectNone = function() {
			summaryForm.formData.responsiblePersons = [];
		}
		summaryForm.fReset = function() {
			summaryForm.formData.responsiblePersons = [];
		}

		summaryForm.addValue = function () {
			var codesLength = summaryForm.formData.sapCodes.length;
			if (codesLength > 0) {
				var checksFound = false;
				for (var i = 0; i < codesLength; i++) {
					if (summaryForm.checks[i]) {
						checksFound = true;
						var newPosition = summaryForm.formData.sapCodes.length;
						var sapCode = JSON.parse(JSON.stringify(summaryForm.formData.sapCodes[i]));
						summaryForm.formData.sapCodes.push(sapCode);
						if (sapCode.type) {
							if (sapCode.type === 'UD_CODE')
								summaryForm.codeGroups[newPosition] = summaryForm.udCodes;
							else
								summaryForm.codeGroups[newPosition] = summaryForm.defectCodes;
							if (sapCode.codeGroup)
								summaryForm.codes[newPosition] = summaryForm.codes[i].slice();
						}
					}
				}
				if (checksFound)
					summaryForm.checks = [];
				else
					summaryForm.formData.sapCodes.push({});
			} else
				summaryForm.formData.sapCodes.push({});
		};
		summaryForm.deleteValue = function (position) {
			bootbox.confirm({
				message:"Are you sure you want to delete ?",
				title:'Delete',
                callback: function(data) {
                	if(data) {
                		summaryForm.formData.sapCodes.splice(position, 1);
                		for (var i = position; i < summaryForm.formData.sapCodes.length; i++) {
                			if (summaryForm.codeGroups[i + 1])
                				summaryForm.codeGroups[i] = summaryForm.codeGroups[i + 1].slice();
    						if (summaryForm.codes[i + 1])
    							summaryForm.codes[i] = summaryForm.codes[i + 1].slice();
    						if (summaryForm.checks[i + 1])
    							summaryForm.checks[i] = summaryForm.checks[i + 1];
    						else
    							summaryForm.checks[i] = false;
                		}
                	}
            	}
			});
		}

		summaryForm.onTypeChange = function(index, type) {
			if (type === 'UD_CODE') {
				summaryForm.codeGroups[index] = summaryForm.udCodes;
				summaryForm.formData.sapCodes[index].quantity = null;
			} else
				summaryForm.codeGroups[index] = summaryForm.defectCodes;
		}

		summaryForm.onCodeGroupChange = function(index, codeGroupId) {
			if (codeGroupId) {
				CallRestApi.getRest('codes?getByCodeGroup&codeGroupId=' + codeGroupId + '&start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function(response) {
					summaryForm.codes[index] = response.data;
				}, 'summaryForm');
			} else
				summaryForm.codes[index] = [];
		}
		
		$scope.closeConfirm = function () {
            if ($window.confirm("Do you want to close it?")) {
                $scope.Message = "You clicked YES.";
                ngDialog.close();
            } else {
                $scope.Message = "You clicked NO.";
            }
        }
		
	});
