import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { DocumentsPage } from 'pages/documents.page';
import { DocumentHelper } from 'helpers/documentHelper';
import { uniqueName } from 'utils/names';
import { companyFoldersData } from './data/companyFolders.data';

// Each test creates its own folder (and document, if it needs one) through the API, then opens company documents. The
// page is opened after the setup so that it lists what the test created.
test.describe('Company documents: folders and files', { tag: Tags.Regression }, () => {
	let documentsPage: DocumentsPage;
	let documentHelper: DocumentHelper;

	test.beforeEach(({ page, company }) => {
		documentsPage = new DocumentsPage(page);
		documentHelper = new DocumentHelper(company);
	});

	test('An admin can create a folder in company documents', async ({ loginAsAdmin }) => {
		const folderName = uniqueName(companyFoldersData.newFolderPrefix);

		await loginAsAdmin.navigateToCompanyDocuments();
		await documentsPage.createFolder(folderName);
		// The list only changes once the server has saved, so wait for that before reloading
		await expect(documentsPage.getFolderLink(folderName)).toBeVisible();

		await documentsPage.reload();
		await expect(documentsPage.getFolderLink(folderName)).toBeVisible();
	});

	test('An admin can rename a company folder', async ({ loginAsAdmin }) => {
		const folder = await documentHelper.createCompanyFolder();
		const newName = uniqueName(companyFoldersData.renamedFolderPrefix);

		await loginAsAdmin.navigateToCompanyDocuments();
		await documentsPage.renameItem(folder.name, newName);
		await expect(documentsPage.getFolderLink(newName)).toBeVisible();

		await documentsPage.reload();
		await expect(documentsPage.getFolderLink(newName)).toBeVisible();
		await expect(documentsPage.getFolderLink(folder.name)).toBeHidden();
	});

	test('An admin can upload a document to a company folder', async ({ loginAsAdmin }) => {
		const folder = await documentHelper.createCompanyFolder();
		const { textFile } = companyFoldersData;

		await loginAsAdmin.navigateToCompanyDocuments();
		await documentsPage.openFolder(folder.name);
		await documentsPage.uploadFile(textFile);
		await expect(documentsPage.uploadSuccessToast).toBeVisible();

		await documentsPage.reload();
		await expect(documentsPage.getItemRow(textFile.name)).toBeVisible();
	});

	test('An admin can find a document by searching company documents, and download it', async ({ loginAsAdmin }) => {
		const folder = await documentHelper.createCompanyFolder();
		const fileName = await documentHelper.uploadTextDocument(folder);

		await loginAsAdmin.navigateToCompanyDocuments();
		await documentsPage.search(fileName);
		await expect(documentsPage.getItemRow(fileName)).toBeVisible();

		const download = await documentsPage.downloadFile(fileName);
		expect(download.suggestedFilename()).toBe(fileName);
	});

	test('An admin can delete a document from a company folder', async ({ loginAsAdmin }) => {
		const folder = await documentHelper.createCompanyFolder();
		const fileName = await documentHelper.uploadTextDocument(folder);

		await loginAsAdmin.navigateToCompanyDocuments();
		await documentsPage.openFolder(folder.name);
		await documentsPage.deleteItem(fileName);
		await expect(documentsPage.getItemRow(fileName)).toBeHidden();

		await documentsPage.reload();
		await expect(documentsPage.currentFolderName).toHaveText(folder.name);
		await expect(documentsPage.getItemRow(fileName)).toBeHidden();
	});

	test('An admin can delete an empty company folder', async ({ loginAsAdmin }) => {
		const folder = await documentHelper.createCompanyFolder();

		await loginAsAdmin.navigateToCompanyDocuments();
		await documentsPage.deleteItem(folder.name);
		await expect(documentsPage.getFolderLink(folder.name)).toBeHidden();

		await documentsPage.reload();
		await expect(documentsPage.currentFolderName).toBeVisible();
		await expect(documentsPage.getFolderLink(folder.name)).toBeHidden();
	});

	// Nothing is saved: both checks happen before anything is sent
	test('A folder name must be unique, and unsupported file types cannot be uploaded', async ({ loginAsAdmin }) => {
		const folder = await documentHelper.createCompanyFolder();

		await loginAsAdmin.navigateToCompanyDocuments();

		await test.step('Start a new folder with the same name as an existing one and see it refused', async () => {
			await documentsPage.startNewFolder(folder.name);
			await expect(documentsPage.folderNameExistsMessage).toBeVisible();
			await expect(documentsPage.createFolderButton).toBeDisabled();
		});

		await test.step('Add a video file to upload and see it refused', async () => {
			await documentsPage.reload();
			await documentsPage.openFolder(folder.name);
			await documentsPage.addFileToUpload(companyFoldersData.unsupportedFile);
			await expect(documentsPage.unsupportedFileTypeMessage).toBeVisible();
			await expect(documentsPage.confirmUploadButton).toBeDisabled();
		});
	});
});
