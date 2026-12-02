import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { EmployeeProfilePage } from 'pages/employeeProfile.page';
import { terminationData, holidayCalculationData } from './data/termination.data';

// Tagged per test: smoke schedules a termination and calculates holiday, and regression cancels deleting the record
test.describe('Employee profile: termination and deleting the employee record', () => {
	let employeeProfilePage: EmployeeProfilePage;

	test.beforeEach(async ({ page, loginAsAdmin, hoursEmployee }) => {
		await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
		employeeProfilePage = new EmployeeProfilePage(page);
		await employeeProfilePage.openEmployment();
	});

	test('An admin schedules an employee’s termination', { tag: Tags.Smoke }, async () => {
		await test.step('Enter a termination date, reason and details', async () => {
			await employeeProfilePage.employment.openTerminationPanel();
			await expect(employeeProfilePage.employment.terminationDateInput).toBeVisible();
			await employeeProfilePage.employment.fillTerminationForm(terminationData);
		});

		await test.step('Save, confirm and see the termination scheduled for that day', async () => {
			await employeeProfilePage.employment.saveTermination();
			await employeeProfilePage.employment.confirmAndScheduleTermination();
			await expect(employeeProfilePage.employment.terminationScheduledHeading).toBeVisible();
			await expect(employeeProfilePage.employment.terminationScheduledDate).toHaveText(
				terminationData.expectedScheduledDate
			);
		});
	});

	test(
		'An admin starts deleting an employee’s record but cancels, and the record is kept',
		{ tag: Tags.Regression },
		async ({ hoursEmployee }) => {
			await test.step('Choose to delete the record and see the confirmation', async () => {
				await employeeProfilePage.employment.openDeletePanel();
				await employeeProfilePage.employment.clickDeleteRecord();
				await expect(employeeProfilePage.employment.deleteConfirmationDialog).toBeVisible();
			});

			await test.step('Cancel and see the confirmation close', async () => {
				await employeeProfilePage.employment.cancelDeleteConfirmation();
				await expect(employeeProfilePage.employment.deleteConfirmationDialog).toBeHidden();
			});

			await test.step('Reload and see the employee’s profile is still there', async () => {
				await employeeProfilePage.reload();
				await expect(employeeProfilePage.employeeFullName).toHaveText(hoursEmployee.name);
			});
		}
	);

	test('An admin calculates an employee’s remaining holiday entitlement', { tag: Tags.Smoke }, async () => {
		await test.step('Enter a termination and open the holiday calculator', async () => {
			await employeeProfilePage.employment.openTerminationPanel();
			await employeeProfilePage.employment.fillTerminationForm(terminationData);
			await employeeProfilePage.employment.clickCalculateRemainingHolidayButton();
			await expect(employeeProfilePage.employment.holidayCalculatorDialog).toBeVisible();
		});

		await test.step('Enter a holiday year and entitlement, calculate, and see the result', async () => {
			await employeeProfilePage.employment.fillHolidayCalculatorForm(holidayCalculationData);
			await employeeProfilePage.employment.runHolidayCalculation();
			await expect(employeeProfilePage.employment.holidayCalculationResult).toContainText(
				holidayCalculationData.expectedResultText
			);
		});
	});
});
