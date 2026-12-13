angular.module('Solidus.Question').controller('QuestionListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, $window, CallRestApi, BASE_URL, UtilsService, ENVIRONMENT_TYPE) {

		var questionList = this;
		questionList.disableDeleteBtn = true;
    	
		questionList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('<span id="select-all" onclick="selectAll(this);" ></span>').notSortable().renderWith(selectionHtml),
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("questionText").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'Parameters' : 'Verification Points').renderWith(questionHtml),
			DTColumnBuilder.newColumn("assembly").withTitle('Assembly Name').renderWith(assemblyHtml),
			DTColumnBuilder.newColumn("assembly.drawingNumber").withTitle(UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor ? 'Part Number' : (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorVertiv || UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLegrand) ? 'Part Code' : UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan ? 'Material Number' : 'Model Number'),
			DTColumnBuilder.newColumn("stage").withTitle('Stage').renderWith(stageHtml),
			DTColumnBuilder.newColumn("path").withTitle('Image').notSortable().renderWith(imageHtml),
			DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml)
		]

		var order=[1, 'desc'];
		DatatableService.createOTable(this, 'questions', questionList.dtColumns, DTOptionsBuilder, $rootScope, null, order);
    	
		questionList.searchTable = function(index, query) {
			questionList.tableInstance.columns(index).search(query).draw();
			selectNone();
		};
     	
		questionList.dtInstanceCallback = function(dtInstance){
			var datatableObj = dtInstance.DataTable;
			questionList.tableInstance = datatableObj;
		};
    	 
		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="questionList.uploadImage(' + data + ')"><span class=" icomoon-icon-file-upload green" aria-hidden="true"></span>Upload Image</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="questionList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="questionList.deleteQuestion(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}
   	 	
		function questionHtml(data, type, full, meta) {
			if(data)
				return '<pre class="question-text">' + data + '</pre>';
			return '';
		}
		
		function assemblyHtml(data, type, full, meta) {
			if(data)
				return data.name;
			return '';
		}

		function frequencyHtml(data, type, full, meta) {
			if (data)
				return data.charAt(0).toUpperCase() + data.substr(1).toLowerCase();
			return '';
		}
 
		function stageHtml(data, type, full, meta){
			if(data)
				return data.stageName;
			return '';
		}

		function imageHtml(data, type, full, meta) {
			if(data)
				return '<img style=""  src=' + BASE_URL + 'files?start=0&length=100&fileKey=' + data + ' class="product-image" />';
			return '';
		}

		function selectionHtml(data, type, full, meta) {
			if(data)
				return '<span class="select-single" data-id=' + data + ' onclick="selectClick(this)"></span>';
			return '';
		}
 
		questionList.dtOptions.withOption('fnRowCallback', function(nRow) {
			$compile(nRow)($scope);
		});
   	 
		questionList.deleteQuestion = function(id) {
			if(id) {
				if($window.confirm("Are you sure you want to delete?")) {
					CallRestApi.deleteRest('questions/' + id, function(response) {
						questionList.tableInstance.draw();
						selectNone();
					});
				}
			}
		}
		questionList.deleteMultipleItems = function() {
			var items = [];
			if($window.confirm("Are you sure you want to delete multiple records?")) {
				$('.select-single').each(function() {
					var el = $(this);
					if(el.hasClass('checked')) {
						var item = { id: $(el).data('id') };
						items.push( item );
					}
				});
				CallRestApi.putRest('questions?operation=multipledelete',items , function(response) {
					questionList.tableInstance.draw();
					selectNone();
				});
			}
		}
 	 
		questionList.saveOrUpdate = function(id) {
			$scope.questionId = id;
			$scope.auditType = null;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/question/tmpl/form.html',
				controller: 'QuestionFormCtrl',
				controllerAs: 'questionForm',
				scope: $scope
			});
		}
   	
		questionList.uploadImage = function(id) {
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
			questionList.tableInstance.draw();
			selectNone();
		});
		
		selectAll = function(el) {
			$(el).toggleClass('checked');
			if( $(el).hasClass('checked') ) {
				$('.select-single').each(function() {
					$(this).addClass('checked');
				});
				selectClick();
			} else {
				$('.select-single').each(function() {
					$(this).removeClass('checked');
				});
				questionList.disableDeleteBtn = true;
			}
		}

		selectClick = function(el) {
			var total = 0;
			var checked = 0;
			
			$(el).toggleClass('checked');
			
			$('.select-single').each(function() {
				if($(this).hasClass('checked'))
					checked++;
				total++;
			});
			
			if(checked == total)
				$('#select-all').addClass('checked');
			else
				$('#select-all').removeClass('checked');
			
			if(checked > 0)
				questionList.disableDeleteBtn = false;
			else {
				$('#select-all').removeClass('checked');
				questionList.disableDeleteBtn = true;
			}
			
		}
		
		function selectNone() {
			$('.select-single').each(function() {
				$(this).removeClass('checked');
			});
			$('#select-all').removeClass('checked');
			questionList.disableDeleteBtn = true;
		}
   	
	});
