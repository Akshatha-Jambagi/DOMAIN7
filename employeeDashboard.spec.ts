import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { EmployeeHelper } from 'helpers/employeeHelper';
import { employeeDashboardData } from './data/employeeDashboard.data';

// The employee logs in first, then the owner books leave for them through the API, then the dashboard is reloaded.
test.describe("Employee dashboard: an employee's own leave on My summary", { tag: Tags.Regression }, () => {
	let employeeHelper: EmployeeHelper;

	test.beforeEach(({ company }) => {
		employeeHelper = new EmployeeHelper(company);
	});

	test('An employee sees approved annual leave taken off their remaining balance', async ({
		loginAsHoursEmployee,
		hoursEmployee,
	}) => {
		const dashboardPage = loginAsHoursEmployee;
		const { balanceDay, balanceDayDeductionInMinutes } = employeeDashboardData;

		await dashboardPage.openMySummaryLeave();
		await expect(dashboardPage.remainingAnnualLeave).toBeVisible();
		const remainingBeforeBooking = await dashboardPage.getRemainingAnnualLeaveInMinutes();

		await employeeHelper.bookAnnualLeave(hoursEmployee, balanceDay);
		await dashboardPage.reload();
		await dashboardPage.openMySummaryLeave();

		await expect
			.poll(() => dashboardPage.getRemainingAnnualLeaveInMinutes())
			.toBe(remainingBeforeBooking - balanceDayDeductionInMinutes);
	});

	test('An employee sees their approved annual leave as the next absence', async ({
		loginAsHoursEmployee,
		hoursEmployee,
	}) => {
		const dashboardPage = loginAsHoursEmployee;

		await employeeHelper.bookAnnualLeave(hoursEmployee, employeeDashboardData.nextUpDay);
		await dashboardPage.reload();
		await dashboardPage.openMySummaryLeave();

		await expect(dashboardPage.nextUpAbsence).toContainText(employeeDashboardData.nextUpAbsenceType);
		await expect(dashboardPage.nextUpAbsence).toContainText(employeeDashboardData.nextUpDayText);
	});
});
