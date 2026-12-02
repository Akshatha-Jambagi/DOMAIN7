import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { CalendarPage } from 'pages/calendar.page';
import { calendarTabsData } from './data/calendarTabs.data';

test.describe('Calendar Sub-tabs', { tag: Tags.Regression }, () => {
	let calendarPage: CalendarPage;

	test.beforeEach(async ({ page, loginAsAdmin }) => {
		calendarPage = new CalendarPage(page);

		await loginAsAdmin.navigateViaMainNav(calendarTabsData.calendarNavLabel);
	});

	// One login for all three tabs, with a step per tab so the report still shows which one failed
	test('An admin can move between the calendar tabs', async ({ page }) => {
		// It only checks the tab opens, not the empty state: tests that request leave put requests in the owner's pending list
		await test.step('Pending requests tab opens', async () => {
			await calendarPage.openTab(calendarTabsData.pendingRequestsTab);

			await expect(page).toHaveURL(calendarTabsData.pendingRequestsUrl);
			await expect(calendarPage.getTab(calendarTabsData.pendingRequestsTab)).toHaveAttribute(
				'aria-selected',
				'true'
			);
		});

		await test.step('Mandatory leave tab shows the add option and description', async () => {
			await calendarPage.openTab(calendarTabsData.mandatoryLeaveTab);

			await expect(page).toHaveURL(calendarTabsData.mandatoryLeaveUrl);
			await expect(calendarPage.getTab(calendarTabsData.mandatoryLeaveTab)).toHaveAttribute(
				'aria-selected',
				'true'
			);
			await expect(calendarPage.mandatoryLeaveAddButton).toBeVisible();
			await expect(calendarPage.mandatoryLeaveDescription).toHaveText(calendarTabsData.mandatoryLeaveDescription);
		});

		await test.step('Returning to the Calendar tab restores the main view', async () => {
			await calendarPage.openTab(calendarTabsData.calendarTab);

			await expect(page).toHaveURL(calendarTabsData.calendarUrl);
			await expect(calendarPage.gridDayCells.first()).toBeVisible();
		});
	});
});
