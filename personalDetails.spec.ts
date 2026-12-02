import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { EmployeeProfilePage } from 'pages/employeeProfile.page';
import {
	contactInformationData,
	personalInformationData,
	validationData,
	medicalInformationData,
} from './data/personalDetails.data';

// Tagged per test: smoke edits contact and personal information, and regression runs validation and medical information
test.describe('Employee profile: personal and contact details', () => {
	let employeeProfilePage: EmployeeProfilePage;

	test.beforeEach(async ({ page, loginAsAdmin, hoursEmployee }) => {
		await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
		employeeProfilePage = new EmployeeProfilePage(page);
		await employeeProfilePage.openPersonal();
	});

	test(
		'An admin changes an employee’s contact information, and it is saved',
		{ tag: Tags.Smoke },
		async ({ hoursEmployee }) => {
			await test.step('See the Personal tab open on the contact information', async () => {
				await expect(employeeProfilePage.personalTab).toHaveAttribute('aria-selected', 'true');
				await expect(employeeProfilePage.personal.contactPanel).toBeVisible();
			});

			await test.step('Change the personal email and phone numbers', async () => {
				await employeeProfilePage.personal.editContactInformation();
				await employeeProfilePage.personal.fillContactInformationForm(contactInformationData);
				await employeeProfilePage.personal.saveContactInformation();
				// Seen before the reload, which could otherwise cancel the save
				await expect(employeeProfilePage.personal.contactPanel).toContainText(
					contactInformationData.personalEmail
				);
			});

			await test.step('Reload and see the new details, with the account email unchanged', async () => {
				await employeeProfilePage.reload();
				await employeeProfilePage.openPersonal();
				const { contactPanel, accountEmailText } = employeeProfilePage.personal;
				await expect(contactPanel).toContainText(contactInformationData.personalEmail);
				await expect(contactPanel).toContainText(contactInformationData.homePhone);
				await expect(contactPanel).toContainText(contactInformationData.mobilePhone);
				await expect(contactPanel).toContainText(contactInformationData.workPhone);
				await expect(contactPanel).toContainText(contactInformationData.workExtension);
				// The account email can't be edited in this panel
				await expect(accountEmailText).toHaveText(hoursEmployee.email);
			});
		}
	);

	test('An admin changes an employee’s personal information, and it is saved', { tag: Tags.Smoke }, async () => {
		await test.step('Change the middle name, date of birth, gender, ethnicity and address', async () => {
			await employeeProfilePage.personal.editPersonalInformation();
			await employeeProfilePage.personal.fillPersonalInformationForm(personalInformationData);
			await employeeProfilePage.personal.savePersonalInformation();
			// Seen before the reload, which could otherwise cancel the save
			await expect(employeeProfilePage.personal.personalInfoPanel).toContainText(
				personalInformationData.addressLine1
			);
		});

		await test.step('Reload and see the new details', async () => {
			await employeeProfilePage.reload();
			await employeeProfilePage.openPersonal();
			const { personalInfoPanel } = employeeProfilePage.personal;
			await expect(personalInfoPanel).toContainText(personalInformationData.middleName);
			await expect(personalInfoPanel).toContainText(personalInformationData.expectedDateOfBirth);
			await expect(personalInfoPanel).toContainText(personalInformationData.gender);
			await expect(personalInfoPanel).toContainText(personalInformationData.ethnicity);
			await expect(personalInfoPanel).toContainText(personalInformationData.addressLine1);
		});
	});

	test(
		'Personal information can’t be saved without a name or with a date of birth in the future',
		{ tag: Tags.Regression },
		async () => {
			await test.step('Clear the first and last names and see Save disabled', async () => {
				await employeeProfilePage.personal.editPersonalInformation();
				await employeeProfilePage.personal.clearFirstName();
				await employeeProfilePage.personal.clearLastName();
				await expect(employeeProfilePage.personal.savePersonalInformationButton).toBeDisabled();
			});

			await test.step('Enter a date of birth next year and see it rejected', async () => {
				await employeeProfilePage.personal.fillDateOfBirth(validationData.futureDateOfBirth);
				await expect(employeeProfilePage.personal.dobValidationError).toBeVisible();
				await expect(employeeProfilePage.personal.savePersonalInformationButton).toBeDisabled();
			});
		}
	);

	test('An admin records an employee’s medical information, and it is saved', { tag: Tags.Regression }, async () => {
		await test.step('Choose a COVID status, write notes and see they are visible to the employee', async () => {
			await employeeProfilePage.personal.selectCovidStatus(medicalInformationData.covidStatus);
			await employeeProfilePage.personal.fillMedicalNotes(medicalInformationData.medicalNotes);
			await expect(employeeProfilePage.personal.notesVisibleToEmployeeAlert).toBeVisible();
		});

		await test.step('Save', async () => {
			await employeeProfilePage.personal.saveMedicalInformation();
			await expect(employeeProfilePage.changesSavedToast).toBeVisible();
		});

		await test.step('Reload and see the status and notes', async () => {
			await employeeProfilePage.reload();
			await employeeProfilePage.openPersonal();
			await expect(employeeProfilePage.personal.selectedCovidStatus).toHaveText(
				medicalInformationData.covidStatus
			);
			await expect(employeeProfilePage.personal.medicalNotesTextarea).toHaveValue(
				medicalInformationData.medicalNotes
			);
		});
	});
});
