angular.module('Solidus.DashboardLimit').controller('DashboardLimitFormCtrl',
	function($scope, $rootScope, CallRestApi, $location, $window, $routeParams, $route, ngDialog) {
		var dashboardLimitForm = this;

		$rootScope.errors = [];
		dashboardLimitForm.category = 'limitCategory';
		dashboardLimitForm.stageCategories = [];
		dashboardLimitForm.factories = [];
		dashboardLimitForm.dashboardLimit = {dashboardLimitValues: []};

		CallRestApi.getRest('stagecategories?start=0&length=100', function(response) {
			dashboardLimitForm.stageCategories = response.data.data;
		}, 'dashboardLimitForm');

		CallRestApi.getRest('factories?start=0&length=3000&columns[2][data]=name&columns[2][name]=&columns[2][searchable]=true&columns[2][orderable]=true&columns[2][search][value]=&columns[2][search][regex]=false&order[0][column]=2&order[0][dir]=asc', function(response) {
			dashboardLimitForm.factories = response.data.data;
			if($scope.dashboardLimitId) {
				CallRestApi.getRest('dashboardlimits/' + $scope.dashboardLimitId, function(response) {
					var dashboardLimit = response.data;
					if(dashboardLimit.stageCategory) {
						dashboardLimitForm.category = 'stageCategory';
						dashboardLimitForm.dashboardLimit.stageCategory = dashboardLimit.stageCategory;
					} else
						dashboardLimitForm.dashboardLimit.limitCategory = dashboardLimit.limitCategory;
					
					dashboardLimitForm.dashboardLimit.id = dashboardLimit.id;
					patchLimitValues(dashboardLimit.dashboardLimitValues);
				}, 'dashboardLimitForm');
			} else
				patchLimitValues([]);
		}, 'dashboardLimitForm');
		
		function patchLimitValues(values) {
			var dashboardLimitValues = [];
			angular.forEach(dashboardLimitForm.factories, function(factory, index) {
				var dashboardLimitValue = {factory: {id: factory.id, name: factory.name}, limit: 1};
				angular.forEach(values, function(value, index) {
					if(factory.id === value.factory.id) {
						dashboardLimitValue.id = value.id;
						dashboardLimitValue.limit = value.limit;
					}
				});
				dashboardLimitValues.push(dashboardLimitValue);
			});
			dashboardLimitForm.dashboardLimit.dashboardLimitValues = dashboardLimitValues;
		}

		dashboardLimitForm.updateCategorySelection = function(value) {
			dashboardLimitForm.category = value;

			delete dashboardLimitForm.dashboardLimit.id;
			patchLimitValues([]);
			
			dashboardLimitForm.dashboardLimit.limitCategory = null;
			dashboardLimitForm.dashboardLimit.stageCategory = null;
		};
       	 
		dashboardLimitForm.changeLimitCategory = function() {
			delete dashboardLimitForm.dashboardLimit.id;
			patchLimitValues([]);
			
			CallRestApi.getRest('dashboardlimits?get=byLimitCategory&limitCategory=' + dashboardLimitForm.dashboardLimit.limitCategory +
					"&start=0&length=100", function(response) {
				var dashboardLimit = response.data;
				dashboardLimitForm.dashboardLimit.id = dashboardLimit.id;
				patchLimitValues(dashboardLimit.dashboardLimitValues);
			}, 'hidden');
		}
		
		dashboardLimitForm.changeStageCategory = function() {
			delete dashboardLimitForm.dashboardLimit.id;
			patchLimitValues([]);
			
			CallRestApi.getRest('dashboardlimits?get=byStageCategory&stageCategoryId=' + dashboardLimitForm.dashboardLimit.stageCategory.id +
					"&start=0&length=100", function(response) {
				var dashboardLimit = response.data;
				dashboardLimitForm.dashboardLimit.id = dashboardLimit.id;
				patchLimitValues(dashboardLimit.dashboardLimitValues);
			}, 'hidden');
		}
		
		dashboardLimitForm.submit = function() {
			var data = dashboardLimitForm.dashboardLimit;
			if(dashboardLimitForm.dashboardLimit.id) {
				CallRestApi.putRest('dashboardlimits', data, function(response) {
					ngDialog.close();
				}, null, 'dashboardLimitForm');
			} else {
				CallRestApi.postRest('dashboardlimits', data, function(response) {
					ngDialog.close();
				}, 'dashboardLimitForm');
			}
		}

	});
