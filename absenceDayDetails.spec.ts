import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { CalendarPage } from 'pages/calendar.page';
import { EmployeeProfilePage } from 'pages/employeeProfile.page';
import { SicknessHelper } from 'helpers/sicknessHelper';
import { absenceDayDetailsData } from './data/absenceDayDetails.data';

const { calendarNavLink, emptyDay, sicknessDay, absenceType, noteText, calendarUrl, employeeProfileUrl } =
	absenceDayDetailsData;

test.describe('Absence Day Details', { tag: Tags.Regression }, () => {
	let calendarPage: CalendarPage;

	test.beforeEach(async ({ page, loginAsAdmin }) => {
		calendarPage = new CalendarPage(page);

		await loginAsAdmin.navigateViaMainNav(calendarNavLink);
	});

	// Not the first empty day of this month: another test running in parallel could add an absence there. The day is
	// a Sunday in December next year, a month no test books absences in.
	test('Opening a day with no absences shows an empty state, and opening it again closes it', async () => {
		await test.step('go to December next year', async () => {
			await calendarPage.goToMonth(emptyDay.date);

			await expect(calendarPage.monthYearHeading).toHaveText(emptyDay.monthHeading);
		});

		await test.step('the open day shows no absences', async () => {
			await calendarPage.openDay(emptyDay.date);

			await expect(calendarPage.getDayDetailHeading(emptyDay.dayHeading)).toBeVisible();
			await expect(calendarPage.getDayDetailSubTab(emptyDay.allTab)).toBeVisible();
			await expect(calendarPage.getDayDetailSubTab(emptyDay.shortTermTab)).toBeDisabled();
			await expect(calendarPage.getDayDetailSubTab(emptyDay.longTermTab)).toBeDisabled();
			await expect(calendarPage.dayDetailPanel).toContainText(emptyDay.noAbsencesMessage);
		});

		await test.step('opening the day again closes its details', async () => {
			await calendarPage.openDay(emptyDay.date);

			await expect(calendarPage.dayDetailPanel).toBeHidden();
		});
	});
});

// Each test seeds a sickness for its own fresh employee on a known day, so other absences in the shared company don't
// matter
test.describe('Absence Day Details with a seeded sickness', { tag: Tags.Smoke }, () => {
	let calendarPage: CalendarPage;
	let sicknessHelper: SicknessHelper;
	let sicknessGuid: string;

	test.beforeEach(async ({ page, company, loginAsAdmin, hoursEmployee }) => {
		calendarPage = new CalendarPage(page);
		sicknessHelper = new SicknessHelper(company);

		sicknessGuid = await sicknessHelper.createSingleDaySickness(hoursEmployee.guid, sicknessDay.date, noteText);

		await loginAsAdmin.navigateViaMainNav(calendarNavLink);
		await calendarPage.goToMonth(sicknessDay.date);
		await expect(calendarPage.monthYearHeading).toHaveText(sicknessDay.monthHeading);
	});

	test.afterEach(async ({ hoursEmployee }) => {
		await sicknessHelper.deleteSickness(hoursEmployee.guid, sicknessGuid);
	});

	test('Opening a day with a sickness shows its entry, notes and a link to the employee', async ({
		page,
		hoursEmployee,
	}) => {
		const employeeEntry = calendarPage.getAbsenceEntry(hoursEmployee.name);

		await test.step('the open day lists the sickness', async () => {
			await calendarPage.openDay(sicknessDay.date);

			await expect(calendarPage.getDayDetailHeading(sicknessDay.dayHeading)).toBeVisible();
			await expect(calendarPage.getDayDetailSubTab(sicknessDay.allTab)).toBeVisible();
			await expect(employeeEntry).toBeVisible();
			await expect(employeeEntry).toContainText(absenceType);
		});

		await test.step('short-term absences still list the one-day sickness', async () => {
			await calendarPage.showShortTermAbsences();

			await expect(employeeEntry).toBeVisible();
		});

		// Scoped to this employee's card, since other absences on the same day may also have notes
		await test.step('Notes shows the sickness notes without leaving the calendar', async () => {
			await calendarPage.openNotes(hoursEmployee.name);

			await expect(employeeEntry).toContainText(noteText);
			await expect(page).toHaveURL(calendarUrl);
		});

		await test.step("the employee's name opens their profile", async () => {
			await calendarPage.openEmployeeFromEntry(hoursEmployee.name);

			await expect(page).toHaveURL(employeeProfileUrl);
			await expect(new EmployeeProfilePage(page).employeeFullName).toHaveText(hoursEmployee.name);
		});
	});

	// Only the seeded sickness is used: the filter disables any absence type with no absences that month, and which other
	// types have absences depends on what other tests have added to the shared company
	test('Filtering by sickness keeps the seeded sickness on the calendar', async ({ hoursEmployee }) => {
		const employeeEntry = calendarPage.getAbsenceEntry(hoursEmployee.name);

		await test.step('the sickness filter counts the sickness', async () => {
			await calendarPage.openAbsenceFilters();

			await expect(calendarPage.getAbsenceTypeFilterOption(absenceType)).toContainText(
				sicknessDay.sicknessFilterOption
			);
		});

		await test.step('filtered to sickness, the open day still lists it', async () => {
			await calendarPage.filterByAbsenceType(absenceType);
			await calendarPage.openDay(sicknessDay.date);

			await expect(employeeEntry).toBeVisible();
			await expect(employeeEntry).toContainText(absenceType);
		});
	});
});
