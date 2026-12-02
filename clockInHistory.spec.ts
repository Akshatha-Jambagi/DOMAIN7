import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { WhosInPage } from 'pages/whosIn.page';
import { TimeTrackingHelper } from 'helpers/timeTrackingHelper';
import { clockInHistoryData } from './data/clockInHistory.data';

// Each test adds its own employee's clocking yesterday through the API, changes one thing in the "Edit time entry" drawer,
// then reloads Clock-in History and checks the employee's row
test.describe("Clock-in history: changing an employee's clocking and breaks", { tag: Tags.Regression }, () => {
	let whosInPage: WhosInPage;
	let clockingHelper: TimeTrackingHelper;

	test.beforeEach(({ page, company }) => {
		whosInPage = new WhosInPage(page);
		clockingHelper = new TimeTrackingHelper(company);
	});

	test('An admin can change the time an employee clocked in', async ({ loginAsAdmin, hoursEmployee }) => {
		const { clocking, changedClockInTime } = clockInHistoryData;
		await clockingHelper.addClockingYesterday(hoursEmployee.guid, clocking);

		await loginAsAdmin.navigateViaMainNav('Time Tracking');
		await whosInPage.openClockInHistory(hoursEmployee.guid);
		await whosInPage.openTimeEntry(hoursEmployee.name);
		await whosInPage.changeClockInTime(changedClockInTime);

		await whosInPage.openClockInHistory(hoursEmployee.guid);
		await expect(whosInPage.getHistoryRow(hoursEmployee.name)).toContainText(changedClockInTime);
	});

	test('An admin can add a break to a clocking', async ({ loginAsAdmin, hoursEmployee }) => {
		const { clocking, newBreak, oneBreak, newBreakTotal } = clockInHistoryData;
		await clockingHelper.addClockingYesterday(hoursEmployee.guid, clocking);

		await loginAsAdmin.navigateViaMainNav('Time Tracking');
		await whosInPage.openClockInHistory(hoursEmployee.guid);
		await whosInPage.openTimeEntry(hoursEmployee.name);
		await whosInPage.addBreak(newBreak.start, newBreak.end);

		await whosInPage.openClockInHistory(hoursEmployee.guid);
		await expect(whosInPage.getHistoryRow(hoursEmployee.name)).toContainText(oneBreak);
		await expect(whosInPage.getHistoryRow(hoursEmployee.name)).toContainText(newBreakTotal);
	});

	test("An admin can change when a clocking's break ended", async ({ loginAsAdmin, hoursEmployee }) => {
		const { clocking, breakInClocking, changedBreakEndTime, changedBreakTotal } = clockInHistoryData;
		await clockingHelper.addClockingYesterday(hoursEmployee.guid, clocking, [breakInClocking]);

		await loginAsAdmin.navigateViaMainNav('Time Tracking');
		await whosInPage.openClockInHistory(hoursEmployee.guid);
		await whosInPage.openTimeEntry(hoursEmployee.name);
		await whosInPage.changeFirstBreakEndTime(changedBreakEndTime);

		await whosInPage.openClockInHistory(hoursEmployee.guid);
		await expect(whosInPage.getHistoryRow(hoursEmployee.name)).toContainText(changedBreakTotal);
	});

	test("An admin can delete a clocking's break", async ({ loginAsAdmin, hoursEmployee }) => {
		const { clocking, breakInClocking, noBreaks } = clockInHistoryData;
		await clockingHelper.addClockingYesterday(hoursEmployee.guid, clocking, [breakInClocking]);

		await loginAsAdmin.navigateViaMainNav('Time Tracking');
		await whosInPage.openClockInHistory(hoursEmployee.guid);
		await whosInPage.openTimeEntry(hoursEmployee.name);
		await whosInPage.deleteFirstBreak();

		await whosInPage.openClockInHistory(hoursEmployee.guid);
		await expect(whosInPage.getHistoryRow(hoursEmployee.name)).toContainText(noBreaks);
	});
});
