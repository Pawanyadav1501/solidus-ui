var myModule = angular.module('Solidus', ['ngRoute', 'ngStorage', 'ngDialog',
	'ngSanitize', 'ui.select', 'ds.clock', 'timer', 'ngBootbox',
	'bootstrapLightbox', 'chart.js', 'tc.chartjs', 'daterangepicker',
	'angularjs-dropdown-multiselect', 'ngTreetable',
	'isteven-multi-select', 'dcbImgFallback', 'angular-uuid',
	'color.picker', 'rzSlider', 'Solidus.Common', 'Solidus.Login',
	'Solidus.OrganizationAdmin', 'Solidus.Admin', 'Solidus.Factory',
	'Solidus.Assembly', 'Solidus.AssignAssembly',
	'Solidus.AssignAuditArea', 'Solidus.AssemblyTree',
	'Solidus.Inspection', 'Solidus.Batch', 'Solidus.Mytask',
	'Solidus.ProcessAudit', 'Solidus.Client', 'Solidus.Employee',
	'Solidus.Organization', 'Solidus.Shifts', 'Solidus.Product',
	'Solidus.Revision', 'Solidus.Question', 'Solidus.AuditQuestion',
	'Solidus.Report', 'Solidus.DocNumbers', 'Solidus.WorkOrders',
	'Solidus.CheckList', 'Solidus.AuditChecklist', 'Solidus.Notification',
	'Solidus.Satge', 'Solidus.StageCategory', 'Solidus.City',
	'Solidus.Sector', 'Solidus.Department', 'Solidus.FactoryAdmin',
	'Solidus.DashboardLimit', 'Solidus.IntegrationReport',
	'Solidus.EscalationConfiguration', 'Solidus.EscalationEmailTemplate',
	'Solidus.NonConformance', 'Solidus.NonConformanceTeam',
	'Solidus.DefectTeam', 'Solidus.Escalation', 'Solidus.ProcessStage',
	'Solidus.AssignProcessStage', 'Solidus.CTQParamenter',
	'Solidus.AuditArea', 'Solidus.NcStage', 'Solidus.DefectGroup',
	'Solidus.ProcessAuditCategory', 'Solidus.Defect', 'Solidus.Holiday',
	'Solidus.SpotBuyCategory', 'Solidus.SpotBuySubCategory',
	'Solidus.SpotBuyQuestion', 'Solidus.SpotBuyChecklist',
	'Solidus.CodeGroup', 'Solidus.Code', 'Solidus.AssignSpotBuy',
	'Solidus.SpotBuy', 'Solidus.SpotBuyDefect', 'Solidus.PartCategory',
	'Solidus.Commodity', 'Solidus.Part', 'Solidus.Manufacture',
	'Solidus.ManufacturingPart', 'Solidus.Distributor',
	'Solidus.Dashboard', 'Solidus.SpotBuyRequest', 'Solidus.SpotBuyTeam',
	'Solidus.Authentication', 'Solidus.RedirectSSO', 'Solidus.MigrateData',
	'Solidus.OpenDashboard', 'Solidus.SpotBuyReport', 'Solidus.IQC',
	'Solidus.ProductRating', 'Solidus.ProductLine', 'Solidus.Item',
	'Solidus.LogisticFormField', 'Solidus.LogisticForm',
	'Solidus.FaultIntimation', 'Solidus.Country', 'Solidus.State',
	'Solidus.SamplingPlan', 'Solidus.SamplingPlanIQC',
	'Solidus.MaterialGroup', 'Solidus.Material',
	'Solidus.FaultIntimationTeam', 'Solidus.SAP', 'Solidus.SSCRule',
	'Solidus.MobileApp', 'Solidus.ImportQuantity']);

