angular
		.module('Solidus.Admin')
		.controller(
				'BulkUploadCtrl',
				function($rootScope, $scope, CallRestApi, ngDialog,
						UtilsService, ENVIRONMENT_TYPE) {

					var bulkUploadForm = this;
					bulkUploadForm.fileName = "";

					var isTitan = UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorTitan
							|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendorLuminous;

					bulkUploadForm.fileDownloadPath = isTitan ? "assets/format-file/bulk-upload-ttn.xlsx"
							: "assets/format-file/bulk-upload.xlsx";
					bulkUploadForm.url = 'bulkuploads';
					bulkUploadForm.mode = 'inspection';

					bulkUploadForm.updateMode = function(mode) {
						bulkUploadForm.mode = mode;
						if (bulkUploadForm.mode === 'inspection') {
							bulkUploadForm.fileDownloadPath = isTitan ? "assets/format-file/bulk-upload-ttn.xlsx"
									: "assets/format-file/bulk-upload.xlsx";
							bulkUploadForm.url = 'bulkuploads';
						} else if (bulkUploadForm.mode === 'audit') {
							bulkUploadForm.fileDownloadPath = "assets/format-file/audit-bulk-upload.xlsx";
							bulkUploadForm.url = 'bulkuploads/audit';
						} else if (bulkUploadForm.mode === 'employee') {
							bulkUploadForm.fileDownloadPath = "assets/format-file/employee-bulk-upload.xlsx";
							bulkUploadForm.url = 'bulkuploads/employee';
						} else if (bulkUploadForm.mode === 'spotbuy') {
							bulkUploadForm.fileDownloadPath = "assets/format-file/spot-buy-bulk-upload.xlsx";
							bulkUploadForm.url = 'bulkuploads/spotbuy';
						} else if (bulkUploadForm.mode === 'iqc') {
							bulkUploadForm.fileDownloadPath = "assets/format-file/iqc-bulk-upload.xlsx";
							bulkUploadForm.url = 'bulkuploads/iqc';
						} else if (bulkUploadForm.mode === 'iqcChecklist') {
							bulkUploadForm.fileDownloadPath = "assets/format-file/iqc-checklist-bulk-upload.xlsx";
							bulkUploadForm.url = 'bulkuploads/iqcchecklist';
						} else if (bulkUploadForm.mode === 'item') {
							if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.swatiIndustries
									|| UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.tefabo) {
								bulkUploadForm.fileDownloadPath = "assets/format-file/item-swati-bulk-upload.xlsx";
								bulkUploadForm.url = 'bulkuploads/item';
							} else {
								bulkUploadForm.fileDownloadPath = "assets/format-file/item-bulk-upload.xlsx";
								bulkUploadForm.url = 'bulkuploads/item';
							}
						} else if (bulkUploadForm.mode === 'supplier') {
							bulkUploadForm.fileDownloadPath = "assets/format-file/supplier-bulk-upload.xlsx";
							bulkUploadForm.url = 'bulkuploads/supplier';
						} else if (bulkUploadForm.mode === 'sap') {
							bulkUploadForm.fileDownloadPath = "assets/format-file/sap-bulk-upload.xlsx";
							bulkUploadForm.url = 'bulkuploads/sap';
						} else if (bulkUploadForm.mode === 'sapiqc') {
							bulkUploadForm.fileDownloadPath = "assets/format-file/sap-iqc-bulk-upload.xlsx";
							bulkUploadForm.url = 'bulkuploads/sapiqc';
						} else if (bulkUploadForm.mode === 'defect') {
							bulkUploadForm.fileDownloadPath = "assets/format-file/defect-bulk-upload.xlsx";
							bulkUploadForm.url = 'bulkuploads/defect';
						} else if (bulkUploadForm.mode === 'udcode') {
							bulkUploadForm.fileDownloadPath = "assets/format-file/udcode-bulk-upload.xlsx";
							bulkUploadForm.url = 'bulkuploads/udcode';
						} else if (bulkUploadForm.mode === 'materialpdi') {
							if (UtilsService.getEnvironmentType() === ENVIRONMENT_TYPE.vendor) {
								bulkUploadForm.fileDownloadPath = "assets/format-file/part-pdi-bulk-upload.xlsx";
								bulkUploadForm.url = 'bulkuploads/part/pdi';
							} else {
								bulkUploadForm.fileDownloadPath = "assets/format-file/material-pdi-bulk-upload.xlsx";
								bulkUploadForm.url = 'bulkuploads/material/pdi';
							}

						} else if (bulkUploadForm.mode === 'materialiqc') {
							bulkUploadForm.fileDownloadPath = "assets/format-file/material-iqc-bulk-upload.xlsx";
							bulkUploadForm.url = 'bulkuploads/material/iqc';
						} else if (bulkUploadForm.mode === 'importquantity') {
							bulkUploadForm.fileDownloadPath = "assets/format-file/import-quantity-bulk-upload.xlsx";
							bulkUploadForm.url = 'bulkuploads/importquantity';
						} else if (bulkUploadForm.mode === 'legrandiqc') {
							bulkUploadForm.fileDownloadPath = "assets/format-file/legrand-iqc-bulk-upload.xlsx";
							bulkUploadForm.url = 'bulkuploads/legrand/iqc';
						}
					}

					bulkUploadForm.submit = function() {
						var file = $scope.bulkUploadFile;
						var fd = new FormData();
						fd.append('file', file);
						CallRestApi
								.postRestFile(
										bulkUploadForm.url,
										fd,
										function(response) {
											ngDialog.close();
											bootbox
													.alert('Bulk data uploaded successfully!');
										}, 'bulkUploadForm');
					}
				});
