import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { DashboardPage, DASHBOARD_LOAD_TIMEOUT } from 'pages/dashboard.page';
import { EmployeeHelper } from 'helpers/employeeHelper';
import { managerDashboardData } from './data/managerDashboard.data';

// The report, their manager and an outsider are all the test's own. The outsider has no team and no manager, so a
// manager should never see their request. The manager role reaches the login token about 30 s after it's granted, so
// creating the manager waits for that before the test logs in.
test.describe('Manager dashboard', { tag: [Tags.Regression, Tags.Slow] }, () => {
	test("A manager sees their report's leave request to approve, and not someone else's", async ({
		page,
		hoursEmployee,
		company,
	}) => {
		const dashboardPage = new DashboardPage(page);
		const employeeHelper = new EmployeeHelper(company);
		const report = hoursEmployee;
		const [manager, outsider] = await Promise.all([
			employeeHelper.createManagerOf(report),
			employeeHelper.createHoursEmployee(),
		]);
		await Promise.all([
			employeeHelper.requestAnnualLeave(report, managerDashboardData.leaveDay),
			employeeHelper.requestAnnualLeave(outsider, managerDashboardData.leaveDay),
		]);

		await test.step('The manager logs in and gets the manager dashboard', async () => {
			await dashboardPage.login(manager.email, company.password);
			await expect(dashboardPage.getManagerGreeting(manager.firstName)).toBeVisible({
				timeout: DASHBOARD_LOAD_TIMEOUT,
			});
		});

		await test.step("People overview counts only the report's request as waiting for approval", async () => {
			await expect(dashboardPage.pendingAbsencesButton).toHaveText(managerDashboardData.onePendingAbsence);
		});
	});
});