myModule
	.config(function($routeProvider, $httpProvider, $locationProvider) {
		$locationProvider.html5Mode(true);
		$routeProvider
			.when(
				'/redirectsso',
				{
					templateUrl: 'src/solidus/redirect-sso/tmpl/redirect-sso.html',
					controller: 'RedirectSSOCtrl',
					controllerAs: 'redirectSSO'
				})
			.when(
				'/authentication',
				{
					templateUrl: 'src/solidus/authentication/tmpl/authentication.html',
					controller: 'AuthenticationCtrl',
					controllerAs: 'authentication'
				})
			.when(
				'/authredirect',
				{
					templateUrl: 'src/solidus/authentication/tmpl/authredirect.html',
					controller: 'AuthRedirectCtrl',
					controllerAs: 'authRedirect'
				})
			.when(
				'/firstlogin',
				{
					templateUrl: 'src/solidus/login/tmpl/first-login.html',
					controller: 'FirstLoginCtrl',
					controllerAs: 'firstLogin'
				})
			.when(
				'/passwordreset',
				{
					templateUrl: 'src/solidus/login/tmpl/passwordreset.html',
					controller: 'PasswordResetCtrl',
					controllerAs: 'passwordReset'
				})
			.when(
				'/orgadmindashbord',
				{
					templateUrl: 'src/solidus/organization-admin/tmpl/dashboard.html',
					controller: 'OrganizationAdminDashboardCtrl',
					controllerAs: 'organizationAdminDashboard'
				})
			.when(
				'/factorydashboard',
				{
					templateUrl: 'src/solidus/organization-admin/tmpl/dashboard.html',
					controller: 'OrganizationAdminDashboardCtrl',
					controllerAs: 'organizationAdminDashboard'
				})
			.when(
				'/dashbord',
				{
					templateUrl: 'src/solidus/dashboard/tmpl/dashboard.html',
					controller: 'DashboardCtrl',
					controllerAs: 'dashboard'
				})
			.when(
				'/lmnsdashbord',
				{
					templateUrl: 'src/solidus/dashboard/tmpl/lmns-dashboard.html',
					controller: 'LmnsDashboardCtrl',
					controllerAs: 'lmnsDashboard'
				})
			.when('/assemblies', {
				templateUrl: 'src/solidus/assembly/tmpl/list.html',
				controller: 'AssembliesListCtrl',
				controllerAs: 'assembliesList'
			})
			.when(
				'/assemblytrees',
				{
					templateUrl: 'src/solidus/assembly-tree/tmpl/list.html',
					controller: 'AssembliesTreeListCtrl',
					controllerAs: 'assembliesTreeList'
				})
			.when(
				'/assignassemblies',
				{
					templateUrl: 'src/solidus/assign-assembly/tmpl/list.html',
					controller: 'AssignAssembliesListCtrl',
					controllerAs: 'assignAssembliesList'
				})
			.when(
				'/assignauditareas',
				{
					templateUrl: 'src/solidus/assign-audit-area/tmpl/list.html',
					controller: 'AssignAuditAreaListCtrl',
					controllerAs: 'assignAuditAreaList'
				})
			.when('/inspections', {
				templateUrl: 'src/solidus/inspection/tmpl/list.html',
				controller: 'InspectionListCtrl',
				controllerAs: 'inspectionList'
			})
			.when(
				'/savedinspections',
				{
					templateUrl: 'src/solidus/inspection/tmpl/savedList.html',
					controller: 'SavedInspectionListCtrl',
					controllerAs: 'savedInspectionList'
				})
			.when(
				'/assignedinspections',
				{
					templateUrl: 'src/solidus/inspection/tmpl/assignedList.html',
					controller: 'AssignedInspectionListCtrl',
					controllerAs: 'assignedInspectionList'
				})
			.when(
				'/submittedinspections',
				{
					/*
					 * templateUrl:
					 * 'src/solidus/inspection/tmpl/submittedList.html',
					 * controller: 'SubmittedInspectionListCtrl',
					 * controllerAs: 'submittedInspectionList'
					 */
					templateUrl: 'src/solidus/report/tmpl/datewaise-report.html',
					controller: 'DateWaiseReportCtrl',
					controllerAs: 'dateWaiseReport'
				})
			.when(
				'/mycompletedinspections',
				{
					templateUrl: 'src/solidus/report/tmpl/my-datewaise-report.html',
					controller: 'MyDateWaiseReportCtrl',
					controllerAs: 'myDateWaiseReport'
				})
			.when(
				'/incompleteinspections',
				{
					templateUrl: 'src/solidus/inspection/tmpl/incomplete-list.html',
					controller: 'IncompleteInspectionListCtrl',
					controllerAs: 'incompleteInspectionList'
				})
			.when(
				'/uncompletedinspections',
				{
					templateUrl: 'src/solidus/inspection/tmpl/uncompleted-list.html',
					controller: 'UncompletedInspectionListCtrl',
					controllerAs: 'uncompletedInspectionList'
				})
			.when(
				'/pendingreviewinspections',
				{
					templateUrl: 'src/solidus/inspection/tmpl/pendingReviewList.html',
					controller: 'PendingReviewInspectionListCtrl',
					controllerAs: 'pendingReviewInspectionList'
				})
			.when(
				'/rejectedinspections',
				{
					templateUrl: 'src/solidus/inspection/tmpl/rejectedlist.html',
					controller: 'RejectedListCtrl',
					controllerAs: 'rejectedList'
				})
			.when(
				'/finishedinspections',
				{
					templateUrl: 'src/solidus/inspection/tmpl/finishedlist.html',
					controller: 'FinishedListCtrl',
					controllerAs: 'finishedList'
				})
			.when('/batches', {
				templateUrl: 'src/solidus/batch/tmpl/list.html',
				controller: 'BatchListCtrl',
				controllerAs: 'batchList'
			})
			.when('/premytasks/:inspectionId?', {
				templateUrl: 'src/solidus/my-task/tmpl/pre-form.html',
				controller: 'PreMyTaskFormCtrl',
				controllerAs: 'preMytaskForm'
			})
			.when(
				'/subassemblyintegartions',
				{
					templateUrl: 'src/solidus/my-task/tmpl/sub-assembly-integartion-form.html',
					controller: 'SubAssemblyIntegartionForm',
					controllerAs: 'subAssemblyIntegartionForm'
				})
			.when(
				'/mytask/:checkListId?/:inspectionId?/:stageInspectionId?/:assignInspectionRound?/:assemblyId?/:inspectionRound?',
				{
					templateUrl: 'src/solidus/my-task/tmpl/form.html',
					controller: 'MyTaskFormCtrl',
					controllerAs: 'mytaskForm'
				})
			.when('/mytaskdetails/:inspectionId', {
				templateUrl: 'src/solidus/my-task/tmpl/detail.html',
				controller: 'MyTaskDetailCtrl',
				controllerAs: 'myTaskDetail'
			})
			.when(
				'/mydefects',
				{
					templateUrl: 'src/solidus/my-task/tmpl/my-defect-list.html',
					controller: 'MyDefectListCtrl',
					controllerAs: 'myDefectList'
				})
			.when(
				'/myresolveddefects',
				{
					templateUrl: 'src/solidus/my-task/tmpl/my-resolved-defect-list.html',
					controller: 'MyResolvedDefectListCtrl',
					controllerAs: 'myResolvedDefectList'
				})
			.when(
				'/preprocessaudits/:auditType?',
				{
					templateUrl: 'src/solidus/process-audit/tmpl/pre-form.html',
					controller: 'PreProcessAuditFormCtrl',
					controllerAs: 'preProcessAuditForm'
				})
			.when(
				'/processaudits/:checkListId?/:processAuditId?/:frequency?/:isSavedInspection?',
				{
					templateUrl: 'src/solidus/process-audit/tmpl/form.html',
					controller: 'ProcessAuditFormCtrl',
					controllerAs: 'processAuditForm'
				})
			.when(
				'/processauditdetails/:processAuditId',
				{
					templateUrl: 'src/solidus/process-audit/tmpl/detail.html',
					controller: 'ProcessAuditDetailCtrl',
					controllerAs: 'processAuditDetail'
				})
			.when(
				'/mypreprocessaudits/:auditType?',
				{
					templateUrl: 'src/solidus/process-audit/tmpl/my-list.html',
					controller: 'MyProcessAuditListCtrl',
					controllerAs: 'myProcessAuditList'
				})
			.when('/clients', {
				templateUrl: 'src/solidus/client/tmpl/list.html',
				controller: 'ClientListCtrl',
				controllerAs: 'clientList'
			})
			.when('/employee', {
				templateUrl: 'src/solidus/employee/tmpl/list.html',
				controller: 'EmployeeListCtrl',
				controllerAs: 'employeeList'
			})
			.when(
				'/disabledemployees',
				{
					templateUrl: 'src/solidus/employee/tmpl/disabled-employees-list.html',
					controller: 'DisabledEmployeeListCtrl',
					controllerAs: 'disabledEmployeeList'
				})
			.when(
				'/organizations',
				{
					templateUrl: 'src/solidus/organization/tmpl/list.html',
					controller: 'OrganizationListCtrl',
					controllerAs: 'organizationList'
				})
			.when(
				'/organizationadmins',
				{
					templateUrl: 'src/solidus/organization/tmpl/admin-list.html',
					controller: 'OrganizationAdminListCtrl',
					controllerAs: 'organizationAdminList'
				})
			.when('/factories', {
				templateUrl: 'src/solidus/factory/tmpl/list.html',
				controller: 'FactoryListCtrl',
				controllerAs: 'factoryList'
			})
			.when(
				'/factoryadmins',
				{
					templateUrl: 'src/solidus/factory-admin/tmpl/list.html',
					controller: 'FactoryAdminListCtrl',
					controllerAs: 'factoryAdminList'
				})
			.when(
				'/dashboardlimits',
				{
					templateUrl: 'src/solidus/dashboard-limit/tmpl/list.html',
					controller: 'DashboardLimitListCtrl',
					controllerAs: 'dashboardLimitList'
				})
			.when('/shifts', {
				templateUrl: 'src/solidus/shifts/tmpl/list.html',
				controller: 'ShiftsListCtrl',
				controllerAs: 'shiftsList'
			})
			.when('/products', {
				templateUrl: 'src/solidus/product/tmpl/list.html',
				controller: 'ProductListCtrl',
				controllerAs: 'productList'
			})
			.when('/sectors', {
				templateUrl: 'src/solidus/sector/tmpl/list.html',
				controller: 'SectorListCtrl',
				controllerAs: 'sectorList'
			})
			.when('/departments', {
				templateUrl: 'src/solidus/department/tmpl/list.html',
				controller: 'DepartmentListCtrl',
				controllerAs: 'departmentList'
			})
			.when('/cities', {
				templateUrl: 'src/solidus/city/tmpl/list.html',
				controller: 'CityListCtrl',
				controllerAs: 'cityList'
			})
			.when('/revisions', {
				templateUrl: 'src/solidus/revision/tmpl/list.html',
				controller: 'RevisionListCtrl',
				controllerAs: 'revisionList'
			})
			.when('/questions', {
				templateUrl: 'src/solidus/question/tmpl/list.html',
				controller: 'QuestionListCtrl',
				controllerAs: 'questionList'
			})
			.when(
				'/auditquestions',
				{
					templateUrl: 'src/solidus/audit-question/tmpl/list.html',
					controller: 'AuditQuestionListCtrl',
					controllerAs: 'auditQuestionList'
				})
			.when('/reports', {
				templateUrl: 'src/solidus/report/tmpl/report.html',
				controller: 'ReportCtrl',
				controllerAs: 'report'
			})
			.when(
				'/inspectorreports',
				{
					templateUrl: 'src/solidus/report/tmpl/inspector-report.html',
					controller: 'InspectorReportCtrl',
					controllerAs: 'inspectorReport'
				})
			.when(
				'/defectreports',
				{
					templateUrl: 'src/solidus/report/tmpl/defect-report.html',
					controller: 'DefectReportCtrl',
					controllerAs: 'defectReport'
				})
			.when(
				'/datewaisereports',
				{
					templateUrl: 'src/solidus/report/tmpl/datewaise-report.html',
					controller: 'DateWaiseReportCtrl',
					controllerAs: 'dateWaiseReport'
				})
			.when('/docnumbers', {
				templateUrl: 'src/solidus/doc-number/tmpl/list.html',
				controller: 'DocNumbersListCtrl',
				controllerAs: 'docNumbersList'
			})
			.when('/workorders', {
				templateUrl: 'src/solidus/work-order/tmpl/list.html',
				controller: 'WorkOrdersListCtrl',
				controllerAs: 'workOredersList'
			})
			.when('/checklists', {
				templateUrl: 'src/solidus/checklist/tmpl/list.html',
				controller: 'CheckListListCtrl',
				controllerAs: 'checkList'
			})
			.when(
				'/auditchecklists',
				{
					templateUrl: 'src/solidus/audit-checklist/tmpl/list.html',
					controller: 'AuditChecklistListCtrl',
					controllerAs: 'auditChecklistList'
				})
			.when('/configchecklists', {
				templateUrl: 'src/solidus/checklist/tmpl/form.html',
				controller: 'CheckListFormCtrl',
				controllerAs: 'checkListForm'
			})
			.when('/configchecklists2', {
				templateUrl: 'src/solidus/checklist/tmpl/form2.html',
				controller: 'CheckListForm2Ctrl',
				controllerAs: 'checkListForm2'
			})
			.when(
				'/notifications',
				{
					templateUrl: 'src/solidus/notification/tmpl/list.html',
					controller: 'NotificationListCtrl',
					controllerAs: 'notificationList'
				})
			.when(
				'/notificationsettings',
				{
					templateUrl: 'src/solidus/notification/tmpl/settingDetails.html',
					controller: 'NotificationSettingDetailsCtrl',
					controllerAs: 'notificationSettingDetails'
				})
			.when(
				'/editnotificationsettings',
				{
					templateUrl: 'src/solidus/notification/tmpl/settingForm.html',
					controller: 'NotificationSettingFormCtrl',
					controllerAs: 'notificationSettingFrom'
				})
			.when('/stages', {
				templateUrl: 'src/solidus/stage/tmpl/list.html',
				controller: 'StageListCtrl',
				controllerAs: 'stageList'
			})
			.when(
				'/stagecategories',
				{
					templateUrl: 'src/solidus/stage-category/tmpl/list.html',
					controller: 'StageCategoryListCtrl',
					controllerAs: 'stageCategoryList'
				})
			.when(
				'/inspectionreports',
				{
					templateUrl: 'src/solidus/integration-report/tmpl/integration-report.html',
					controller: 'IntegrationReportCtrl',
					controllerAs: 'integrationReport'
				})
			.when(
				'/escalationconfigurations',
				{
					templateUrl: 'src/solidus/escalation-configuration/tmpl/list.html',
					controller: 'EscalationConfigurationListCtrl',
					controllerAs: 'escalationConfigurationList'
				})
			.when(
				'/escalationemailtemplates',
				{
					templateUrl: 'src/solidus/escalation-email-template/tmpl/list.html',
					controller: 'EscalationEmailTemplateListCtrl',
					controllerAs: 'escalationEmailTemplateList'
				})
			.when(
				'/nonconformances',
				{
					templateUrl: 'src/solidus/non-conformance/tmpl/list.html',
					controller: 'NonConformanceListCtrl',
					controllerAs: 'nonConformanceList'
				})
			.when(
				'/mynonconformances',
				{
					templateUrl: 'src/solidus/non-conformance/tmpl/my-list.html',
					controller: 'MyNonConformanceListCtrl',
					controllerAs: 'myNonConformanceList'
				})
			.when(
				'/myqanonconformances',
				{
					templateUrl: 'src/solidus/non-conformance/tmpl/my-qa-list.html',
					controller: 'MyQANonConformanceListCtrl',
					controllerAs: 'myQANonConformanceList'
				})
			.when(
				'/nonconformanceteams',
				{
					templateUrl: 'src/solidus/non-conformance-team/tmpl/list.html',
					controller: 'NonConformanceTeamListCtrl',
					controllerAs: 'nonConformanceTeamList'
				})
			.when('/defectteams', {
				templateUrl: 'src/solidus/defect-team/tmpl/list.html',
				controller: 'DefectTeamListCtrl',
				controllerAs: 'defectTeamList'
			})
			.when('/escalations', {
				templateUrl: 'src/solidus/escalation/tmpl/list.html',
				controller: 'EscalationListCtrl',
				controllerAs: 'escalationList'
			})
			.when(
				'/myescalations',
				{
					templateUrl: 'src/solidus/escalation/tmpl/my-list.html',
					controller: 'MyEscalationListCtrl',
					controllerAs: 'myEscalationList'
				})
			.when(
				'/processstages',
				{
					templateUrl: 'src/solidus/process-stage/tmpl/list.html',
					controller: 'ProcessStageListCtrl',
					controllerAs: 'processStageList'
				})
			.when(
				'/assignprocesstages',
				{
					templateUrl: 'src/solidus/assign-process-stage/tmpl/list.html',
					controller: 'AssignProcessStageListCtrl',
					controllerAs: 'assignProcessStageList'
				})
			.when(
				'/prectqparameters',
				{
					templateUrl: 'src/solidus/ctq-parameter/tmpl/pre-form.html',
					controller: 'PreCTQParamenterFormCtrl',
					controllerAs: 'preCTQParamenterForm'
				})
			.when(
				'/samplectqparameterforms/:processStageId',
				{
					templateUrl: 'src/solidus/ctq-parameter/tmpl/sample-form.html',
					controller: 'CTQParamenterSampleFormCtrl',
					controllerAs: 'ctqParameterSampleForm'
				})
			.when(
				'/ctqparameterforms/:ctqParameterId',
				{
					templateUrl: 'src/solidus/ctq-parameter/tmpl/form.html',
					controller: 'CTQParamenterFormCtrl',
					controllerAs: 'ctqParameterForm'
				})
			.when(
				'/ctqparameters',
				{
					templateUrl: 'src/solidus/ctq-parameter/tmpl/list.html',
					controller: 'CTQParamenterListCtrl',
					controllerAs: 'ctqParamenterList'
				})
			.when(
				'/completedctqparameters',
				{
					templateUrl: 'src/solidus/ctq-parameter/tmpl/completed-list.html',
					controller: 'CompletedCTQParamenterListCtrl',
					controllerAs: 'completedCtqParamenterList'
				})
			.when(
				'/ctqparameters/:ctqParameterId',
				{
					templateUrl: 'src/solidus/ctq-parameter/tmpl/detail.html',
					controller: 'CTQParamenterDetailCtrl',
					controllerAs: 'ctqParamenterDetail'
				})
			.when(
				'/cpcpk',
				{
					templateUrl: 'src/solidus/ctq-parameter/tmpl/cp-cpk.html',
					controller: 'CpCpkListCtrl',
					controllerAs: 'cpCpkList'
				})
			.when(
				'/cpcpkinspection',
				{
					templateUrl: 'src/solidus/ctq-parameter/tmpl/cp-cpk-inspection.html',
					controller: 'CpCpkInspectionListCtrl',
					controllerAs: 'cpCpkInspectionList'
				})
			.when(
				'/factoryproductreports/:factoryId',
				{
					templateUrl: 'src/solidus/report/tmpl/factory-product-report.html',
					controller: 'FactoryProductReportCtrl',
					controllerAs: 'factoryProductReport'
				})
			.when(
				'/productdefectreports/:productId/:factoryId',
				{
					templateUrl: 'src/solidus/report/tmpl/product-defect-report.html',
					controller: 'ProductDefectReportCtrl',
					controllerAs: 'productDefectReport'
				})
			.when(
				'/stagedefectreports/:productId/:factoryId',
				{
					templateUrl: 'src/solidus/report/tmpl/stage-defect-report.html',
					controller: 'StageDefectReportCtrl',
					controllerAs: 'stageDefectReport'
				})
			.when(
				'/factoryinspectorreports/:factoryId',
				{
					templateUrl: 'src/solidus/report/tmpl/factory-inspector-report.html',
					controller: 'FactoryInspectorReportCtrl',
					controllerAs: 'factoryInspectorReport'
				})
			.when('/auditareas/:auditType?', {
				templateUrl: 'src/solidus/audit-area/tmpl/list.html',
				controller: 'AuditAreaListCtrl',
				controllerAs: 'auditAreaList'
			})
			.when('/ncstages', {
				templateUrl: 'src/solidus/nc-stage/tmpl/list.html',
				controller: 'NcStageListCtrl',
				controllerAs: 'ncStageList'
			})
			.when(
				'/defectgroups',
				{
					templateUrl: 'src/solidus/defect-group/tmpl/list.html',
					controller: 'DefectGroupListCtrl',
					controllerAs: 'defectGroupList'
				})
			.when(
				'/processauditcategories/:auditType?',
				{
					templateUrl: 'src/solidus/process-audit-category/tmpl/list.html',
					controller: 'ProcessAuditCategoryListCtrl',
					controllerAs: 'processAuditCategoryList'
				})
			.when('/defects', {
				templateUrl: 'src/solidus/defect/tmpl/list.html',
				controller: 'DefectListCtrl',
				controllerAs: 'defectList'
			})
			.when('/holidays', {
				templateUrl: 'src/solidus/holiday/tmpl/list.html',
				controller: 'HolidayListCtrl',
				controllerAs: 'holidayList'
			})
			.when(
				'/spotbuycategories',
				{
					templateUrl: 'src/solidus/spot-buy-category/tmpl/list.html',
					controller: 'SpotBuyCategoryListCtrl',
					controllerAs: 'spotBuyCategoryList'
				})
			.when(
				'/spotbuysubcategories',
				{
					templateUrl: 'src/solidus/spot-buy-sub-category/tmpl/list.html',
					controller: 'SpotBuySubCategoryListCtrl',
					controllerAs: 'spotBuySubCategoryList'
				})
			.when(
				'/spotbuyquestions',
				{
					templateUrl: 'src/solidus/spot-buy-question/tmpl/list.html',
					controller: 'SpotBuyQuestionListCtrl',
					controllerAs: 'spotBuyQuestionList'
				})
			.when(
				'/spotbuychecklists',
				{
					templateUrl: 'src/solidus/spot-buy-checklist/tmpl/list.html',
					controller: 'SpotBuyChecklistListCtrl',
					controllerAs: 'spotBuyChecklist'
				})
			.when(
				'/configspotbuychecklists',
				{
					templateUrl: 'src/solidus/spot-buy-checklist/tmpl/form.html',
					controller: 'SpotBuyChecklistFormCtrl',
					controllerAs: 'spotBuyChecklistForm'
				})
			.when(
				'/assignspotbuys',
				{
					templateUrl: 'src/solidus/assign-spot-buy/tmpl/list.html',
					controller: 'AssignSpotBuyListCtrl',
					controllerAs: 'assignSpotBuyList'
				})
			.when(
				'/prespotbuys/:spotBuyRequestId?/:spotBuyId?',
				{
					templateUrl: 'src/solidus/spot-buy/tmpl/pre-form.html',
					controller: 'PreSpotBuyFormCtrl',
					controllerAs: 'preSpotBuyForm'
				})
			.when('/spotbuys/:checklistId?/:spotBuyId?', {
				templateUrl: 'src/solidus/spot-buy/tmpl/form.html',
				controller: 'SpotBuyFormCtrl',
				controllerAs: 'spotBuyForm'
			})
			.when('/spotbuydetails/:spotBuyId?', {
				templateUrl: 'src/solidus/spot-buy/tmpl/detail.html',
				controller: 'SpotBuyDetailCtrl',
				controllerAs: 'spotBuyDetail'
			})
			.when(
				'/spotbuydefects',
				{
					templateUrl: 'src/solidus/spot-buy-defect/tmpl/list.html',
					controller: 'SpotBuyDefectListCtrl',
					controllerAs: 'spotBuyDefectList'
				})
			.when(
				'/rejectedspotbuys',
				{
					templateUrl: 'src/solidus/spot-buy/tmpl/rejected-list.html',
					controller: 'RejectedSpotBuyListCtrl',
					controllerAs: 'rejectedSpotBuyList'
				})
			.when(
				'/level1spotbuys',
				{
					templateUrl: 'src/solidus/spot-buy/tmpl/level1-list.html',
					controller: 'Level1SpotBuyListCtrl',
					controllerAs: 'level1SpotBuyList'
				})
			.when(
				'/level2spotbuys',
				{
					templateUrl: 'src/solidus/spot-buy/tmpl/level2-list.html',
					controller: 'Level2SpotBuyListCtrl',
					controllerAs: 'level2SpotBuyList'
				})
			.when(
				'/finalspotbuys',
				{
					templateUrl: 'src/solidus/spot-buy/tmpl/final-list.html',
					controller: 'FinalSpotBuyListCtrl',
					controllerAs: 'finalSpotBuyList'
				})
			.when(
				'/incompletespotbuys',
				{
					templateUrl: 'src/solidus/spot-buy/tmpl/incomplete-list.html',
					controller: 'IncompleteSpotBuyListCtrl',
					controllerAs: 'incompleteSpotBuyList'
				})
			.when(
				'/completedspotbuys',
				{
					templateUrl: 'src/solidus/spot-buy/tmpl/completed-list.html',
					controller: 'CompletedSpotBuyListCtrl',
					controllerAs: 'completedSpotBuyList'
				})
			.when(
				'/migrateproducts',
				{
					templateUrl: 'src/solidus/migrate-data/tmpl/product-form.html',
					controller: 'MigrateProductFormCtrl',
					controllerAs: 'migrateProductForm'
				})
			.when(
				'/migrateallproducts',
				{
					templateUrl: 'src/solidus/migrate-data/tmpl/product-all-form.html',
					controller: 'MigrateAllProductFormCtrl',
					controllerAs: 'migrateAllProductForm'
				})
			.when(
				'/migrateusers',
				{
					templateUrl: 'src/solidus/migrate-data/tmpl/user-form.html',
					controller: 'MigrateUserFormCtrl',
					controllerAs: 'migrateUserForm'
				})
			.when(
				'/migrateallusers',
				{
					templateUrl: 'src/solidus/migrate-data/tmpl/user-all-form.html',
					controller: 'MigrateAllUserFormCtrl',
					controllerAs: 'migrateAllUserForm'
				})
			.when(
				'/partcategories',
				{
					templateUrl: 'src/solidus/part-category/tmpl/list.html',
					controller: 'PartCategoryListCtrl',
					controllerAs: 'partCategoryList'
				})
			.when('/commodities', {
				templateUrl: 'src/solidus/commodity/tmpl/list.html',
				controller: 'CommodityListCtrl',
				controllerAs: 'commodityList'
			})
			.when('/parts', {
				templateUrl: 'src/solidus/part/tmpl/list.html',
				controller: 'PartListCtrl',
				controllerAs: 'partList'
			})
			.when('/manufactures', {
				templateUrl: 'src/solidus/manufacture/tmpl/list.html',
				controller: 'ManufactureListCtrl',
				controllerAs: 'manufactureList'
			})
			.when(
				'/manufacturingparts',
				{
					templateUrl: 'src/solidus/manufacturing-part/tmpl/list.html',
					controller: 'ManufacturingPartListCtrl',
					controllerAs: 'manufacturingPartList'
				})
			.when('/distributors', {
				templateUrl: 'src/solidus/distributor/tmpl/list.html',
				controller: 'DistributorListCtrl',
				controllerAs: 'distributorList'
			})
			.when(
				'/spotbuyteams',
				{
					templateUrl: 'src/solidus/spot-buy-team/tmpl/list.html',
					controller: 'SpotBuyTeamListCtrl',
					controllerAs: 'spotBuyTeamList'
				})
			.when(
				'/spotbuyrequest/:spotBuyRequestId?',
				{
					templateUrl: 'src/solidus/spot-buy-request/tmpl/form.html',
					controller: 'SpotBuyRequestFormCtrl',
					controllerAs: 'spotBuyRequestForm'
				})
			.when(
				'/spotbuyrequests',
				{
					templateUrl: 'src/solidus/spot-buy-request/tmpl/list.html',
					controller: 'SpotBuyRequestListCtrl',
					controllerAs: 'spotBuyRequestList'
				})
			.when(
				'/levelspotbuyrequests/:level?',
				{
					templateUrl: 'src/solidus/spot-buy-request/tmpl/level-list.html',
					controller: 'LevelSpotBuyRequestListCtrl',
					controllerAs: 'levelSpotBuyRequestList'
				})
			.when(
				'/approvedspotbuyrequests',
				{
					templateUrl: 'src/solidus/spot-buy-request/tmpl/approved-list.html',
					controller: 'ApprovedSpotBuyRequestListCtrl',
					controllerAs: 'approvedSpotBuyRequestList'
				})
			.when(
				'/opendashboard',
				{
					templateUrl: 'src/solidus/open-dashboard/tmpl/dashboard.html',
					controller: 'OpenDashboardCtrl',
					controllerAs: 'openDashboard'
				})
			.when(
				'/spotbuyreports',
				{
					templateUrl: 'src/solidus/spot-buy-report/tmpl/list.html',
					controller: 'SpotBuyReportListCtrl',
					controllerAs: 'spotBuyReportList'
				})
			.when(
				'/iqcsubcategories',
				{
					templateUrl: 'src/solidus/spot-buy-sub-category/tmpl/list.html',
					controller: 'SpotBuySubCategoryListCtrl',
					controllerAs: 'spotBuySubCategoryList'
				})
			.when(
				'/pdisubcategories',
				{
					templateUrl: 'src/solidus/spot-buy-sub-category/tmpl/list.html',
					controller: 'SpotBuySubCategoryListCtrl',
					controllerAs: 'spotBuySubCategoryList'
				})
			.when(
				'/iqcquestions',
				{
					templateUrl: 'src/solidus/spot-buy-question/tmpl/list.html',
					controller: 'SpotBuyQuestionListCtrl',
					controllerAs: 'spotBuyQuestionList'
				})
			.when(
				'/pdiquestions',
				{
					templateUrl: 'src/solidus/spot-buy-question/tmpl/list.html',
					controller: 'SpotBuyQuestionListCtrl',
					controllerAs: 'spotBuyQuestionList'
				})
			.when(
				'/iqcchecklists',
				{
					templateUrl: 'src/solidus/spot-buy-checklist/tmpl/list.html',
					controller: 'SpotBuyChecklistListCtrl',
					controllerAs: 'spotBuyChecklist'
				})
			.when(
				'/pdichecklists',
				{
					templateUrl: 'src/solidus/spot-buy-checklist/tmpl/list.html',
					controller: 'SpotBuyChecklistListCtrl',
					controllerAs: 'spotBuyChecklist'
				})
			.when('/iqccodegroup', {
				templateUrl: 'src/solidus/code-group/tmpl/list.html',
				controller: 'CodeGroupListCtrl',
				controllerAs: 'codeGroupList'
			})
			.when('/iqccode', {
				templateUrl: 'src/solidus/code/tmpl/list.html',
				controller: 'CodeListCtrl',
				controllerAs: 'codeList'
			})
			.when('/iqcparts', {
				templateUrl: 'src/solidus/part/tmpl/list.html',
				controller: 'PartListCtrl',
				controllerAs: 'partList'
			})
			.when(
				'/iqcdefects',
				{
					templateUrl: 'src/solidus/spot-buy-defect/tmpl/list.html',
					controller: 'SpotBuyDefectListCtrl',
					controllerAs: 'spotBuyDefectList'
				})
			.when(
				'/pdidefects',
				{
					templateUrl: 'src/solidus/spot-buy-defect/tmpl/list.html',
					controller: 'SpotBuyDefectListCtrl',
					controllerAs: 'spotBuyDefectList'
				})
			.when(
				'/assigniqcs',
				{
					templateUrl: 'src/solidus/assign-spot-buy/tmpl/list.html',
					controller: 'AssignSpotBuyListCtrl',
					controllerAs: 'assignSpotBuyList'
				})
			.when(
				'/assignpdis',
				{
					templateUrl: 'src/solidus/assign-spot-buy/tmpl/list.html',
					controller: 'AssignSpotBuyListCtrl',
					controllerAs: 'assignSpotBuyList'
				})
			.when('/preiqcs/:spotBuyId?', {
				templateUrl: 'src/solidus/iqc/tmpl/pre-form.html',
				controller: 'PreIQCFormCtrl',
				controllerAs: 'preIQCForm'
			})
			.when(
				'/iqcs/:checklistId?/:spotBuyId?/:sampleInspectionId?/:categoryInspectionId?',
				{
					templateUrl: 'src/solidus/iqc/tmpl/form.html',
					controller: 'IQCFormCtrl',
					controllerAs: 'iqcForm'
				})
			.when('/iqcdetails/:spotBuyId?', {
				templateUrl: 'src/solidus/iqc/tmpl/detail.html',
				controller: 'IQCDetailCtrl',
				controllerAs: 'iqcDetail'
			})
			.when(
				'/incompleteiqcs',
				{
					templateUrl: 'src/solidus/iqc/tmpl/incomplete-list.html',
					controller: 'IncompleteIQCListCtrl',
					controllerAs: 'incompleteIQCList'
				})
			.when(
				'/incompleteskippediqcs',
				{
					templateUrl: 'src/solidus/iqc/tmpl/incomplete-skipped-list.html',
					controller: 'IncompleteSkippedIQCListCtrl',
					controllerAs: 'incompleteSkippedIQCList'
				})
			.when('/level1iqcs', {
				templateUrl: 'src/solidus/iqc/tmpl/level1-list.html',
				controller: 'Level1IQCListCtrl',
				controllerAs: 'level1IQCList'
			})
			.when(
				'/completediqcs',
				{
					templateUrl: 'src/solidus/iqc/tmpl/completed-list.html',
					controller: 'CompletedIQCListCtrl',
					controllerAs: 'completedIQCList'
				})
			.when(
				'/mydefectiqcs',
				{
					templateUrl: 'src/solidus/iqc/tmpl/my-defect-list.html',
					controller: 'MyDefectPDIListCtrl',
					controllerAs: 'myDefectPDIList'
				})
			.when(
				'/myresolvedefectiqcs',
				{
					templateUrl: 'src/solidus/iqc/tmpl/my-resolved-defect-list.html',
					controller: 'MyResolvedDefectPDIListCtrl',
					controllerAs: 'myResolvedDefectPDIList'
				})
			.when(
				'/rejectediqcs',
				{
					templateUrl: 'src/solidus/iqc/tmpl/rejected-list.html',
					controller: 'RejectedIQCListCtrl',
					controllerAs: 'rejectedIQCList'
				})
			.when('/finaliqcs', {
				templateUrl: 'src/solidus/iqc/tmpl/final-list.html',
				controller: 'FinalIQCListCtrl',
				controllerAs: 'finalIQCList'
			})
			.when(
				'/productratings',
				{
					templateUrl: 'src/solidus/product-rating/tmpl/list.html',
					controller: 'ProductRatingListCtrl',
					controllerAs: 'productRatingList'
				})
			.when(
				'/productlines',
				{
					templateUrl: 'src/solidus/product-line/tmpl/list.html',
					controller: 'ProductLineListCtrl',
					controllerAs: 'productLineList'
				})
			.when('/items', {
				templateUrl: 'src/solidus/item/tmpl/list.html',
				controller: 'ItemListCtrl',
				controllerAs: 'itemList'
			})
			.when('/prepdis/:spotBuyId?', {
				templateUrl: 'src/solidus/iqc/tmpl/pre-form.html',
				controller: 'PreIQCFormCtrl',
				controllerAs: 'preIQCForm'
			})
			.when(
				'/incompletepdis',
				{
					templateUrl: 'src/solidus/iqc/tmpl/incomplete-list.html',
					controller: 'IncompleteIQCListCtrl',
					controllerAs: 'incompleteIQCList'
				})
			.when('/level1pdis', {
				templateUrl: 'src/solidus/iqc/tmpl/level1-list.html',
				controller: 'Level1IQCListCtrl',
				controllerAs: 'level1IQCList'
			})
			.when(
				'/completedpdis',
				{
					templateUrl: 'src/solidus/iqc/tmpl/completed-list.html',
					controller: 'CompletedIQCListCtrl',
					controllerAs: 'completedIQCList'
				})
			.when(
				'/rejectedpdis',
				{
					templateUrl: 'src/solidus/iqc/tmpl/rejected-list.html',
					controller: 'RejectedIQCListCtrl',
					controllerAs: 'rejectedIQCList'
				})
			.when('/finalpdis', {
				templateUrl: 'src/solidus/iqc/tmpl/final-list.html',
				controller: 'FinalIQCListCtrl',
				controllerAs: 'finalIQCList'
			})
			.when('/pendingpdis', {
				templateUrl: 'src/solidus/iqc/tmpl/pending-list.html',
				controller: 'PendingPDIListCtrl',
				controllerAs: 'pendingPDIList'
			})
			.when(
				'/allsapcodes',
				{
					templateUrl: 'src/solidus/iqc/tmpl/all-sap-code-list.html',
					controller: 'AllSAPCodeListCtrl',
					controllerAs: 'allSapCodeList'
				})
			.when(
				'/pendingsapcodes',
				{
					templateUrl: 'src/solidus/iqc/tmpl/all-sap-code-list.html',
					controller: 'AllSAPCodeListCtrl',
					controllerAs: 'allSapCodeList'
				})
			.when(
				'/mydefectpdis',
				{
					templateUrl: 'src/solidus/iqc/tmpl/my-defect-list.html',
					controller: 'MyDefectPDIListCtrl',
					controllerAs: 'myDefectPDIList'
				})
			.when(
				'/myresolvedefectpdis',
				{
					templateUrl: 'src/solidus/iqc/tmpl/my-resolved-defect-list.html',
					controller: 'MyResolvedDefectPDIListCtrl',
					controllerAs: 'myResolvedDefectPDIList'
				})
			.when(
				'/formfields',
				{
					templateUrl: 'src/solidus/logistic-form-field/tmpl/list.html',
					controller: 'FormFieldListCtrl',
					controllerAs: 'formFieldList'
				})
			.when(
				'/forms',
				{
					templateUrl: 'src/solidus/logistic-form/tmpl/list.html',
					controller: 'LogisticFormListCtrl',
					controllerAs: 'logisticFormList'
				})
			.when(
				'/configforms',
				{
					templateUrl: 'src/solidus/logistic-form/tmpl/form.html',
					controller: 'LogisticFormFormCtrl',
					controllerAs: 'logisticFormForm'
				})
			.when(
				'/faultintimation',
				{
					templateUrl: 'src/solidus/fault-intimation/tmpl/form.html',
					controller: 'FaultIntimationRaiseFormCtrl',
					controllerAs: 'faultIntimationRaiseForm'
				})
			.when(
				'/faultintimations',
				{
					templateUrl: 'src/solidus/fault-intimation/tmpl/list.html',
					controller: 'FaultIntimationListCtrl',
					controllerAs: 'faultIntimationList'
				})
			.when(
				'/allfaultintimations',
				{
					templateUrl: 'src/solidus/fault-intimation/tmpl/list.html',
					controller: 'FaultIntimationListCtrl',
					controllerAs: 'faultIntimationList'
				})
			.when(
				'/myfaultintimations',
				{
					templateUrl: 'src/solidus/fault-intimation/tmpl/my-list.html',
					controller: 'FaultIntimationMyListCtrl',
					controllerAs: 'faultIntimationMyList'
				})
			.when(
				'/assignedfaultintimations',
				{
					templateUrl: 'src/solidus/fault-intimation/tmpl/list.html',
					controller: 'FaultIntimationListCtrl',
					controllerAs: 'faultIntimationList'
				})
			.when('/countries', {
				templateUrl: 'src/solidus/country/tmpl/list.html',
				controller: 'CountryListCtrl',
				controllerAs: 'countryList'
			})
			.when('/states', {
				templateUrl: 'src/solidus/state/tmpl/list.html',
				controller: 'StateListCtrl',
				controllerAs: 'stateList'
			})
			.when(
				'/samplingplans',
				{
					templateUrl: 'src/solidus/sampling-plan/tmpl/list.html',
					controller: 'SamplingPlanListCtrl',
					controllerAs: 'samplingPlanList'
				})
			.when(
				'/samplingplansiqc',
				{
					templateUrl: 'src/solidus/sampling-plan-iqc/tmpl/list.html',
					controller: 'SamplingPlanIQCListCtrl',
					controllerAs: 'samplingPlanIQCList'
				})
			.when(
				'/materialgroups',
				{
					templateUrl: 'src/solidus/material-group/tmpl/list.html',
					controller: 'MaterialGroupListCtrl',
					controllerAs: 'materialGroupList'
				})
			.when('/materials', {
				templateUrl: 'src/solidus/material/tmpl/list.html',
				controller: 'MaterialListCtrl',
				controllerAs: 'materialList'
			})
			.when(
				'/faultintimationteams',
				{
					templateUrl: 'src/solidus/fault-intimation-team/tmpl/list.html',
					controller: 'FaultIntimationTeamListCtrl',
					controllerAs: 'faultIntimationTeamList'
				})
			.when('/saps', {
				templateUrl: 'src/solidus/sap/tmpl/list.html',
				controller: 'SAPListCtrl',
				controllerAs: 'sapList'
			})
			.when('/sscrules', {
				templateUrl: 'src/solidus/ssc-rule/tmpl/list.html',
				controller: 'SSCRuleListCtrl',
				controllerAs: 'sscRuleList'
			})
			.when('/mobileapps', {
				templateUrl: 'src/solidus/mobile-app/tmpl/list.html',
				controller: 'MobileAppListCtrl',
				controllerAs: 'mobileAppList'
			})
			.when(
				'/importquantities',
				{
					templateUrl: 'src/solidus/import-quantity/tmpl/list.html',
					controller: 'ImportQuantityListCtrl',
					controllerAs: 'importQuantityList'
				}).when('/', {
					templateUrl: 'src/solidus/login/tmpl/login.html',
					controller: 'LoginCtrl',
					controllerAs: 'login'
				}).otherwise({
					templateUrl: 'errors/404.html'
				});

		$httpProvider.interceptors.push('loadingInterceptor');
		$httpProvider.interceptors.push('ErrorInterceptor');

	});

