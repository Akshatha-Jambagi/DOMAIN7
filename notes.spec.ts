import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { EmployeeProfilePage } from 'pages/employeeProfile.page';
import { noteData } from './data/notes.data';

test.describe('Employee profile: notes', { tag: Tags.Smoke }, () => {
	let employeeProfilePage: EmployeeProfilePage;

	test.beforeEach(async ({ page, loginAsAdmin, hoursEmployee }) => {
		await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
		employeeProfilePage = new EmployeeProfilePage(page);
		await employeeProfilePage.openEmployment();
		await employeeProfilePage.employment.openNotesPanel();
	});

	test('An admin adds a note to an employee’s profile, and it is still there after a reload', async () => {
		await test.step('See Save disabled while there is nothing new to save', async () => {
			await expect(employeeProfilePage.employment.notesTextarea).toBeVisible();
			await expect(employeeProfilePage.employment.saveNotesButton).toBeDisabled();
		});

		await test.step('Write a note and save it', async () => {
			await employeeProfilePage.employment.fillAndSaveNote(noteData.noteText);
			await expect(employeeProfilePage.changesSavedToast).toBeVisible();
			await expect(employeeProfilePage.employment.saveNotesButton).toBeDisabled();
		});

		await test.step('Reload and see the saved note', async () => {
			await employeeProfilePage.reload();
			await employeeProfilePage.openEmployment();
			await employeeProfilePage.employment.openNotesPanel();
			await expect(employeeProfilePage.employment.notesTextarea).toHaveValue(noteData.noteText);
		});
	});
});
