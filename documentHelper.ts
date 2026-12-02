import { env } from 'config/env';
import { Company } from 'types/company.types';
import { CompanyFolder, EmployeeDocument } from 'types/documents.types';
import { Employee } from 'services/employeeApi';
import {
	createCompanyFolder,
	getEmployeeFolder,
	requestReadReceipt,
	uploadCompanyDocument,
} from 'services/documentApi';
import { randomSuffix, uniqueName } from 'utils/names';

export class DocumentHelper {
	constructor(private readonly company: Company) {}

	/** A new folder at the top of the company's documents, with a unique name because every test shares the company */
	async createCompanyFolder(): Promise<CompanyFolder> {
		const name = uniqueName('e2e-folder');
		const url = await createCompanyFolder(this.company.ownerToken, name);
		return { name, url };
	}

	/** Uploads a small text document with a unique name to the folder, and returns the document's file name */
	async uploadTextDocument(folder: CompanyFolder): Promise<string> {
		const name = `e2e-document-${randomSuffix()}.txt`;
		await uploadCompanyDocument(this.company.ownerToken, folder.url, {
			name,
			mimeType: 'text/plain',
			buffer: Buffer.from('Regression test document'),
		});
		return name;
	}

	/** Uploads a small text document with a unique name to the employee's own folder, visible to them */
	async uploadToEmployeeFolder(employee: Employee): Promise<EmployeeDocument> {
		const name = `e2e-document-${randomSuffix()}.txt`;
		const folder = await getEmployeeFolder(this.company.ownerToken, employee.id);
		await uploadCompanyDocument(
			this.company.ownerToken,
			folder._links['http://api.brighthr.com/rels/upload'].href,
			{
				name,
				mimeType: 'text/plain',
				buffer: Buffer.from('Regression test document'),
			}
		);
		const { documentId } = await this.findEmployeeDocument(employee, name);
		return { name, documentId };
	}

	/** Asks the employee for a read receipt on a document in their folder, as the owner */
	async requestReadReceipt(employee: Employee, document: EmployeeDocument): Promise<void> {
		const { _links } = await this.findEmployeeDocument(employee, document.name);
		if (!_links.readreceipt) {
			throw new Error(`Document "${document.name}" offers no read receipt link`);
		}
		await requestReadReceipt(this.company.ownerToken, _links.readreceipt.href, {
			userIds: [String(employee.id)],
			requestOrigin: `${env.BASE_URL}/document/Document/${document.documentId}`,
		});
	}

	private async findEmployeeDocument(employee: Employee, name: string) {
		const folder = await getEmployeeFolder(this.company.ownerToken, employee.id);
		const item = folder.items.find((candidate) => candidate.name === name);
		if (!item) {
			throw new Error(`Document "${name}" isn't in employee ${employee.id}'s folder`);
		}
		return item;
	}
}
