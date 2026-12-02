import type { Download, Locator, Page } from '@playwright/test';
import { BasePage } from 'pages/components/basePage';
import { toast } from 'pages/components/toast';
import type { UploadFile } from 'types/documents.types';

/** The documents area (company documents and the folders under it) */
export class DocumentsPage extends BasePage {
	readonly currentFolderName: Locator;
	readonly documentsLoading: Locator;
	readonly newFolderButton: Locator;
	readonly folderNameInput: Locator;
	readonly createFolderButton: Locator;
	readonly folderNameExistsMessage: Locator;
	readonly uploadButton: Locator;
	readonly fileUploadInput: Locator;
	readonly confirmUploadButton: Locator;
	readonly uploadSuccessToast: Locator;
	readonly unsupportedFileTypeMessage: Locator;
	readonly renameInput: Locator;
	readonly confirmRenameButton: Locator;
	readonly confirmDeleteButton: Locator;
	readonly searchInput: Locator;
	readonly searchButton: Locator;

	// A document's own page: its Settings tab (read receipts) and its Details tab (download)
	readonly readReceiptSpecificUsersOption: Locator;
	readonly saveDocumentOptionsButton: Locator;
	readonly documentOptionsUpdatedToast: Locator;
	readonly downloadDocumentButton: Locator;
	readonly readReceiptRequiredMessage: Locator;
	readonly documentDownloadedMessage: Locator;

	constructor(page: Page) {
		super(page);

		this.currentFolderName = page.getByTestId('breadcrumb-current-folder');
		this.documentsLoading = page.getByTestId('documents-loading');
		this.newFolderButton = page.getByTestId('create-folder-trigger');
		this.folderNameInput = page.getByTestId('folder-name');
		this.createFolderButton = page.getByTestId('create-button');
		// The validation messages, the upload and search buttons and the row menu have no test ids
		this.folderNameExistsMessage = page.getByText('This name already exists');
		this.uploadButton = page.getByRole('button', { name: 'Upload', exact: true });
		this.fileUploadInput = page.getByTestId('dnd');
		this.confirmUploadButton = page.getByRole('button', { name: /^Upload \d+ files?$/ });
		this.uploadSuccessToast = toast(page, /uploaded successfully/);
		this.unsupportedFileTypeMessage = page.getByText('Unsupported file type, please upload another file.');
		this.renameInput = page.getByTestId('rename-value');
		this.confirmRenameButton = page.getByTestId('yes-confirmation');
		this.confirmDeleteButton = page.getByRole('button', { name: 'Yes, Delete' });
		// Scoped to the page content: the header's employee search also has a "Search ..." placeholder
		this.searchInput = page.getByRole('main').getByPlaceholder(/^Search /);
		this.searchButton = page.getByRole('main').getByRole('button', { name: 'Search', exact: true });

		// The visibility, read receipt and acceptance pickers all use "Hidden" and "Custom" as their buttons' ids, so the
		// read receipt one is scoped by its own id
		this.readReceiptSpecificUsersOption = page.getByTestId('read-receipt-options').getByTestId('Custom');
		// The Save button, the download button and the read receipt messages have no test ids
		this.saveDocumentOptionsButton = page.getByRole('button', { name: 'Save changes' });
		this.documentOptionsUpdatedToast = toast(page, 'Document options updated');
		this.downloadDocumentButton = page.getByRole('button', { name: 'Download document' });
		this.readReceiptRequiredMessage = page.getByText(
			'A read receipt is required for this document. Download it to send a receipt.'
		);
		this.documentDownloadedMessage = page.getByText(/^You downloaded the document on/);
	}

	/** A file or folder row, found by its name. Test names are unique, so a name matches one row. */
	getItemRow(name: string): Locator {
		return this.page.getByRole('row', { name: new RegExp(name) });
	}

	getFolderLink(folderName: string): Locator {
		return this.page.getByRole('link', { name: folderName, exact: true });
	}

	async startNewFolder(folderName: string): Promise<void> {
		await this.newFolderButton.click();
		await this.folderNameInput.fill(folderName);
	}

	async createFolder(folderName: string): Promise<void> {
		await this.startNewFolder(folderName);
		await this.createFolderButton.click();
	}

