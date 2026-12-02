/** A file to upload, built in memory so each test can give it a unique name */
export type UploadFile = { name: string; mimeType: string; buffer: Buffer };

/** POST document/Company/Folder/{parentId?} (201): a link to the new folder, which is also the folder's upload URL */
export type FolderCreatedResponse = { _links: { item: { href: string } } };

/** A folder a test created in the company's documents */
export type CompanyFolder = { name: string; url: string };

/** GET document/employee/{employeeId}: the employee's own documents folder, with its upload link and its items */
export type EmployeeFolderResponse = {
	_links: { 'http://api.brighthr.com/rels/upload': { href: string } };
	items: { documentId: string; name: string; _links: { readreceipt?: { href: string } } }[];
};

/** PUT a document's readreceipt link: the users asked for a read receipt (employee ids), and the app page it was asked from */
export type ReadReceiptRequest = { userIds: string[]; requestOrigin: string };

/** A document a test uploaded to an employee's folder */
export type EmployeeDocument = { name: string; documentId: string };
