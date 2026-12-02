import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { CalendarPage } from 'pages/calendar.page';
import { filterAbsencesData } from './data/filterAbsences.data';

const { typeFilters } = filterAbsencesData;

// Filtering by absence type is covered with seeded data in absenceDayDetails.spec.ts.
test.describe('Filtering Absences', () => {
	let calendarPage: CalendarPage;

	test.beforeEach(async ({ page, loginAsAdmin }) => {
		calendarPage = new CalendarPage(page);

		await loginAsAdmin.navigateViaMainNav(filterAbsencesData.calendarNavLabel);
		await calendarPage.openAbsenceFilters();
	});

	test('Open the Filter absences panel and view default state', { tag: Tags.Regression }, async () => {
		await test.step('The team filters are shown', async () => {
			await expect(calendarPage.teamsSearchTextbox).toBeVisible();
			await expect(calendarPage.allTeamsButton).toBeVisible();
			await expect(calendarPage.myTeamsButton).toBeVisible();
			// No team-specific check here: the team list depends on what other tests have created in the shared company
		});

		await test.step('Every absence type has a filter with its count', async () => {
			await expect(calendarPage.getAbsenceTypeFilterOption('All')).toHaveText(typeFilters.all);
			await expect(calendarPage.getAbsenceTypeFilterOption('Annual leave')).toHaveText(typeFilters.annualLeave);
			await expect(calendarPage.getAbsenceTypeFilterOption('Sickness')).toHaveText(typeFilters.sickness);
			await expect(calendarPage.getAbsenceTypeFilterOption('Lateness')).toHaveText(typeFilters.lateness);
			await expect(calendarPage.getAbsenceTypeFilterOption('TOIL')).toHaveText(typeFilters.toil);
			await expect(calendarPage.getAbsenceTypeFilterOption('Other')).toHaveText(typeFilters.other);
		});
	});
});
