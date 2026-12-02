import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { EmployeeProfilePage } from 'pages/employeeProfile.page';
import { emergencyContactData } from './data/emergencyContacts.data';

// Tagged per test: smoke adds, edits and removes a contact, and regression runs the validation
test.describe('Employee profile: emergency contacts', () => {
	let employeeProfilePage: EmployeeProfilePage;

	test.beforeEach(async ({ page, loginAsAdmin, hoursEmployee }) => {
		await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
		employeeProfilePage = new EmployeeProfilePage(page);
		await employeeProfilePage.openEmergencies();
	});

	// Each change is seen on screen before the reload: reloading straight after a save can cancel it
	test('An admin adds, changes and removes an employee’s emergency contact', { tag: Tags.Smoke }, async () => {
		const { fullName, updatedMobilePhone } = emergencyContactData;

		await test.step('See the prompt to add an emergency contact', async () => {
			await expect(employeeProfilePage.emergencies.noEmergencyContactsAlert).toBeVisible();
		});

		await test.step('Add a contact, reload and see it in place of the prompt', async () => {
			await employeeProfilePage.emergencies.addEmergencyContact(emergencyContactData);
			await expect(employeeProfilePage.emergencies.getEmergencyContactHeading(fullName)).toBeVisible();
			await employeeProfilePage.reload();
			await employeeProfilePage.openEmergencies();
			await expect(employeeProfilePage.emergencies.getEmergencyContactHeading(fullName)).toBeVisible();
			await expect(employeeProfilePage.emergencies.noEmergencyContactsAlert).toBeHidden();
		});

		await test.step('Change their mobile number, reload and see the new number', async () => {
			await employeeProfilePage.emergencies.changeEmergencyContactMobilePhone(fullName, updatedMobilePhone);
			await expect(employeeProfilePage.emergencies.emergencyContactMobilePhone).toHaveText(updatedMobilePhone);
			await employeeProfilePage.reload();
			await employeeProfilePage.openEmergencies();
			await employeeProfilePage.emergencies.openEmergencyContact(fullName);
			await expect(employeeProfilePage.emergencies.emergencyContactMobilePhone).toHaveText(updatedMobilePhone);
		});

		await test.step('Remove the contact, reload and see the prompt again', async () => {
			await employeeProfilePage.emergencies.removeEmergencyContact(fullName);
			await expect(employeeProfilePage.emergencies.noEmergencyContactsAlert).toBeVisible();
			await employeeProfilePage.reload();
			await employeeProfilePage.openEmergencies();
			await expect(employeeProfilePage.emergencies.noEmergencyContactsAlert).toBeVisible();
		});
	});

	test('An emergency contact can’t be saved without a first name', { tag: Tags.Regression }, async () => {
		await employeeProfilePage.emergencies.clickAddNewContact();
		await employeeProfilePage.emergencies.fillContactWithoutFirstName(emergencyContactData);

		await expect(employeeProfilePage.emergencies.emergencyFirstNameInput).toHaveAccessibleName(
			emergencyContactData.firstNameRequiredName
		);
		await expect(employeeProfilePage.emergencies.saveEmergencyContactButton).toBeDisabled();
	});
});
