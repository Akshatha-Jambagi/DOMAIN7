// Names for folders the admin creates or renames through the UI get a random suffix in the spec, because every test
// in the region shares the company's documents
export const companyFoldersData = {
	newFolderPrefix: 'e2e-new-folder',
	renamedFolderPrefix: 'e2e-renamed',

	// Uploaded to the test's own new folder, so the name doesn't need to be unique
	textFile: { name: 'e2e-upload.txt', mimeType: 'text/plain', buffer: Buffer.from('Regression test document') },
	// The upload dialog rejects video files before anything is sent (see the app's DocumentView uploading tests)
	unsupportedFile: { name: 'e2e-video.mpeg', mimeType: 'video/mpeg', buffer: Buffer.from('Not really a video') },
};
