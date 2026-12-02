import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { DocumentsPage } from 'pages/documents.page';
import { DocumentHelper } from 'helpers/documentHelper';
import { readReceiptsData } from './data/readReceipts.data';

// Each test uploads its own document to its own employee's folder through the API. Read receipts only ever go to that
// employee, never the owner, whose document to-do list isn't empty and is never asserted on.
test.describe('Document read receipts', { tag: [Tags.Smoke, Tags.Regression] }, () => {
	let documentsPage: DocumentsPage;
	let documentHelper: DocumentHelper;

	test.describe('as an admin', () => {
		test.beforeEach(({ loginAsAdmin, company }) => {
			documentsPage = new DocumentsPage(loginAsAdmin.page);
			documentHelper = new DocumentHelper(company);
		});

		test('An admin asks an employee for a read receipt on a document', async ({ hoursEmployee }) => {
			const document = await documentHelper.uploadToEmployeeFolder(hoursEmployee);

			await test.step("Ask the employee for a read receipt from the document's settings", async () => {
				await documentsPage.gotoDocumentSettings(document.documentId);
				await documentsPage.requestReadReceiptFrom(hoursEmployee.id);
				await expect(documentsPage.documentOptionsUpdatedToast).toBeVisible();
			});

			await test.step('Open the read receipts and see the employee has not responded yet', async () => {
				await documentsPage.gotoDocumentReadReceipts(document.documentId);
				await expect(documentsPage.getReadReceiptStatus(hoursEmployee.id)).toContainText(
					readReceiptsData.noResponse
				);
			});
		});
	});

	test.describe('as an employee', () => {
		test.beforeEach(({ loginAsHoursEmployee, company }) => {
			documentsPage = new DocumentsPage(loginAsHoursEmployee.page);
			documentHelper = new DocumentHelper(company);
		});

		test('An employee downloads a document they were asked to read, which sends the read receipt', async ({
			hoursEmployee,
		}) => {
			const document = await documentHelper.uploadToEmployeeFolder(hoursEmployee);
			await documentHelper.requestReadReceipt(hoursEmployee, document);

			await test.step('See the document on the to-do list, needing a read receipt', async () => {
				await documentsPage.gotoToDoList();
				await expect(documentsPage.getItemRow(document.name)).toContainText(
					readReceiptsData.readReceiptRequired
				);
			});

			await test.step('Open it and download it', async () => {
				await documentsPage.openToDoDocument(document.name);
				await expect(documentsPage.readReceiptRequiredMessage).toBeVisible();
				await documentsPage.downloadDocument();
			});

			await test.step('Reload and see the download was recorded', async () => {
				// The page refreshes the document while the download is still running, so it can miss the receipt and
				// not show "You downloaded…" until the page is reloaded. The receipt is saved once the download ends.
				await documentsPage.reload();
				await expect(documentsPage.documentDownloadedMessage).toBeVisible();
			});
		});
	});
});
