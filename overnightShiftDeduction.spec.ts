import { test, expect } from 'fixtures';
import { AbsenceFormPage } from 'pages/absenceForm.page';
import { EmployeeProfilePage } from 'pages/employeeProfile.page';
import { ContractHelper } from 'helpers/contractHelper';
import { overnightPattern, overnightShiftDeductionData, variableContract } from './data/overnightShiftDeduction.data';

// SBB-786: an employee who worked fixed overnight shifts, then changed to variable hours, books annual leave for a
// night shift from before the change. The add annual leave form should show the whole 12-hour shift as the deduction.
test.describe('Annual leave for an overnight shift', () => {
	test('The add annual leave form deducts a whole overnight shift worked before the employee became variable', async ({
		page,
		loginAsAdmin,
		company,
	}) => {
		const data = overnightShiftDeductionData;
		const contractHelper = new ContractHelper(company);
		const absenceFormPage = new AbsenceFormPage(page);
		const employeeProfilePage = new EmployeeProfilePage(page);

		const employee = await test.step('Create a fixed hours employee on Friday and Saturday night shifts', () =>
			contractHelper.createHoursEmployeeOnNewPattern(overnightPattern));

		await test.step('Change the employee to variable hours from today', () =>
			contractHelper.changeToVariableHours(employee, variableContract));

		await test.step("Open the employee's add annual leave form", async () => {
			await loginAsAdmin.navigateToEmployee(employee.name);
			await employeeProfilePage.absence.openAddAnnualLeave();
			await expect(absenceFormPage.annualLeaveFormHeading).toBeVisible();
		});

		await test.step('Choose a past Friday and see the form fill in the night shift up to midnight', async () => {
			await absenceFormPage.changeAbsenceDates(data.fridayInForm, data.fridayInForm);
			await expect(absenceFormPage.absenceStartTime).toHaveValue(data.fridayShiftStartTime);
			await expect(absenceFormPage.absenceEndTime).toHaveValue(data.fridayShiftEndTimeInForm);
		});

		await test.step('End the leave at 08:00 on the Saturday, when the shift finishes', async () => {
			await absenceFormPage.changeAbsenceEndDate(data.saturdayInForm);
			// The end time is checked against the end date's shifts, so wait for the form to apply the Saturday first
			await expect(absenceFormPage.absenceSummary).toContainText(data.saturdayInSummary);
			await absenceFormPage.changeAbsenceEndTime(data.shiftEndTime);
			await expect(absenceFormPage.absenceEndTime).toHaveValue(data.shiftEndTime);
		});

		await test.step('See the summary deduct the whole 12-hour shift', async () => {
			await expect(absenceFormPage.absenceSummary).toContainText(data.expectedFrom);
			await expect(absenceFormPage.absenceSummary).toContainText(data.expectedUntil);
			await expect(absenceFormPage.absenceSummary).toContainText(data.expectedDeduction);
		});
	});
});
