angular.module('Solidus.IQC').controller('MultipleSAPCodeFormCtrl',
	function ($scope, CallRestApi, ngDialog) {

		var multipleSAPCodeForm = this;

		multipleSAPCodeForm.formData = { iqcs: $scope.iqcs, sapCodes: [{ type: 'UD_CODE' }, { type: 'DEFECT_CODE' }] };
		multipleSAPCodeForm.codeTypes = [{value: 'UD_CODE', label: 'UD Code'}, {value: 'DEFECT_CODE', label: 'Defect Code'}];
		multipleSAPCodeForm.codeGroups = [];
		multipleSAPCodeForm.codes = [];
		multipleSAPCodeForm.checks = [];

		CallRestApi.getRest('codegroups?getBy=codeType&codeType=UD_CODE&start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function(response) {
			multipleSAPCodeForm.udCodes = response.data.data;
			multipleSAPCodeForm.codeGroups[0] = multipleSAPCodeForm.udCodes;
		}, 'multipleSAPCodeForm');
		CallRestApi.getRest('codegroups?getBy=codeType&codeType=DEFECT_CODE&start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function(response) {
			multipleSAPCodeForm.defectCodes = response.data.data;
			multipleSAPCodeForm.codeGroups[1] = multipleSAPCodeForm.defectCodes;
		}, 'multipleSAPCodeForm');

		multipleSAPCodeForm.submit = function () {
			if (multipleSAPCodeForm.formData.iqcs.length > 0 && multipleSAPCodeForm.formData.sapCodes.length > 0) {
				CallRestApi.putRest('sapcodes?operation=multiplesubmit', multipleSAPCodeForm.formData, function (response) {
					ngDialog.close();
				}, null, 'multipleSAPCodeForm');
			}
		}

		multipleSAPCodeForm.addValue = function () {
			var codesLength = multipleSAPCodeForm.formData.sapCodes.length;
			if (codesLength > 0) {
				var checksFound = false;
				for (var i = 0; i < codesLength; i++) {
					if (multipleSAPCodeForm.checks[i]) {
						checksFound = true;
						var newPosition = multipleSAPCodeForm.formData.sapCodes.length;
						var sapCode = JSON.parse(JSON.stringify(multipleSAPCodeForm.formData.sapCodes[i]));
						multipleSAPCodeForm.formData.sapCodes.push(sapCode);
						if (sapCode.type) {
							if (sapCode.type === 'UD_CODE')
								multipleSAPCodeForm.codeGroups[newPosition] = multipleSAPCodeForm.udCodes;
							else
								multipleSAPCodeForm.codeGroups[newPosition] = multipleSAPCodeForm.defectCodes;
							if (sapCode.codeGroup)
								multipleSAPCodeForm.codes[newPosition] = multipleSAPCodeForm.codes[i].slice();
						}
					}
				}
				if (checksFound)
					multipleSAPCodeForm.checks = [];
				else
					multipleSAPCodeForm.formData.sapCodes.push({});
			} else
				multipleSAPCodeForm.formData.sapCodes.push({});
		};
		multipleSAPCodeForm.deleteValue = function (position) {
			bootbox.confirm({
				message:"Are you sure you want to delete ?",
				title:'Delete',
                callback: function(data) {
                	if(data) {
                		multipleSAPCodeForm.formData.sapCodes.splice(position, 1);
                		for (var i = position; i < multipleSAPCodeForm.formData.sapCodes.length; i++) {
                			if (multipleSAPCodeForm.codeGroups[i + 1])
                				multipleSAPCodeForm.codeGroups[i] = multipleSAPCodeForm.codeGroups[i + 1].slice();
    						if (multipleSAPCodeForm.codes[i + 1])
    							multipleSAPCodeForm.codes[i] = multipleSAPCodeForm.codes[i + 1].slice();
    						if (multipleSAPCodeForm.checks[i + 1])
    							multipleSAPCodeForm.checks[i] = multipleSAPCodeForm.checks[i + 1];
    						else
    							multipleSAPCodeForm.checks[i] = false;
                		}
                	}
            	}
			});
		}

		multipleSAPCodeForm.onTypeChange = function(index, type) {
			if (type === 'UD_CODE')
				multipleSAPCodeForm.codeGroups[index] = multipleSAPCodeForm.udCodes;
			else
				multipleSAPCodeForm.codeGroups[index] = multipleSAPCodeForm.defectCodes;
		}

		multipleSAPCodeForm.onCodeGroupChange = function(index, codeGroupId) {
			if (codeGroupId) {
				CallRestApi.getRest('codes?getByCodeGroup&codeGroupId=' + codeGroupId + '&start=0&length=100&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function(response) {
					multipleSAPCodeForm.codes[index] = response.data;
				}, 'multipleSAPCodeForm');
			} else
				multipleSAPCodeForm.codes[index] = [];
		}

	});
