import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { EmployeeProfilePage } from 'pages/employeeProfile.page';
import { documentsData } from './data/documents.data';

// Tagged per test: smoke uploads a document, and regression creates a folder. Each test's employee is new, so their
// documents start empty.
test.describe('Employee profile: documents', () => {
	let employeeProfilePage: EmployeeProfilePage;

	test.beforeEach(async ({ page, loginAsAdmin, hoursEmployee }) => {
		await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
		employeeProfilePage = new EmployeeProfilePage(page);
		await employeeProfilePage.openDocuments();
	});

	test(
		'An admin uploads a document to an employee’s profile, and can select it to download',
		{ tag: Tags.Smoke },
		async () => {
			await test.step('See the employee has no documents yet', async () => {
				await expect(employeeProfilePage.documents.documentsEmptyFolderMessage).toBeVisible();
			});

			await test.step('Upload a document, reload and see it listed', async () => {
				await employeeProfilePage.documents.uploadDocument(documentsData.uploadFilePath);
				await employeeProfilePage.reload();
				await employeeProfilePage.openDocuments();
				await expect(
					employeeProfilePage.documents.getDocumentRow(documentsData.uploadedFileName)
				).toBeVisible();
			});

			await test.step('Select the document and see Download enabled', async () => {
				await employeeProfilePage.documents.selectDocument(documentsData.uploadedFileName);
				await expect(
					employeeProfilePage.documents.getDocumentRowCheckbox(documentsData.uploadedFileName)
				).toBeChecked();
				await expect(employeeProfilePage.documents.downloadButton).toBeEnabled();
			});
		}
	);

	test('An admin creates a folder in an employee’s documents', { tag: Tags.Regression }, async () => {
		await test.step('Create a folder, reload and see it listed', async () => {
			await employeeProfilePage.documents.createNewFolder(documentsData.newFolderName);
			// Seen before the reload, which could otherwise cancel the save
			await expect(employeeProfilePage.documents.getFolderLink(documentsData.newFolderName)).toBeVisible();
			await employeeProfilePage.reload();
			await employeeProfilePage.openDocuments();
			await expect(employeeProfilePage.documents.getFolderLink(documentsData.newFolderName)).toBeVisible();
		});

		await test.step('Open the folder and see it is empty', async () => {
			await employeeProfilePage.documents.openFolder(documentsData.newFolderName);
			await expect(employeeProfilePage.documents.documentsEmptyFolderMessage).toBeVisible();
		});
	});
});
