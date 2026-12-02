import { Page } from '@playwright/test';
import type { Locator } from '@playwright/test';
import { toast } from 'pages/components/toast';

/** The employee profile's Documents tab. Reached through EmployeeProfilePage, which opens the tab. */
export class DocumentsTab {
	readonly page: Page;

	readonly uploadButton: Locator;
	readonly fileUploadInput: Locator;
	readonly confirmUploadButton: Locator;
	readonly uploadSuccessToast: Locator;
	readonly newFolderButton: Locator;
	readonly folderNameInput: Locator;
	readonly createFolderButton: Locator;
	readonly downloadButton: Locator;
	readonly documentsEmptyFolderMessage: Locator;

	constructor(page: Page) {
		this.page = page;

		this.uploadButton = page.getByRole('button', { name: 'Upload', exact: true });
		this.fileUploadInput = page.getByTestId('dnd');
		this.confirmUploadButton = page.getByRole('button', { name: /^Upload \d+ files?$/ });
		this.uploadSuccessToast = toast(page, /uploaded successfully/);
		this.newFolderButton = page.getByRole('button', { name: 'New folder' });
		this.folderNameInput = page.getByTestId('folder-name');
		this.createFolderButton = page.getByTestId('create-button');
		this.downloadButton = page.getByRole('button', { name: 'Download', exact: true });
		this.documentsEmptyFolderMessage = page.getByText('This folder is empty');
	}

	async uploadDocument(filePath: string): Promise<void> {
		await this.uploadButton.click();
		await this.fileUploadInput.setInputFiles(filePath);
		await this.confirmUploadButton.click();
		await this.uploadSuccessToast.waitFor();
	}

	async createNewFolder(folderName: string): Promise<void> {
		await this.newFolderButton.click();
		await this.folderNameInput.fill(folderName);
		await this.createFolderButton.click();
	}

	getFolderLink(folderName: string): Locator {
		return this.page.getByRole('button', { name: folderName });
	}

	async openFolder(folderName: string): Promise<void> {
		await this.getFolderLink(folderName).click();
	}

	/** A document's row in the current folder, found by its file name */
	getDocumentRow(fileName: string): Locator {
		return this.page.getByRole('row', { name: new RegExp(fileName) });
	}

	getDocumentRowCheckbox(fileName: string): Locator {
		// The native input has no size; the visible, clickable control is the wrapping label, which check() resolves back to the input.
		return this.getDocumentRow(fileName)
			.locator('label')
			.filter({ has: this.page.getByRole('checkbox') });
	}

	/** Ticks a document's row, which enables the actions for selected documents, such as Download */
	async selectDocument(fileName: string): Promise<void> {
		await this.getDocumentRowCheckbox(fileName).click();
	}
}
