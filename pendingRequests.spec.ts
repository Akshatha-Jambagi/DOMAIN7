import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { CalendarPage } from 'pages/calendar.page';
import { EmployeeProfilePage } from 'pages/employeeProfile.page';
import { OvertimeHelper } from 'helpers/overtimeHelper';
import { uniqueName } from 'utils/names';
import { pendingRequestsData } from './data/pendingRequests.data';

// Each test's employee logs their own overtime with their own login before the page opens, so it waits in the owner's
// pending requests with no reward. UK setup lets employees log their own overtime. Approving an annual leave request
// from Pending requests is in tests/UK/absence/annualLeaveApproval.spec.ts.
test.describe('Pending requests: approving overtime', { tag: Tags.Regression }, () => {
	test(
		"An admin approves an employee's overtime as TOIL",
		{ tag: Tags.Smoke },
		async ({ page, loginAsAdmin, hoursEmployee, company }) => {
			const calendarPage = new CalendarPage(page);
			const employeeProfilePage = new EmployeeProfilePage(page);
			const notes = uniqueName(pendingRequestsData.toilNotes);
			await new OvertimeHelper(company).requestOvertime(hoursEmployee, pendingRequestsData.hours, notes);

			await test.step('Approve the overtime from Pending requests as TOIL', async () => {
				await calendarPage.gotoPendingRequestsNewestFirst();
				await calendarPage.approveOvertimeRequest(hoursEmployee.name, pendingRequestsData.toilReward);
			});

			await test.step("See it approved and added to the TOIL balance on the employee's profile", async () => {
				await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
				await employeeProfilePage.openOvertime();
				const entry = employeeProfilePage.overtime.getOvertimeEntry(notes);
				await expect(entry).toContainText(pendingRequestsData.approvedStatus);
				await expect(entry).toContainText(pendingRequestsData.addedToToil);
				await expect(employeeProfilePage.overtime.toilBalanceText).toHaveText(pendingRequestsData.twoHoursToil);
			});
		}
	);

	test("An admin approves an employee's overtime as payable", async ({
		page,
		loginAsAdmin,
		hoursEmployee,
		company,
	}) => {
		const calendarPage = new CalendarPage(page);
		const employeeProfilePage = new EmployeeProfilePage(page);
		const notes = uniqueName(pendingRequestsData.paidNotes);
		await new OvertimeHelper(company).requestOvertime(hoursEmployee, pendingRequestsData.hours, notes);

		await test.step('Approve the overtime from Pending requests as payable', async () => {
			await calendarPage.gotoPendingRequestsNewestFirst();
			await calendarPage.approveOvertimeRequest(hoursEmployee.name, pendingRequestsData.payableReward);
		});

		await test.step("See it approved, waiting to be paid, on the employee's profile", async () => {
			await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
			await employeeProfilePage.openOvertime();
			const entry = employeeProfilePage.overtime.getOvertimeEntry(notes);
			await expect(entry).toContainText(pendingRequestsData.approvedStatus);
			await expect(entry).toContainText(pendingRequestsData.notYetPaid);
			await expect(employeeProfilePage.overtime.toilBalanceText).toHaveText(pendingRequestsData.noToil);
		});
	});
});
