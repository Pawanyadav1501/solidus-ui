angular.module('Solidus.ProcessAudit').controller('ProcessAuditDetailCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, $route, $window, BASE_URL, $routeParams, $location, Lightbox) {

		var processAuditDetail = this;
		processAuditDetail.review = {}
		processAuditDetail.defectFound = false;
		if ($routeParams.processAuditId) {
			$scope.tabs = [];
			var time = 0;
			CallRestApi.getRest('processaudits/' + $routeParams.processAuditId, function (response) {
				processAuditDetail.review = response.data;
				processAuditDetail.review['number'] = padDigits(response.data.id, 7);

				var frequency = response.data.frequency;
				if (frequency === 'DAILY')
					processAuditDetail.review.frequency = 'Daily';
				else if (frequency === 'WEEKLY')
					processAuditDetail.review.frequency = 'Weekly';
				else if (frequency === 'MONTHLY')
					processAuditDetail.review.frequency = 'Monthly';
				else
					processAuditDetail.review.frequency = '';
			}, 'processAuditDetail');


			CallRestApi.getRest('processauditanswers?getBy=processaudit&start=0&length=100&processAuditId=' + $routeParams.processAuditId, function (response) {
				processAuditDetail.totalRating = 0;
				angular.forEach(response.data, function (answer, index) {
					processAuditDetail.totalRating += answer.rating;
					if (answer.question.path)
						answer.question.imgUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + answer.question.path;
					if (answer.answerImage)
						answer.imgUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + answer.answerImage;

					time = time + answer.time;
					if (answer.result.toLowerCase() === 'yes' && answer.nonConformance) {
						answer.result = "Resolved";
					} else if (answer.result.toLowerCase() === 'yes') {
						answer.result = "OK";
					} else if (answer.result.toLowerCase() === 'no') {
						answer.result = "Defect";
					}
				});
				$scope.tabs.push({ title: "Audit Check Point Details", content: response.data, id: 1 });

				var date = new Date(time);
				date.setMilliseconds(date.getMilliseconds() - 19800000);
				processAuditDetail.review.formatedTime = timeFormat(date, "HH:MM:SS");
			}, 'processAuditDetail');
		}

		$scope.model = { name: 'Tabs' };

		processAuditDetail.viewNCDetail = function (id) {
			if (id) {
				$scope.nonConformanceId = id;
				$rootScope.errors = [];
				ngDialog.open({
					templateUrl: 'src/solidus/non-conformance/tmpl/detail.html',
					controller: 'NonConformanceDetailCtrl',
					controllerAs: 'nonConformanceDetail',
					scope: $scope
				});
			}
		}

		processAuditDetail.submit = function (url) {
			var url = "/preprocessaudits/" + processAuditDetail.review.auditType;
			$location.path(url);
		}

		processAuditDetail.openLightboxModal = function (url) {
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
	});
