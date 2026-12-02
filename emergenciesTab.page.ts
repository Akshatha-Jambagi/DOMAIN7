import { Page } from '@playwright/test';
import type { Locator } from '@playwright/test';

/** An emergency contact as the Add new contact form takes it */
export type EmergencyContact = {
	firstName: string;
	lastName: string;
	homePhone: string;
	mobilePhone: string;
	workPhone: string;
};

/** The employee profile's Emergencies tab. Reached through EmployeeProfilePage, which opens the tab. */
export class EmergenciesTab {
	readonly page: Page;

	readonly noEmergencyContactsAlert: Locator;
	readonly addNewContactButton: Locator;
	readonly emergencyFirstNameInput: Locator;
	readonly emergencyLastNameInput: Locator;
	readonly emergencyHomePhoneInput: Locator;
	readonly emergencyMobilePhoneInput: Locator;
	readonly emergencyWorkPhoneInput: Locator;
	readonly saveEmergencyContactButton: Locator;
	readonly emergencyContactDeleteButton: Locator;
	readonly confirmDeleteContactButton: Locator;
	readonly emergencyContactMobilePhone: Locator;

	constructor(page: Page) {
		this.page = page;

		this.noEmergencyContactsAlert = page.getByText('Add at least one emergency contact');
		this.addNewContactButton = page.getByRole('button', { name: 'Add new contact' });
		this.emergencyFirstNameInput = page.getByRole('textbox', { name: /^First name/ });
		this.emergencyLastNameInput = page.getByRole('textbox', { name: 'Last name' });
		this.emergencyHomePhoneInput = page.getByRole('textbox', { name: 'Home phone' });
		this.emergencyMobilePhoneInput = page.getByRole('textbox', { name: 'Mobile phone' });
		this.emergencyWorkPhoneInput = page.getByRole('textbox', { name: 'Work phone' });
		this.saveEmergencyContactButton = page.getByRole('button', { name: 'Save changes' });
		this.emergencyContactDeleteButton = page.getByRole('button', { name: 'Delete', exact: true });
		this.confirmDeleteContactButton = page.getByTestId('background').getByRole('button', { name: 'Delete' });
		// An open contact's details are h4 labels, each with its value in the <p> beside it; no test ids
		this.emergencyContactMobilePhone = page
			.getByRole('heading', { name: 'Mobile phone', exact: true })
			.locator('xpath=following-sibling::p');
	}

	async clickAddNewContact(): Promise<void> {
		await this.addNewContactButton.click();
	}

	async addEmergencyContact(contact: EmergencyContact): Promise<void> {
		await this.addNewContactButton.click();
		await this.emergencyFirstNameInput.fill(contact.firstName);
		await this.emergencyLastNameInput.fill(contact.lastName);
		await this.emergencyHomePhoneInput.fill(contact.homePhone);
		await this.emergencyMobilePhoneInput.fill(contact.mobilePhone);
		await this.emergencyWorkPhoneInput.fill(contact.workPhone);
		await this.saveEmergencyContactButton.click();
	}

	getEmergencyContactHeading(name: string): Locator {
		return this.page.getByRole('button', { name: new RegExp(`^${name}`) });
	}

	/** Fills in a contact's last name and mobile phone only, leaving the required first name empty */
	async fillContactWithoutFirstName({ lastName, mobilePhone }: EmergencyContact): Promise<void> {
		await this.emergencyLastNameInput.fill(lastName);
		await this.emergencyMobilePhoneInput.fill(mobilePhone);
	}

	/** Expands a contact to show its details. A contact is already expanded right after it's added or saved. */
	async openEmergencyContact(name: string): Promise<void> {
		const heading = this.getEmergencyContactHeading(name);
		if ((await heading.getAttribute('aria-expanded')) !== 'true') {
			await heading.click();
		}
	}

	async changeEmergencyContactMobilePhone(name: string, mobilePhone: string): Promise<void> {
		await this.openEmergencyContactForEditing(name);
		await this.emergencyMobilePhoneInput.fill(mobilePhone);
		await this.saveEmergencyContactButton.click();
	}

	async removeEmergencyContact(name: string): Promise<void> {
		await this.openEmergencyContactForEditing(name);
		await this.emergencyContactDeleteButton.click();
		await this.confirmDeleteContactButton.click();
	}

	private async openEmergencyContactForEditing(name: string): Promise<void> {
		await this.openEmergencyContact(name);
		await this.page.getByRole('button', { name: 'open edit modal' }).click();
	}
}
