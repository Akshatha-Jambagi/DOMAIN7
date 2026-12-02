import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { CalendarPage } from 'pages/calendar.page';
import { calendarViewsData } from './data/calendarViews.data';

const { monthView, monthTimeline, weekTimeline, list } = calendarViewsData;

// The chosen view is kept in the browser's localStorage, so each test starts in month view and can't change another
// test's view
test.describe('Calendar Views', { tag: Tags.Regression }, () => {
	let calendarPage: CalendarPage;

	test.beforeEach(async ({ page, loginAsAdmin }) => {
		calendarPage = new CalendarPage(page);

		await loginAsAdmin.navigateViaMainNav('Calendar');
	});

	// One login for all four views, with a step per view so the report still shows which one failed
	test('admin can switch between the four calendar views', async () => {
		await test.step('opens in month view, with the month grid', async () => {
			await expect(calendarPage.selectedViewLabel).toHaveText(monthView.label);
			await expect(calendarPage.gridDayCells.first()).toBeVisible();
		});

		await test.step('month timeline keeps the month and year selects, without the month grid', async () => {
			await calendarPage.selectAbsenceView(monthTimeline.option);

			await expect(calendarPage.selectedViewLabel).toHaveText(monthTimeline.label);
			await expect(calendarPage.monthDropdown).toBeVisible();
			await expect(calendarPage.gridDayCells).toHaveCount(0);
		});

		await test.step('week timeline swaps the month selects for a date range picker', async () => {
			await calendarPage.selectAbsenceView(weekTimeline.option);

			await expect(calendarPage.selectedViewLabel).toHaveText(weekTimeline.label);
			await expect(calendarPage.dateRangeTextbox).toBeVisible();
			await expect(calendarPage.gridDayCells).toHaveCount(0);
		});

		await test.step('list keeps the date range picker, without the month grid', async () => {
			await calendarPage.selectAbsenceView(list.option);

			await expect(calendarPage.selectedViewLabel).toHaveText(list.label);
			await expect(calendarPage.dateRangeTextbox).toBeVisible();
			await expect(calendarPage.gridDayCells).toHaveCount(0);
		});

		await test.step('switching back to month view brings back the month grid', async () => {
			await calendarPage.selectAbsenceView(monthView.option);

			await expect(calendarPage.selectedViewLabel).toHaveText(monthView.label);
			await expect(calendarPage.gridDayCells.first()).toBeVisible();
		});
	});
});
