angular.module('Solidus.Organization').controller('OrganizationListCtrl',
	function ($rootScope, $scope, DatatableService, DTColumnBuilder, DTOptionsBuilder, ngDialog, $compile, CallRestApi, BASE_URL, Lightbox) {

		var organizationList = this;

		organizationList.dtColumns = [
			DTColumnBuilder.newColumn("id").withTitle('ID'),
			DTColumnBuilder.newColumn("name").withTitle('Name').renderWith(nameHtml),
			DTColumnBuilder.newColumn("email").withTitle('Email'),
			DTColumnBuilder.newColumn("mobile").withTitle('Mobile'),
			DTColumnBuilder.newColumn("contactPersonName").withTitle('Contact Person Name'),
			DTColumnBuilder.newColumn("logoPath").withTitle('Logo').notSortable().renderWith(logoHtml),
			DTColumnBuilder.newColumn("id").withTitle('Actions').notSortable().renderWith(actionHtml)
		]

		var order = [0, 'desc']
		DatatableService.createOTable(this, 'organizations', organizationList.dtColumns, DTOptionsBuilder, $rootScope, null, order);

		organizationList.dtInstanceCallback = function (dtInstance) {
			var datatableObj = dtInstance.DataTable;
			organizationList.tableInstance = datatableObj;
		};
		organizationList.nameSearchQuery = '';
		organizationList.emailSearchQuery = '';
		organizationList.mobileSearchQuery = '';
		organizationList.contactPersonNameSearchQuery = '';

		organizationList.nameSearchTable = function () {
			var query = organizationList.nameSearchQuery;
			organizationList.tableInstance.columns(1).search(query).draw();
		};

		organizationList.contactPersonNameSearchTable = function () {
			var query = organizationList.contactPersonNameSearchQuery;
			organizationList.tableInstance.columns(4).search(query).draw();
		};
		organizationList.emailSearchTable = function () {
			var query = organizationList.emailSearchQuery;
			organizationList.tableInstance.columns(2).search(query).draw();
		};
		organizationList.mobileSearchTable = function () {
			var query = organizationList.mobileSearchQuery;
			organizationList.tableInstance.columns(3).search(query).draw();
		};

		function nameHtml(data, type, full, meta) {
			return '<a href="javascript:void(0)" ng-click="organizationList.viewDetail(' + full.id + ')">' + data + '</a>';
		}

		function logoHtml(data, type, full, meta) {
			if (data) {
				var style = full.themeColor ? '' : 'border: 2px solid #ddd;';
				return '<img src=' + BASE_URL + 'files?start=0&length=100&fileKey=' + data +
					' ng-click=organizationList.openLightboxModal("' + BASE_URL + 'files?start=0&length=100&fileKey=' + data + '")' +
					' class="org-image cursor-pointer" style="' + style + '"/>';
			}
			return '';
		}

		function actionHtml(data, type, full, meta) {
			var html = '<div class="dropdown drop">';
			html += '<button class="btn btn-primary dropdown-toggle theme-bg" type="button" data-toggle="dropdown"><i class="fa fa-ellipsis-v" aria-hidden="true"></i>';
			html += '</button>';
			html += '<ul class="dropdown-menu">';
			html += '<li><a href="javascript:void(0)" ng-click="organizationList.saveOrUpdate(' + data + ')"><span class="icomoon-icon-pencil blue" aria-hidden="true"></span>Update</a></li>';
			html += '<li><a href="javascript:void(0)" ng-click="organizationList.deleteOrganization(' + data + ')"><span class="icomoon-icon-remove-3 red" aria-hidden="true"></span>Delete</a></li>';
			html += '</ul>';
			html += '</div>';
			return html;
		}

		organizationList.dtOptions.withOption('fnRowCallback', function (nRow, data, dataIndex) {
			if(data.themeColor)
				$('td:nth-child(6)', nRow).css('background-color', '#' + data.themeColor);
			$compile(nRow)($scope);
		});

		organizationList.deleteOrganization = function (id) {
			if (id) {
				bootbox.confirm({
					message:"Are you sure you want to delete ?",
					title:'Delete',
	                callback: function(data) {
	                	if(data) {
	    					CallRestApi.deleteRest('organizations/' + id, function (response) {
	    						organizationList.tableInstance.draw();
	    					});
	                	}
	            	}
				});
			}
		}

		organizationList.viewDetail = function (id) {
			if (id) {
				$scope.organizationId = id;
				$rootScope.errors = [];
				ngDialog.open({
					templateUrl: 'src/solidus/organization/tmpl/detail.html',
					controller: 'OrganizationDetailCtrl',
					controllerAs: 'organizationDetail',
					scope: $scope
				});
			}
		}

		organizationList.saveOrUpdate = function (id) {
			$scope.organizationId = id;
			$rootScope.errors = [];
			ngDialog.open({
				templateUrl: 'src/solidus/organization/tmpl/form.html',
				controller: 'OrganizationFormCtrl',
				controllerAs: 'organizationForm',
				scope: $scope,
			});
		}

		organizationList.openLightboxModal = function (url) {
			if (url != '') {
				$scope.images = [{ url: url }]
				Lightbox.openModal($scope.images, 0);
			}
		};

	});
