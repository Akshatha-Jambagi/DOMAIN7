import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { AbsenceFormPage } from 'pages/absenceForm.page';
import { addTimeOffData } from './data/addTimeOff.data';

test.describe('Add Time Off Entry Point', { tag: Tags.Regression }, () => {
	test.beforeEach(async ({ loginAsAdmin }) => {
		await loginAsAdmin.navigateViaMainNav(addTimeOffData.calendarNavLabel);
	});

	// Add time off opens the add annual leave form for the person logged in, here the owner
	test('Add time off link opens the add annual leave form', async ({ page, loginAsAdmin }) => {
		const absenceFormPage = new AbsenceFormPage(page);

		await loginAsAdmin.navigateToAddTimeOff();

		await expect(page).toHaveURL(addTimeOffData.absenceUrl);
		await expect(absenceFormPage.annualLeaveFormHeading).toBeVisible();
	});
});