myModule.factory('loadingInterceptor', function($q) {
	var numLoadings = 0;
	return {
		request: function(config) {
			$.LoadingOverlay("show", {
				image: "",
				fontawesome: "fa fa-spinner fa-spin spinner-color"
			});
			return config || $q.when(config)
		},
		response: function(response) {
			$.LoadingOverlay("hide");
			return response || $q.when(response);
		},
		responseError: function(response) {
			$.LoadingOverlay("hide");
			return $q.reject(response);
		}
	};

});
myModule.factory('ErrorInterceptor', function($q, $rootScope, $location,
	$injector) {
	return {
		responseError: function(response) {
			$rootScope.errors = [];
			if (response.status == 400) {
				angular.forEach(response.data, function(value, index) {
					$rootScope.errors[index] = value.message
				});
			} else if (response.status == 401) {
				var ngDialog = $injector.get('ngDialog');
				ngDialog.closeAll();
				$location.path("/");
			} else if (response.status == 403) {
				if (response.data) {
					angular.forEach(response.data, function(value, index) {
						$rootScope.errors[index] = value.message;
					});
				} else
					$rootScope.errors
						.push('You are not authorized for this view.');
			} else if (response.status == 404) {
				angular.forEach(response.data, function(value, index) {
					$rootScope.errors[index] = value.message
				});
			} else if (response.status == 500) {
				$rootScope.errors
					.push('Internal server error, Please try again.');
				/*
				 * }else if(response.status==504){
				 * $rootScope.errors.push('Request timeout, Please try again.');
				 */
			}
			$rootScope.errorContainer = response.config.errorContainer;
			console.log("status-" + response.status);
			return $q.reject(response);
		}
	};

});

