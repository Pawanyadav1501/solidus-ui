angular.module('Solidus.LogisticForm').controller('LogisticFormFormCtrl',
	function ($scope, $rootScope, CallRestApi, $location, $route) {

		var logisticFormForm = this;

		$rootScope.errors = [];
		logisticFormForm.formData = {};
		logisticFormForm.formData.formFields = [];
		logisticFormForm.fieldData = [];
		logisticFormForm.logisticTypes = [{value: 'INBOUND', label: 'Inbound'}, {value: 'OUTBOUND', label: 'Outbound'}];
		logisticFormForm.spotBuySubCategories = [];
		logisticFormForm.isAddMore = false;
		logisticFormForm.maxDate = new Date();

		CallRestApi.getRest('spotbuysubcategories?type=IQC&start=0&length=1000&columns[0][data]=name&columns[0][orderable]=true&order[0][column]=0&order[0][dir]=asc', function (response) {
			logisticFormForm.spotBuySubCategories = response.data.data;
			if (logisticFormForm.spotBuySubCategories.length === 1) {
				logisticFormForm.formData.spotBuySubCategory = logisticFormForm.spotBuySubCategories[0];
				logisticFormForm.changeSpotBuySubCategory();
			}
		}, 'logisticFormForm');

		logisticFormForm.changeSpotBuySubCategory = function () {
			if (logisticFormForm.formData.spotBuySubCategory.id) {
				logisticFormForm.isAddMore = true;
				CallRestApi.getRest('fields?getBySpotBuySubCategory&start=0&length=1000&spotBuySubCategoryId=' + logisticFormForm.formData.spotBuySubCategory.id, function (response) {
					logisticFormForm.fieldData = response.data;
					angular.forEach(logisticFormForm.fieldData, function (field, index) {
						field.label = parseInt(index) + 1 + ') ' + field.label;
					});
				}, 'logisticFormForm');
				CallRestApi.getRest('forms?getBySpotBuySubCategory&start=0&length=1000&spotBuySubCategoryId=' + logisticFormForm.formData.spotBuySubCategory.id, function (response) {
					if (response.data) {
						logisticFormForm.formData = response.data;
						logisticFormForm.formData.formFields = logisticFormForm.formData.formFields.sort(function (a, b) { return a.ordering - b.ordering });
					} else {
						logisticFormForm.formData.title = null;
						delete logisticFormForm.formData.id;
						singleFormField();
					}
				}, 'logisticFormForm');
			}
		}

		logisticFormForm.addFormField = function () {
			var formField = { field: {} };
			logisticFormForm.formData.formFields.push(formField);
		};
		

		singleFormField = function () {
			var formFields = [];
			var formField = { field: {} };
			formFields.push(formField);
			logisticFormForm.formData.formFields = formFields;
		};
		

		logisticFormForm.deleteFormField = function (position) {
			var formField = logisticFormForm.formData.formFields[position];
			bootbox.confirm({
				message:"Are you sure you want to delete ?",
				title:'Delete',
                callback: function(data) {
                	if(data) {
        				if (formField.id) {
        					CallRestApi.deleteRest('forms/deleteformfield/' + formField.id, function (response) {
        						logisticFormForm.formData.formFields.splice(position, 1);
        					});
        				} else
        					logisticFormForm.formData.formFields.splice(position, 1);
                	}
            	}
			});
		}
		
		

		logisticFormForm.save = function () {
			var data = logisticFormForm.formData;
			if (logisticFormForm.formData.id) {
				CallRestApi.putRest('forms', data, function (response) {
					$route.reload();
				}, null, 'logisticFormForm');
			} else {
				CallRestApi.postRest('forms', data, function (response) {
					$route.reload();
				}, 'logisticFormForm');
			}
		}

		logisticFormForm.cancel = function () {
			var url = "/forms";
			$location.path(url);
		}

	});
