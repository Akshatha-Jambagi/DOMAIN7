import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { DashboardPage } from 'pages/dashboard.page';

// Web clocking is switched on for the whole UK company by its setup (tests/companyConfig.ts)
test.describe('Employee web clocking', { tag: Tags.Smoke }, () => {
	let dashboardPage: DashboardPage;

	test.beforeEach(({ loginAsHoursEmployee }) => {
		dashboardPage = loginAsHoursEmployee;
	});

	test('Employee clocks themselves in and out from the dashboard', async () => {
		await expect(dashboardPage.webClockedOutStatus).toBeVisible();

		await dashboardPage.webClockIn();

		// No toast checks: the app only shows "You are now clocked in/out" when the API returns exactly 200,
		// so the panel's clocked-in state is the reliable signal
		await expect(dashboardPage.webClockedInStatus).toBeVisible();
		await expect(dashboardPage.webClockInMethodText).toBeVisible();
		await expect(dashboardPage.webClockOutButton).toBeVisible();
		await expect(dashboardPage.webStartBreakButton).toBeVisible();

		// Clocking out keeps the employee off the "Clocked in" list on Who's In for other tests
		await dashboardPage.webClockOut();

		await expect(dashboardPage.webClockedOutStatus).toBeVisible();
		await expect(dashboardPage.webClockInButton).toBeVisible();

		await dashboardPage.reload();
		await expect(dashboardPage.webClockedOutStatus).toBeVisible();
	});
});
