angular.module('Solidus.SpotBuyQuestion').controller('SpotBuyQuestionListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, CallRestApi, BASE_URL, Lightbox, $location, UtilsService, ENVIRONMENT_TYPE) {

		var spotBuyQuestionList = this;
		spotBuyQuestionList.disableDeleteBtn = true;

		var type = 'SPOT_BUY';
		if($location.path().toLowerCase().includes('iqc'))
			type = 'IQC';
		else if($location.path().toLowerCase().includes('pdi'))
			type = 'PDI';
		$scope.spotBuyType = type;

		spotBuyQuestionList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('<span id="select-all" onclick="selectAll(this);" ></span>').notSortable().renderWith(selectionHtml),
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("sampleAttribute").withTitle('Sample Attribute / Variable').renderWith(questionHtml),
			DTColumnBuilder.newColumn("questionText").withTitle('Spec / Data').renderWith(questionHtml),
			DTColumnBuilder.newColumn("tolerance").withTitle('Criteria / Tolerance').renderWith(questionHtml),
			DTColumnBuilder.newColumn("spotBuySubCategory").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand ? 'Commodity Category' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'Stage' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous ? 'Material' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Part' : 'Category').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("spotBuySubCategory.material").withTitle('Material').renderWith(objectNumberHtml),
			DTColumnBuilder.newColumn("spotBuySubCategory.material.materialGroup").withTitle('Material Group').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("spotBuySubCategory.modelNumber").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Part Number' : 'Model Number'),
			DTColumnBuilder.newColumn("spotBuySubCategory.materialGroup").withTitle('Material Group').renderWith(objectNameHtml),
			DTColumnBuilder.newColumn("path").withTitle('Image').notSortable().renderWith(imageHtml),
			DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml)
		]

		if(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
			spotBuyQuestionList.dtColumns[2].visible = false;
		if (UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorTitan) {
			spotBuyQuestionList.dtColumns[6].visible = false;
			spotBuyQuestionList.dtColumns[7].visible = false;
		}
		if (UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendorLuminous && UtilsService.getEnvironmentType() !== ENVIRONMENT_TYPE.vendor)
			spotBuyQuestionList.dtColumns[8].visible = false;
		if (!($scope.spotBuyType === 'IQC' && UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous))
			spotBuyQuestionList.dtColumns[9].visible = false;
		if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand)
			spotBuyQuestionList.dtColumns[4].visible = false;

		var order = [1, 'desc'];
		DatatableService.createOTable(this, 'questions?getForSpotBuyByType&type=' + type, spotBuyQuestionList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		spotBuyQuestionList.searchTable = function (index, query) {
			$rootScope.errors =[];
			spotBuyQuestionList.tableInstance.columns(index).search(query).draw();
			selectNone();
		};

		spotBuyQuestionList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			spotBuyQuestionList.tableInstance = datatableObj;
		};

		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="spotBuyQuestionList.uploadImage(' + data + ')"><span class=" icomoon-icon-file-upload green" aria-hidden="true"></span>Upload Image</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="spotBuyQuestionList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="spotBuyQuestionList.deleteItem(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		function questionHtml(data, type, full, meta) {
			if (data)
				return '<pre class="question-text">' + data + '</pre>';
			return '';
		}

		function objectNumberHtml(data, type, full, meta) {
			if (data)
				return data.number;
			return ''
		}

		function objectNameHtml(data, type, full, meta) {
			if (data)
				return data.name;
			return '';
		}

		function imageHtml(data, type, full, meta) {
			if (data)
				return '<img src=' + BASE_URL + 'files?start=0&length=100&fileKey=' + data +
					' ng-click=spotBuyQuestionList.openLightboxModal("' + BASE_URL + 'files?start=0&length=100&fileKey=' + data + '")' +
					' class="product-image cursor-pointer" />';
			return '';
		}

		function selectionHtml(data, type, full, meta) {
			if (data)
				return '<span class="select-single" data-id=' + data + ' onclick="selectClick(this)"></span>';
			return '';
		}

		spotBuyQuestionList.dtOptions.withOption('fnRowCallback', function (nRow) {
			$compile(nRow)($scope);
		});

		spotBuyQuestionList.deleteItem = function (id) {
			if (id) {
				if ($window.confirm("Are you sure you want to delete?")) {
					CallRestApi.deleteRest('questions/' + id, function (response) {
						spotBuyQuestionList.tableInstance.draw();
						selectNone();
					});
				}
			}
		}
		spotBuyQuestionList.deleteMultipleItems = function () {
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
					spotBuyQuestionList.tableInstance.draw();
					selectNone();
				});
			}
		}

		spotBuyQuestionList.saveOrUpdate = function (id) {
			$scope.questionId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/spot-buy-question/tmpl/form.html',
				controller: 'SpotBuyQuestionFormCtrl',
				controllerAs: 'spotBuyQuestionForm',
				scope: $scope
			});
		}

		spotBuyQuestionList.uploadImage = function (id) {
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
			spotBuyQuestionList.tableInstance.draw();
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
				spotBuyQuestionList.disableDeleteBtn = true;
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
				spotBuyQuestionList.disableDeleteBtn = false;
			else {
				$('#select-all').removeClass('checked');
				spotBuyQuestionList.disableDeleteBtn = true;
			}

		}

		function selectNone() {
			$('.select-single').each(function () {
				$(this).removeClass('checked');
			});
			$('#select-all').removeClass('checked');
			spotBuyQuestionList.disableDeleteBtn = true;
		}

		spotBuyQuestionList.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{ url: url }]
				Lightbox.openModal($scope.images, 0);
			}
		};

	});