/*
 * myModule.run(function($rootScope, $templateCache) {
 * $rootScope.$on('$viewContentLoaded', function() { console.log('in clear
 * cache...!!!'); $templateCache.removeAll(); }); });
 */
myModule.run(function($rootScope, UtilsService, $location, $localStorage) {
	$rootScope.$on('$routeChangeStart', function(e, curr, prev) {
		var path = $location.path();
		var passwordreset = $location.path().split("/")[1];
		if (passwordreset === "passwordreset") {
			$location.path(path);
		} else if (path === "/opendashboard") {
			$localStorage.$reset();
			$rootScope.$broadcast('onCurrentUser', null);
		} else if (UtilsService.getCurrentUser() == null
			&& UtilsService.getCurrentTempUser() == null) {
			// $location.path('/');
		} else if ($location.path() === "/"
			&& UtilsService.getCurrentUser() != null) {
			UtilsService.logout();
		} else {
			UtilsService.authenticateUser();
		}
	});
	$rootScope.$on('$locationChangeStart', function() {
		if ($location.path() === "/opendashboard") {
			$localStorage.$reset();
			$rootScope.$broadcast('onCurrentUser', null);
			return;
		}
		UtilsService.authenticateUser();
	});
});
myModule.constant('ENVIRONMENT_TYPE', {
	itbu: 'SE_ITBU',
	hyd: 'SE_HYD',
	philippines: 'SE_PH',
	attibele: 'SE_ATB',
	vadodara: 'SE_VDD',
	mumbai: 'SE_MUM',
	dubai: 'SE_DB',
	vendor: 'VND',
	chennai: 'SE_CHN',
	vendorTitan: 'VND_TTN',
	vendorVertiv: 'VND_VTV',
	vendorLuminous: 'VND_LMNS',
	swatiIndustries: 'SW_IND',
	tefabo: 'TFC',
	vendorLegrand: 'VND_LEG'
})
myModule.constant('USER_ROLE', {
	superadmin: "ROLE_SUPER_ADMIN",
	organizationadmin: "ROLE_ORGANIZATION_ADMIN",
	admin: "ROLE_ADMIN",
	supervisor: "ROLE_SUPERVISOR",
	inspector: "ROLE_INSPECTOR",
	supportgroup: "ROLE_SUPPORT_GROUP_USER",
	spotbuyrequester: 'ROLE_SPOT_BUY_REQUESTER',
	spotbuyviewer: 'ROLE_SPOT_BUY_VIEWER',
	spotbuyplatform: 'ROLE_SPOT_BUY_PLATFORM',
	supplierSupervisor: 'ROLE_SUPPLIER_SUPERVISOR',
	supplierInspector: 'ROLE_SUPPLIER_INSPECTOR'
})
// myModule.constant('BASE_URL', 'https://qdisc.gladminds.co/platform/')
// myModule.constant('BASE_URL',
// 'https://qdisctest.gladminds.co/itbu-platform/')
myModule.constant('BASE_URL', 'http://localhost:8080/platform/')