	/**
	 * Opens a folder and waits for it to finish loading. An upload dialog opened while the folder was still loading
	 * was lost when the load finished, so the next action must not start before then.
	 */
	async openFolder(folderName: string): Promise<void> {
		await this.getFolderLink(folderName).click();
		await this.currentFolderName.filter({ hasText: folderName }).waitFor();
		await this.documentsLoading.waitFor({ state: 'hidden' });
	}

	/** Opens the upload dialog and adds the file, without uploading it yet */
	async addFileToUpload(file: UploadFile): Promise<void> {
		await this.uploadButton.click();
		await this.fileUploadInput.setInputFiles(file);
	}

	async uploadFile(file: UploadFile): Promise<void> {
		await this.addFileToUpload(file);
		await this.confirmUploadButton.click();
	}

	// Each row's menu is labelled "Open Document menu", whether the row is a file or a folder. Its options are scoped to
	// the open menu's list, because the toolbar above the table has its own Delete and Download buttons.
	private async chooseFromItemMenu(name: string, option: string): Promise<void> {
		await this.getItemRow(name).getByLabel('Open Document menu').click();
		await this.page.getByTestId('list').getByRole('button', { name: option, exact: true }).click();
	}

	async renameItem(currentName: string, newName: string): Promise<void> {
		await this.chooseFromItemMenu(currentName, 'Rename');
		await this.renameInput.fill(newName);
		await this.confirmRenameButton.click();
	}

	/**
	 * Deletes a file or folder and waits for the server to answer. While the delete runs, the list shows its loading
	 * state, so the item looks gone before it is; reloading then cancelled the delete request.
	 */
	async deleteItem(name: string): Promise<void> {
		await this.chooseFromItemMenu(name, 'Delete');
		const deleteAnswered = this.page.waitForResponse((response) => response.request().method() === 'DELETE');
		await this.confirmDeleteButton.click();
		await deleteAnswered;
	}

	/** Downloads a file from its row menu and returns the browser download, so the spec can check its file name */
	async downloadFile(fileName: string): Promise<Download> {
		const downloadStarted = this.page.waitForEvent('download');
		await this.chooseFromItemMenu(fileName, 'Download');
		return downloadStarted;
	}

	async search(text: string): Promise<void> {
		await this.searchInput.fill(text);
		await this.searchButton.click();
	}

	// A document's own page

	async gotoDocumentSettings(documentId: string): Promise<void> {
		await this.page.goto(`/document/Document/${documentId}/settings`);
	}

	async gotoDocumentReadReceipts(documentId: string): Promise<void> {
		await this.page.goto(`/document/Document/${documentId}/read-receipts`);
	}

	/**
	 * Asks one employee for a read receipt from the document's Settings tab, by their employee id. The checkbox input
	 * is drawn by the label around it and isn't visible itself, so the label is clicked.
	 */
	async requestReadReceiptFrom(employeeId: number): Promise<void> {
		await this.readReceiptSpecificUsersOption.click();
		await this.page
			.getByTestId('checkboxLabel')
			.filter({ has: this.page.getByTestId(`readreceipt${employeeId}`) })
			.click();
		await this.saveDocumentOptionsButton.click();
	}

	/** The employee's receipt on the Read receipts tab: "No response", "Not required", or the date they downloaded it */
	getReadReceiptStatus(employeeId: number): Locator {
		return this.page.getByTestId(`read-receipt-row-${employeeId}`).getByTestId('receipt-status');
	}

	/**
	 * Downloads the open document from its Details tab, which sends the read receipt. The app fetches the file before
	 * handing it to the browser, so this returns once it has.
	 */
	async downloadDocument(): Promise<void> {
		const downloadStarted = this.page.waitForEvent('download');
		await this.downloadDocumentButton.click();
		await downloadStarted;
	}

	// The documents to-do list

	async gotoToDoList(): Promise<void> {
		await this.page.goto('/document/toDoList');
	}

	/** Opens a document from the to-do list by its name, which links to the document's page */
	async openToDoDocument(name: string): Promise<void> {
		await this.getItemRow(name).getByRole('link', { name, exact: true }).click();
	}
}
