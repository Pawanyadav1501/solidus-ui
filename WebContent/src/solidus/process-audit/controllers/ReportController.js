angular.module('Solidus.ProcessAudit').controller('ProcessAuditReportCtrl',
	function ($rootScope, $scope, CallRestApi, ngDialog, BASE_URL, Lightbox, UtilsService) {

		var reportProcessAudit = this;
		reportProcessAudit.report = {}

		if ($scope.processAuditId) {
			$scope.tabs = [];
			var time = 0;

			CallRestApi.getRest('processaudits/' + $scope.processAuditId, function (response) {
				reportProcessAudit.report = response.data;
				reportProcessAudit.report['number'] = padDigits(response.data.id, 7);
				
				var frequency = response.data.frequency;
				if(frequency)
					reportProcessAudit.report.frequency = frequency.charAt(0).toUpperCase() + frequency.substr(1).toLowerCase();
				else
					reportProcessAudit.report.frequency = '';
			}, 'reportProcessAudit');

			CallRestApi.getRest('processauditanswers?getBy=processaudit&start=0&length=100&processAuditId=' + $scope.processAuditId, function (response) {
				reportProcessAudit.totalRating = 0;
				angular.forEach(response.data, function (answer, index) {
					reportProcessAudit.totalRating += answer.rating;
					if (answer.question.path) {
						answer.question['imgUrl'] = BASE_URL + 'files?start=0&length=100&fileKey=' + answer.question.path;
					}
					if (answer.answerImage)
						answer.imgUrl = BASE_URL + 'files?start=0&length=100&fileKey=' + answer.answerImage;

					time = time + answer.time;
					if (answer.result.toLowerCase() === 'yes') {
						if (answer.nonConformance) {
							if (answer.nonConformance.status === 'CLOSED') {
								answer.result = "Resolved";
							} else {
								answer.result = "OK";
							}
						} else {
							answer.result = "OK";
						}

					} else if (answer.result.toLowerCase() === 'no') {
						answer.result = "Defect";
					}
				});
				$scope.tabs.push({ title: "Audit Check Point Details", content: response.data, id: 1 });

				var date = new Date(time);
				date.setMilliseconds(date.getMilliseconds() - 19800000);
				reportProcessAudit.report['time'] = timeFormat(date, "HH:MM:SS");
			}, 'reportProcessAudit');
		}

		$scope.model = { name: 'Tabs' };

		reportProcessAudit.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{
					'url': url,
				}]
				Lightbox.openModal($scope.images, 0);
			}
		};

		reportProcessAudit.viewDefectDetail = function (id) {
			$scope.answerId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/process-audit/tmpl/defect-detail.html',
				controller: 'ProcessAuditDefectDetailCtrl',
				controllerAs: 'processAuditDefectDetail',
				scope: $scope
			});
		}

		reportProcessAudit.viewNCDetail = function (id) {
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

		reportProcessAudit.downloadReport=function(){
			$rootScope.errors =[];
    		if($scope.processAuditId)
    			UtilsService.downloadExcel('excel?download=auditReport&auditId=' + $scope.processAuditId);
		}
		
		reportProcessAudit.downloadPdfReport=function(){
			$rootScope.errors =[];
    		if($scope.processAuditId)
    			UtilsService.downloadPdf('pdf?download=auditReport&auditId=' + $scope.processAuditId);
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

	});
