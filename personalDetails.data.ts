export const contactInformationData = {
	personalEmail: 'updated.personal.email@example.com',
	homePhone: '07700900011',
	mobilePhone: '07700900012',
	workPhone: '07700900013',
	workExtension: '1234',
};

export const personalInformationData = {
	title: 'Mr',
	middleName: 'Marie',
	dateOfBirth: { day: '15', month: 'May', year: '1990' },
	gender: 'Female',
	ethnicity: 'White',
	addressLine1: '456 Updated Avenue',
	expectedDateOfBirth: '15-05-1990',
};

export const validationData = {
	// 1 January next year: always in the future
	futureDateOfBirth: { day: '01', month: 'Jan', year: String(new Date().getFullYear() + 1) },
};

export const medicalInformationData = {
	covidStatus: 'Yes',
	medicalNotes: 'COVID-19 vaccinated with Pfizer',
};
