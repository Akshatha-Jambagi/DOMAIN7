import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { CalendarPage } from 'pages/calendar.page';
import { calendarNavigationData } from './data/calendarNavigation.data';

const {
	calendarNavLink,
	calendarTab,
	calendarUrl,
	legend,
	thisMonthHeading,
	nextMonth,
	lastMonthHeading,
	targetMonth,
} = calendarNavigationData;

// Smoke only checks that the calendar opens; the month navigation runs in regression
test.describe('Calendar opens', { tag: Tags.Smoke }, () => {
	let calendarPage: CalendarPage;

	test.beforeEach(async ({ page, loginAsAdmin }) => {
		calendarPage = new CalendarPage(page);

		await loginAsAdmin.navigateViaMainNav(calendarNavLink);
	});

	test('The Calendar tab opens in month view on this month, with the legend', async ({ page, loginAsAdmin }) => {
		await test.step('the Calendar tab is open', async () => {
			await expect(page).toHaveURL(calendarUrl);
			await expect(calendarPage.pageHeading).toBeVisible();
			await expect(loginAsAdmin.getTab(calendarTab)).toHaveAttribute('aria-selected', 'true');
		});

		await test.step('month view shows this month', async () => {
			await expect(calendarPage.monthYearHeading).toHaveText(thisMonthHeading);
			await expect(calendarPage.gridDayCells.first()).toBeVisible();
		});

		await test.step('the legend shows every absence type', async () => {
			await expect(calendarPage.getLegendItem(legend.annualLeave)).toBeVisible();
			await expect(calendarPage.getLegendItem(legend.sickness)).toBeVisible();
			await expect(calendarPage.getLegendItem(legend.lateness)).toBeVisible();
			await expect(calendarPage.getLegendItem(legend.toil)).toBeVisible();
			await expect(calendarPage.getLegendItem(legend.otherAbsence)).toBeVisible();
			await expect(calendarPage.getLegendItem(legend.pending)).toBeVisible();
		});
	});
});

test.describe('Calendar month navigation', { tag: Tags.Regression }, () => {
	let calendarPage: CalendarPage;

	test.beforeEach(async ({ page, loginAsAdmin }) => {
		calendarPage = new CalendarPage(page);

		await loginAsAdmin.navigateViaMainNav(calendarNavLink);
	});

	// One login for every move, with a step per move so the report still shows which one failed
	test('An admin moves between months with the arrows, the month and year selects and Today', async () => {
		await test.step('Next month shows next month, in the heading and the selects', async () => {
			await calendarPage.goToNextMonth();

			await expect(calendarPage.monthYearHeading).toHaveText(nextMonth.heading);
			await expect(calendarPage.selectedMonth).toHaveText(nextMonth.month);
			await expect(calendarPage.selectedYear).toHaveText(nextMonth.year);
		});

		await test.step('Previous month twice shows last month', async () => {
			await calendarPage.goToPreviousMonth();
			await calendarPage.goToPreviousMonth();

			await expect(calendarPage.monthYearHeading).toHaveText(lastMonthHeading);
		});

		await test.step('Today goes back to this month', async () => {
			await calendarPage.goToToday();

			await expect(calendarPage.monthYearHeading).toHaveText(thisMonthHeading);
		});

		await test.step('the month and year selects jump to December next year', async () => {
			await calendarPage.selectMonthAndYear(targetMonth.month, targetMonth.year);

			await expect(calendarPage.monthYearHeading).toHaveText(targetMonth.heading);
			await expect(calendarPage.gridDayCells.first()).toBeVisible();
		});

		await test.step('Today comes back from there to this month', async () => {
			await calendarPage.goToToday();

			await expect(calendarPage.monthYearHeading).toHaveText(thisMonthHeading);
		});
	});
});
