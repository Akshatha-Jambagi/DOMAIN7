import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { WhosInPage } from 'pages/whosIn.page';
import { ClockInLocationHelper } from 'helpers/clockInLocationHelper';
import { TimeTrackingHelper } from 'helpers/timeTrackingHelper';
import { uniqueName } from 'utils/names';
import { whosInData } from './data/whosIn.data';

// Setup is through the API, then the dashboard is reloaded: the app loads Who's In data once, at login. After each
// clock in or out, the API response shows the server recorded it, and a reload shows the saved state rather than
// relying on Who's In's real-time update, which is sometimes late.
test.describe("Who's In", { tag: Tags.Smoke }, () => {
	test('An admin clocks an employee in at a location', async ({ page, loginAsAdmin, hoursEmployee, company }) => {
		const whosInPage = new WhosInPage(page);
		const locationName = uniqueName(whosInData.locationNamePrefix);
		await new ClockInLocationHelper(company).createLocation(locationName);
		await new TimeTrackingHelper(company).waitForEmployeeSync(hoursEmployee.guid);

		await test.step("Open Who's In", async () => {
			await loginAsAdmin.reload();
			await loginAsAdmin.navigateViaMainNav(whosInData.timeTrackingNavLabel);
			await whosInPage.openWhosInTab();
		});

		await test.step('Clock in stays disabled until a location is chosen', async () => {
			await whosInPage.openClockInModal(hoursEmployee.name);
			await expect(whosInPage.clockInModalConfirmButton).toBeDisabled();

			await whosInPage.selectClockInLocation(locationName);
			await expect(whosInPage.clockInModalConfirmButton).toBeEnabled();
		});

		await test.step('Clock the employee in at the location', async () => {
			const clockInResponse = await whosInPage.confirmClockIn();
			expect(clockInResponse.ok(), `Clock-in returned ${clockInResponse.status()}`).toBe(true);
		});

		await test.step('Reload and see the employee clocked in at the location', async () => {
			await whosInPage.reloadWhosIn();
			await expect(whosInPage.getClockOutButton(hoursEmployee.name)).toBeVisible();
			await expect(whosInPage.getEmployeeStatusText(hoursEmployee.name)).toContainText(locationName);
		});
	});

	test('An admin clocks out an employee who is clocked in', async ({
		page,
		loginAsAdmin,
		hoursEmployee,
		company,
	}) => {
		const whosInPage = new WhosInPage(page);
		const locationHelper = new ClockInLocationHelper(company);
		const locationName = uniqueName(whosInData.locationNamePrefix);
		await locationHelper.createLocation(locationName);
		await new TimeTrackingHelper(company).clockIn(
			hoursEmployee.guid,
			await locationHelper.getLocationId(locationName)
		);

		await test.step("Open Who's In", async () => {
			await loginAsAdmin.reload();
			await loginAsAdmin.navigateViaMainNav(whosInData.timeTrackingNavLabel);
			await whosInPage.openWhosInTab();
		});

		await test.step('The clock-out modal asks to confirm by first name', async () => {
			await whosInPage.openClockOutModal(hoursEmployee.name);
			await expect(whosInPage.clockOutModal).toContainText(whosInData.clockOutQuestion(hoursEmployee.firstName));
		});

		await test.step('Clock the employee out', async () => {
			const clockOutResponse = await whosInPage.confirmClockOut();
			expect(clockOutResponse.ok(), `Clock-out returned ${clockOutResponse.status()}`).toBe(true);
		});

		await test.step('Reload and see the employee can be clocked in again', async () => {
			await whosInPage.reloadWhosIn();
			await expect(whosInPage.getClockInButton(hoursEmployee.name)).toBeVisible();
		});
	});
});
