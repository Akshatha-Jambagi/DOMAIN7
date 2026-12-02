import { Page } from '@playwright/test';
import type { Locator } from '@playwright/test';

/** The Edit contact information form */
export type ContactInformation = {
	personalEmail: string;
	homePhone: string;
	mobilePhone: string;
	workPhone: string;
	workExtension: string;
};

/** A date of birth as its three inputs take it: day "15", month as its option ("May"), year "1990" */
export type DateOfBirth = { day: string; month: string; year: string };

/** The Edit personal information form. Selects take an option's value or label. */
export type PersonalInformation = {
	title: string;
	middleName: string;
	dateOfBirth: DateOfBirth;
	gender: string;
	ethnicity: string;
	addressLine1: string;
};

/**
 * The employee profile's Personal tab: contact, personal and medical information. Reached through EmployeeProfilePage,
 * which opens the tab.
 */
export class PersonalTab {
	readonly page: Page;

	// Contact information
	readonly contactPanel: Locator;
	readonly editContactInformationButton: Locator;
	readonly accountEmailText: Locator;
	readonly personalEmailInput: Locator;
	readonly homePhoneInput: Locator;
	readonly mobilePhoneInput: Locator;
	readonly workPhoneInput: Locator;
	readonly workExtensionInput: Locator;
	readonly saveContactInformationButton: Locator;

	// Personal information
	readonly personalInfoPanel: Locator;
	readonly editPersonalInformationButton: Locator;
	readonly titleSelect: Locator;
	readonly firstNameInput: Locator;
	readonly lastNameInput: Locator;
	readonly middleNameInput: Locator;
	readonly dateOfBirthDayInput: Locator;
	readonly dateOfBirthMonthSelect: Locator;
	readonly dateOfBirthYearInput: Locator;
	readonly genderSelect: Locator;
	readonly ethnicitySelect: Locator;
	readonly addressLine1Input: Locator;
	readonly savePersonalInformationButton: Locator;
	readonly dobValidationError: Locator;

	// Medical information (P1)
	readonly medicalInfoPanel: Locator;
	readonly covidStatusSelect: Locator;
	readonly selectedCovidStatus: Locator;
	readonly medicalNotesTextarea: Locator;
	readonly notesVisibleToEmployeeAlert: Locator;
	readonly saveMedicalInformationButton: Locator;

	constructor(page: Page) {
		this.page = page;

		// Contact information
		this.contactPanel = page.getByTestId('contact-panel');
		this.editContactInformationButton = this.contactPanel.getByRole('button', { name: /^Edit/ });
		this.accountEmailText = this.contactPanel.getByText('Account email').locator('..').locator('p').last();
		this.personalEmailInput = this.contactPanel.getByRole('textbox', { name: 'Personal email' });
		this.homePhoneInput = this.contactPanel.getByRole('textbox', { name: 'Home phone' });
		this.mobilePhoneInput = this.contactPanel.getByRole('textbox', { name: 'Mobile phone' });
		this.workPhoneInput = this.contactPanel.getByPlaceholder('Work phone');
		this.workExtensionInput = this.contactPanel.getByRole('textbox', { name: 'Work extension' });
		this.saveContactInformationButton = this.contactPanel.getByRole('button', { name: 'Save' });

		// Personal information
		this.personalInfoPanel = page.getByTestId('personal-panel');
		this.editPersonalInformationButton = this.personalInfoPanel.getByRole('button', { name: /^Edit/ });
		this.titleSelect = this.personalInfoPanel.locator('select[name="title"]');
		this.firstNameInput = this.personalInfoPanel.getByRole('textbox', { name: /^First name/ });
		this.lastNameInput = this.personalInfoPanel.getByRole('textbox', { name: 'Last name' });
		this.middleNameInput = this.personalInfoPanel.getByRole('textbox', { name: 'Middle name' });
		this.dateOfBirthDayInput = this.personalInfoPanel.getByPlaceholder('DD', { exact: true });
		this.dateOfBirthMonthSelect = this.personalInfoPanel.locator('select[name="month"]');
		this.dateOfBirthYearInput = this.personalInfoPanel.getByPlaceholder('YYYY');
		this.genderSelect = this.personalInfoPanel.locator('select[name="sex"]');
		this.ethnicitySelect = this.personalInfoPanel.locator('select[name="ethnicity"]');
		this.addressLine1Input = this.personalInfoPanel.getByRole('textbox', { name: 'Address 1' });
		this.savePersonalInformationButton = this.personalInfoPanel.getByRole('button', { name: 'Save' });
		// A bare <p> under the date of birth inputs, with no test id or role, so its text is the only way to find it
		this.dobValidationError = this.personalInfoPanel.getByText('Please enter a valid date');

		// Medical information (P1)
		// No dedicated panel testid exists in the DOM; scope via the accordion heading instead.
		this.medicalInfoPanel = page.getByRole('button', { name: 'Medical information' }).locator('..');
		this.covidStatusSelect = this.medicalInfoPanel.locator('select[name="status"]');
		this.selectedCovidStatus = this.covidStatusSelect.locator('option:checked');
		this.medicalNotesTextarea = page.getByTestId('medicalNotes');
		this.notesVisibleToEmployeeAlert = this.medicalInfoPanel
			.getByRole('alert')
			.filter({ hasText: 'Notes are visible to employee' });
		this.saveMedicalInformationButton = this.medicalInfoPanel.getByRole('button', {
			name: 'Save medical information',
		});
	}

	// Contact information
	async editContactInformation(): Promise<void> {
		await this.editContactInformationButton.click();
	}

	async fillContactInformationForm(contact: ContactInformation): Promise<void> {
		await this.personalEmailInput.fill(contact.personalEmail);
		await this.homePhoneInput.fill(contact.homePhone);
		await this.mobilePhoneInput.fill(contact.mobilePhone);
		await this.workPhoneInput.fill(contact.workPhone);
		await this.workExtensionInput.fill(contact.workExtension);
	}

	async saveContactInformation(): Promise<void> {
		await this.saveContactInformationButton.click();
	}

	// Personal information
	async editPersonalInformation(): Promise<void> {
		await this.editPersonalInformationButton.click();
	}

	async fillPersonalInformationForm(info: PersonalInformation): Promise<void> {
		await this.titleSelect.selectOption(info.title);
		await this.middleNameInput.fill(info.middleName);
		await this.fillDateOfBirth(info.dateOfBirth);
		await this.genderSelect.selectOption(info.gender);
		await this.ethnicitySelect.selectOption(info.ethnicity);
		await this.addressLine1Input.fill(info.addressLine1);
	}

	async savePersonalInformation(): Promise<void> {
		await this.savePersonalInformationButton.click();
	}

	// Personal information P1 validation
	async clearFirstName(): Promise<void> {
		await this.firstNameInput.clear();
	}

	async clearLastName(): Promise<void> {
		await this.lastNameInput.clear();
	}

	async fillDateOfBirth({ day, month, year }: DateOfBirth): Promise<void> {
		await this.dateOfBirthDayInput.fill(day);
		await this.dateOfBirthMonthSelect.selectOption(month);
		await this.dateOfBirthYearInput.fill(year);
	}

	// Medical information (P1)
	async selectCovidStatus(status: string): Promise<void> {
		await this.covidStatusSelect.selectOption(status);
	}

	async fillMedicalNotes(notes: string): Promise<void> {
		await this.medicalNotesTextarea.fill(notes);
	}

	async saveMedicalInformation(): Promise<void> {
		await this.saveMedicalInformationButton.click();
	}
}
