angular.module('Solidus.LogisticFormField').controller('LogisticFormFieldFormCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, UtilsService) {

		var formFieldForm = this;

		formFieldForm.formData = { type: 'TEXTBOX', dateRestriction: null, options: [], defaultValue: null, defaultBoolean: null };
		formFieldForm.spotBuySubCategories = [];
		formFieldForm.fieldTypes = [{value: 'TEXTBOX', label: 'Textbox / Normal'}, {value: 'TEXTAREA', label: 'Textarea / Descriptive'},
		                            {value: 'NUMERIC', label: 'Numeric'}, {value: 'DATE', label: 'Date'},
		                            {value: 'SELECTOR', label: 'Selector'}, {value: 'YES_NO', label: 'Yes / No'}];
		formFieldForm.dateRestrictions = [{value: null, label: 'None'},
            {value: 'GREATER_THAN_CURRENT', label: 'Greater than current day'}, {value: 'GREATER_THAN_EQUALS_CURRENT', label: 'Greater than equals current day'},
            {value: 'LESS_THAN_CURRENT', label: 'Less than current day'}, {value: 'LESS_THAN_EQUALS_CURRENT', label: 'Less than equals current day'}];
		formFieldForm.selectorOptions = [ {value: null, label: 'None'} ]
		formFieldForm.booleanOptions = [ {value: null, label: 'None'}, {value: true, label: 'Yes'}, {value: false, label: 'No'} ]
		formFieldForm.isUpdate = false;

		if ($scope.fieldId) {
			CallRestApi.getRest('fields/' + $scope.fieldId, function (response) {
				formFieldForm.formData = response.data;
				formFieldForm.spotBuySubCategories.push(formFieldForm.formData.spotBuySubCategory);
				if(formFieldForm.formData.options.length > 0) {
					angular.forEach(formFieldForm.formData.options, function (option, index) {
						formFieldForm.selectorOptions.push({value: option.value, label: option.value});
					});
				}
				formFieldForm.isUpdate = true;
			}, 'formFieldForm');
		}

		CallRestApi.getRest('spotbuysubcategories?type=IQC&start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
			formFieldForm.spotBuySubCategories = response.data.data;
		}, 'formFieldForm');

		formFieldForm.addOption = function() {
			$rootScope.errors =[];
			bootbox.prompt({
				title: 'Add Option',
				callback: function(result){
					if(result) {
						var found = false;
						angular.forEach(formFieldForm.formData.options, function (option, index) {
							if(option.value === result && !found)
								found = true;
						});
						if(found)
							UtilsService.errors(["Option already exists."], 'formFieldForm');
						else {
							formFieldForm.formData.options.push({value: result});
							formFieldForm.selectorOptions.push({value: result, label: result});
						}
					}
				}
			});
		}
		formFieldForm.removeOption = function() {
			$rootScope.errors =[];
			if(!formFieldForm.selectedOption) {
				UtilsService.errors(["Please select an option."], 'formFieldForm');
				return;
			} else
				var selectedOptionValue = formFieldForm.selectedOption.value;
			
			bootbox.confirm({
				message:"Are you sure you want to delete ?",
				title:'Delete',
                callback: function(data) {
                	if(data) {
                		
            			var optionIndex = -1;
            			angular.forEach(formFieldForm.formData.options, function (option, index) {
            				if(option.value === selectedOptionValue && optionIndex < 0)
            					optionIndex = index;
            			});
            			if(optionIndex >= 0) {
                        	if (formFieldForm.selectedOption.id) {
                        		CallRestApi.deleteRest('fields/deleteoption/' + formFieldForm.selectedOption.id, function (response) {
                    				formFieldForm.formData.options.splice(optionIndex, 1);
            					});
            				} else
                				formFieldForm.formData.options.splice(optionIndex, 1);
            			}
                    	
            			var selectorOptionIndex = -1;
            			angular.forEach(formFieldForm.selectorOptions, function (option, index) {
            				if(option.value === selectedOptionValue && selectorOptionIndex < 0)
            					selectorOptionIndex = index;
            			});
            			if(selectorOptionIndex >= 0)
            				formFieldForm.selectorOptions.splice(selectorOptionIndex, 1);
                	}
            	}
			});
		}
		
		formFieldForm.submit = function () {
			if ($scope.fieldId) {
				CallRestApi.putRest('fields', formFieldForm.formData, function (response) {
					ngDialog.close();
				}, null, 'formFieldForm');
			} else {
				CallRestApi.postRest('fields', formFieldForm.formData, function (response) {
					ngDialog.close();
				}, 'formFieldForm');
			}
		}

	});
