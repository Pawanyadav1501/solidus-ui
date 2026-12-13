angular.module('Solidus.AuditQuestion').controller('AuditQuestionListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, CallRestApi, BASE_URL) {

		var auditQuestionList = this;

		auditQuestionList.disableDeleteBtn = true;
		auditQuestionList.auditType = 'PROCESS_AUDIT';
		auditQuestionList.frequencies = [{value: null, label: 'Select Frequency'}, {value: 'DAILY', label: 'Daily'},
		                                 {value: 'WEEKLY', label: 'Weekly'}, {value: 'MONTHLY', label: 'Monthly'}];
		auditQuestionList.frequencySearchQuery = null;

		auditQuestionList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('<span id="select-all" onclick="selectAll(this);" ></span>').notSortable().renderWith(selectionHtml),
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("questionText").withTitle('Verification Points').renderWith(questionHtml),
			DTColumnBuilder.newColumn("auditArea").withTitle('Audit Area').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("category").withTitle('Audit Category').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("frequency").withTitle('Frequency').renderWith(frequencyHtml),
			DTColumnBuilder.newColumn("path").withTitle('Image').notSortable().renderWith(imageHtml),
			DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml),
			DTColumnBuilder.newColumn("processAudit").withTitle('')
		]

		var order = [1, 'desc'];
		auditQuestionList.dtColumns[8].visible = false;

		DatatableService.createOTable(this, 'questions?getAllAuditQuestions', auditQuestionList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		auditQuestionList.searchTable = function (index, query) {
			$rootScope.errors = [];
			auditQuestionList.tableInstance.columns(index).search(query).draw();
			selectNone();
		};

		auditQuestionList.updateProcessAuditSelection = function (value) {
			auditQuestionList.auditType = value;
			auditQuestionList.searchTable(8, value);
		};

		auditQuestionList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			auditQuestionList.tableInstance = datatableObj;
		};

		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="auditQuestionList.uploadImage(' + data + ')"><span class=" icomoon-icon-file-upload green" aria-hidden="true"></span>Upload Image</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="auditQuestionList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="auditQuestionList.deleteQuestion(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		function questionHtml(data, type, full, meta) {
			if (data)
				return '<pre class="question-text">' + data + '</pre>';
			return '';
		}

		function objectNameHtml(data, type, full, meta) {
			if (data)
				return data.name;
			return '';
		}

		function imageHtml(data, type, full, meta) {
			if (data)
				return '<img style=""  src=' + BASE_URL + 'files?start=0&length=100&fileKey=' + data + ' class="product-image" />';
			return '';
		}

		function selectionHtml(data, type, full, meta) {
			if (data)
				return '<span class="select-single" data-id=' + data + ' onclick="selectClick(this)"></span>';
			return '';
		}

		function frequencyHtml(data, type, full, meta) {
			if (data)
				return data.charAt(0).toUpperCase() + data.substr(1).toLowerCase();
			return '';
		}

		auditQuestionList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		auditQuestionList.deleteQuestion = function (id) {
			if (id) {
				if ($window.confirm("Are you sure you want to delete?")) {
					CallRestApi.deleteRest('questions/' + id, function (response) {
						auditQuestionList.tableInstance.draw();
						selectNone();
					});
				}
			}
		}
		auditQuestionList.deleteMultipleItems = function () {
			var items = [];
			if ($window.confirm("Are you sure you want to delete multiple records?")) {
				$('.select-single').each(function () {
					var el = $(this);
					if (el.hasClass('checked')) {
						var item = { id: $(el).data('id') };
						items.push(item);
					}
				});
				CallRestApi.putRest('questions?operation=multipledelete', items, function (response) {
					auditQuestionList.tableInstance.draw();
					selectNone();
				});
			}
		}

		auditQuestionList.saveOrUpdate = function (id) {
			$scope.questionId = id;
			$scope.auditType = auditQuestionList.auditType;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/question/tmpl/form.html',
				controller: 'QuestionFormCtrl',
				controllerAs: 'questionForm',
				scope: $scope
			});
		}

		auditQuestionList.uploadImage = function (id) {
			$scope.questionId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/question/tmpl/upload-image.html',
				controller: 'UploadImageCtrl',
				controllerAs: 'uploadImageForm',
				scope: $scope,
				width: '29%'
			});
		}

		$scope.$on('ngDialog.closed', function (e, $dialog) {
			auditQuestionList.tableInstance.draw();
			selectNone();
		});

		selectAll = function (el) {
			$(el).toggleClass('checked');
			if ($(el).hasClass('checked')) {
				$('.select-single').each(function () {
					$(this).addClass('checked');
				});
				selectClick();
			} else {
				$('.select-single').each(function () {
					$(this).removeClass('checked');
				});
				auditQuestionList.disableDeleteBtn = true;
			}
		}

		selectClick = function (el) {
			var total = 0;
			var checked = 0;

			$(el).toggleClass('checked');

			$('.select-single').each(function () {
				if ($(this).hasClass('checked'))
					checked++;
				total++;
			});

			if (checked == total)
				$('#select-all').addClass('checked');
			else
				$('#select-all').removeClass('checked');

			if (checked > 0)
				auditQuestionList.disableDeleteBtn = false;
			else {
				$('#select-all').removeClass('checked');
				auditQuestionList.disableDeleteBtn = true;
			}

		}

		function selectNone() {
			$('.select-single').each(function () {
				$(this).removeClass('checked');
			});
			$('#select-all').removeClass('checked');
			auditQuestionList.disableDeleteBtn = true;
		}

	});
