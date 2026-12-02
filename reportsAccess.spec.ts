import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { ReportsPage } from 'pages/reports.page';
import { reportsAccessData } from './data/reportsAccess.data';

// Reports hold company-wide data, including every employee's personal details. Read-only checks, so one test per
// person with a step per page. The admin test shows the pages work, so the employee's "Page not found" means they're
// blocked, not that the pages are broken.
test.describe('Reports access', { tag: [Tags.Smoke, Tags.Regression] }, () => {
	test('An admin can open the report library and the employee details report', async ({ loginAsAdmin }) => {
		const reportsPage = new ReportsPage(loginAsAdmin.page);

		await test.step('The report library opens', async () => {
			await reportsPage.gotoReportLibrary();
			await expect(reportsPage.reportsHeading).toBeVisible();
		});

		await test.step('The employee details report opens', async () => {
			await reportsPage.gotoReport(reportsAccessData.employeeDetailsReportKey);
			await expect(reportsPage.getReportFormHeading(reportsAccessData.employeeDetailsReportName)).toBeVisible();
		});
	});

	test('An employee is shown Page not found for every reports page', async ({ loginAsHoursEmployee }) => {
		const reportsPage = new ReportsPage(loginAsHoursEmployee.page);

		await test.step('The report library', async () => {
			await reportsPage.gotoReportLibrary();
			await expect(reportsPage.pageNotFoundHeading).toBeVisible();
			await expect(reportsPage.reportsHeading).toHaveCount(0);
		});

		await test.step('The employee details report, opened by its URL', async () => {
			await reportsPage.gotoReport(reportsAccessData.employeeDetailsReportKey);
			await expect(reportsPage.pageNotFoundHeading).toBeVisible();
			await expect(reportsPage.getReportFormHeading(reportsAccessData.employeeDetailsReportName)).toHaveCount(0);
		});

		await test.step('A new custom report, opened by its URL', async () => {
			await reportsPage.gotoNewCustomReport();
			await expect(reportsPage.pageNotFoundHeading).toBeVisible();
		});
	});
});
