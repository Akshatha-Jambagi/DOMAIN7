import type { Locator, Page } from '@playwright/test';
import { BasePage } from 'pages/components/basePage';
import { fillAndBlur } from 'pages/components/formInputs';
import { toast } from 'pages/components/toast';
import { toDatePickerParts } from 'utils/dates';

export type AbsenceViewOption = 'Month view' | 'Month timeline view' | 'Week timeline view' | 'List view';
export type AbsenceTypeFilter = 'All' | 'Annual leave' | 'Sickness' | 'Lateness' | 'TOIL' | 'Other';

export type CalendarTabName = 'Calendar' | 'Pending requests' | 'Mandatory leave';

const ABSENCE_TYPE_FILTER_IDS: Record<AbsenceTypeFilter, string> = {
	All: 'all',
	'Annual leave': 'annual-leave',
	Sickness: 'sickness',
	Lateness: 'lateness',
	TOIL: 'toil',
	Other: 'other',
};

export class CalendarPage extends BasePage {
	readonly pageHeading: Locator;
	readonly monthYearHeading: Locator;
	readonly monthDropdown: Locator;
	readonly yearDropdown: Locator;
	readonly selectedMonth: Locator;
	readonly selectedYear: Locator;
	readonly todayButton: Locator;
	readonly filterAbsencesButton: Locator;
	readonly previousMonthButton: Locator;
	readonly nextMonthButton: Locator;
	readonly absenceViewMenuButton: Locator;
	readonly absenceViewNav: Locator;
	readonly selectedViewLabel: Locator;
	readonly gridDayCells: Locator;
	readonly mandatoryLeaveAddButton: Locator;
	readonly mandatoryLeaveDescription: Locator;
	readonly teamsSearchTextbox: Locator;
	readonly allTeamsButton: Locator;
	readonly myTeamsButton: Locator;
	readonly dateRangeTextbox: Locator;
	readonly dayDetailPanel: Locator;
	readonly pendingRequestCards: Locator;
	readonly pendingRequestsPerPageSelect: Locator;

	// Mandatory leave tab: the add mandatory leave form (three screens in one dialog) and the delete dialog
	readonly mandatoryLeaveDialog: Locator;
	readonly mandatoryLeaveNameInput: Locator;
	readonly mandatoryLeaveDatesInput: Locator;
	readonly datePickerPreviousMonthButton: Locator;
	readonly dontAssignToNewEmployeesRadio: Locator;
	readonly assignEmployeesButton: Locator;
	readonly employeeSearchInput: Locator;
	readonly saveMandatoryLeaveButton: Locator;
	readonly mandatoryLeaveAddedMessage: Locator;
	readonly deletePermanentlyButton: Locator;
	readonly mandatoryLeaveDeletedToast: Locator;

	constructor(page: Page) {
		super(page);

		this.pageHeading = page.getByRole('heading', { name: 'Calendar', level: 1 });
		this.monthYearHeading = page.getByTestId('calendar-heading');
		this.monthDropdown = page.getByRole('main').getByRole('combobox').nth(0);
		this.yearDropdown = page.getByRole('main').getByRole('combobox').nth(1);
		// The month and year the selects show, e.g. "December" and "2027"
		this.selectedMonth = this.monthDropdown.locator('option:checked');
		this.selectedYear = this.yearDropdown.locator('option:checked');
		this.todayButton = page.getByRole('button', { name: 'Today', exact: true });
		this.filterAbsencesButton = page.getByRole('button', { name: 'Filter absences' });
		this.previousMonthButton = page
			.getByTestId('bottomNavButtonContainer')
			.getByRole('button', { name: 'Previous month' });
		this.nextMonthButton = page.getByTestId('bottomNavButtonContainer').getByRole('button', { name: 'Next month' });
		// The view menu is named after the current view, e.g. "Open Calendar view: Month view menu" and, once open,
		// a "Calendar view: Month view" navigation
		this.absenceViewMenuButton = page.getByRole('button', { name: /^(Open|Close) Calendar view: .+ menu$/ });
		this.absenceViewNav = page.getByRole('navigation', { name: /^Calendar view: / });
		// The menu button's text: the current view's name, e.g. "Month timeline"
		this.selectedViewLabel = page.getByTestId('change-view-dropdown');
		this.gridDayCells = page.getByTestId('gridblock');
		this.mandatoryLeaveAddButton = page.getByRole('button', { name: 'Add mandatory leave' });
		// The paragraph above the list of leaves (LeaveTable); it has no test id
		this.mandatoryLeaveDescription = page.getByText(/^Dates your employees have to take as leave/);
		this.teamsSearchTextbox = page.getByPlaceholder('Teams');
		this.allTeamsButton = page.getByRole('button', { name: 'All teams' });
		this.myTeamsButton = page.getByRole('button', { name: 'My team(s)' });
		// Shown in week timeline and list views. "Select date range" is the input's placeholder; it has no label.
		this.dateRangeTextbox = page.getByPlaceholder('Select date range');
		// The details under a day in month view, open while that day is selected (AbsenceList)
		this.dayDetailPanel = page.getByTestId('absence-list');
		// The cards have no test id, only the absence's id in data-e2e-absenceid
		this.pendingRequestCards = page.locator('[data-e2e-absenceid]');
		// Only shown when there are more than 10 pending requests
		this.pendingRequestsPerPageSelect = page.getByTestId('requests-pagination-per-page-select');

		// The mandatory leave form and its rows only have data-e2e attributes, not test ids, so these are role, label
		// and placeholder locators, scoped to the dialog.
		this.mandatoryLeaveDialog = page.getByRole('dialog');
		this.mandatoryLeaveNameInput = this.mandatoryLeaveDialog.getByLabel('Name of mandatory leave');
		this.mandatoryLeaveDatesInput = this.mandatoryLeaveDialog.getByPlaceholder('Select date range');
		// Part of the date picker's calendar, which opens over the rows below the dates while the dates box has focus
		this.datePickerPreviousMonthButton = this.mandatoryLeaveDialog.getByRole('button', { name: 'previous month' });
		// "Automatically assign to new employees" and "Deduct from annual leave entitlement" both have Yes and No radios
		// with no other name. The assign row comes first, so its No is the first.
		this.dontAssignToNewEmployeesRadio = this.mandatoryLeaveDialog.getByRole('radio', { name: 'No' }).first();
		this.assignEmployeesButton = this.mandatoryLeaveDialog.getByRole('button', { name: 'Assign employees' });
		this.employeeSearchInput = this.mandatoryLeaveDialog.getByPlaceholder('Enter name');
		// "Save (n)", where n is the number of employees picked
		this.saveMandatoryLeaveButton = this.mandatoryLeaveDialog.getByRole('button', { name: /^Save \(\d+\)$/ });
		this.mandatoryLeaveAddedMessage = this.mandatoryLeaveDialog.getByText(/has been added for/);
		this.deletePermanentlyButton = this.mandatoryLeaveDialog.getByRole('button', { name: 'Delete permanently' });
		this.mandatoryLeaveDeletedToast = toast(page, 'Mandatory leave deleted');
	}

	/** One of the calendar's tabs. Pending requests carries a count badge in its name, so it's matched by its start. */
	getTab(name: CalendarTabName): Locator {
		return this.page.getByRole('tab', { name: new RegExp(`^${name}`) });
	}

	async openTab(name: CalendarTabName): Promise<void> {
		await this.getTab(name).click();
	}

	async gotoMandatoryLeave(): Promise<void> {
		await this.page.goto('/calendar/mandatory-days');
	}

	/**
	 * Opens Pending requests: every request the owner can approve, 10 a page. Tests leave requests pending (the manager
	 * dashboard test leaves two a run), so they build up over a --repeat-each run in one company. "Date raised (Newest
	 * first)" sorts by day only and lists a day's requests oldest first, so once 10 were raised today a new one is on a
	 * later page (25 Nov soak). Showing 100 a page keeps every request raised today on the first page.
	 */
	async gotoPendingRequestsNewestFirst(): Promise<void> {
		await this.page.goto('/calendar/pending');
		await this.page.getByLabel('Sort by:').selectOption('RequestedLocalDate-false');
		// The page size select renders with the list, so it's only checked once the list has loaded
		await this.pendingRequestCards.first().waitFor();
		if (await this.pendingRequestsPerPageSelect.isVisible()) {
			await this.pendingRequestsPerPageSelect.selectOption('100');
		}
	}

	/** A pending request's card, found by the employee's name. Its buttons and status have test ids. */
	getPendingRequestCard(employeeName: string): Locator {
		return this.pendingRequestCards.filter({ hasText: employeeName });
	}

	/**
	 * Approves the request and waits for the server to answer. The card's "Approved" label isn't waited for: the list
	 * can refresh straight away and drop the card, which is no longer pending.
	 */
	async approveRequest(employeeName: string): Promise<void> {
		const approved = this.waitForDecision('approve');
		await this.getPendingRequestCard(employeeName).getByTestId('approve-btn').click();
		await approved;
	}

	/** Declines the request with a reason and waits for the server to answer, as approveRequest does */
	async declineRequest(employeeName: string, reason: string): Promise<void> {
		const card = this.getPendingRequestCard(employeeName);
		await card.getByTestId('decline-btn').click();
		await card.getByTestId('decline-reason').fill(reason);
		const declined = this.waitForDecision('decline');
		await card.getByTestId('decline-send-btn').click();
		await declined;
	}

	/**
	 * Approves an overtime request: Review opens the "Overtime reward" form on the card, which keeps the requested length.
	 * reward is the radio's label, "TOIL" or "Payable". payRate is the "Pay rate" option's value, e.g. "1.5" for time and
	 * a half; without one, payable overtime keeps the standard rate. Waits for …/overtime/employee/{id}/logged/{id}/approve
	 * to answer; the card's "Approved" label isn't waited for, as with approveRequest.
	 */
	async approveOvertimeRequest(employeeName: string, reward: 'TOIL' | 'Payable', payRate?: string): Promise<void> {
		const card = this.getPendingRequestCard(employeeName);
		await card.getByTestId('review-btn').click();
		await card.getByRole('radio', { name: reward, exact: true }).click();
		if (payRate) {
			await card.getByLabel('Pay rate').selectOption(payRate);
		}
		const approved = this.page.waitForResponse((response) =>
			/\/overtime\/employee\/[^/]+\/logged\/[^/]+\/approve$/.test(new URL(response.url()).pathname)
		);
		await card.getByRole('button', { name: 'Approve', exact: true }).click();
		await approved;
	}

	/** The app's request that saves the decision: …/absence/employee/{id}/holiday/{holidayId}/approve or /decline */
	private waitForDecision(decision: 'approve' | 'decline') {
		return this.page.waitForResponse((response) =>
			new RegExp(`/absence/employee/[^/]+/holiday/[^/]+/${decision}$`).test(new URL(response.url()).pathname)
		);
	}

	/** A mandatory leave in the list, by its name, which is the button that expands its details */
	getMandatoryLeave(name: string): Locator {
		return this.page.getByRole('button', { name, exact: true });
	}

	/**
	 * A mandatory leave's delete button. A leave has no buttons while it's being applied to its employees, so this only
	 * shows once that has finished.
	 */
	getMandatoryLeaveDeleteButton(name: string): Locator {
		return this.page.getByRole('button', { name: `delete ${name}`, exact: true });
	}

	/** One employee in the Assign employees screen, found by searching their name */
	getEmployeeToAssign(employeeName: string): Locator {
		return this.mandatoryLeaveDialog.getByRole('button', { name: employeeName });
	}

	async openAddMandatoryLeave(): Promise<void> {
		await this.mandatoryLeaveAddButton.click();
	}

	/** The first screen: a name and a date range, typed as the picker accepts it, e.g. "02/12/2026 - 02/12/2026" */
	async enterMandatoryLeaveDetails(name: string, dateRange: string): Promise<void> {
		await this.mandatoryLeaveNameInput.fill(name);
		// Typing leaves the date picker's calendar open over the radios below, so tab out and wait for it to close
		await fillAndBlur(this.mandatoryLeaveDatesInput, dateRange);
		await this.datePickerPreviousMonthButton.waitFor({ state: 'hidden' });
	}

	async dontAssignToNewEmployees(): Promise<void> {
		await this.dontAssignToNewEmployeesRadio.check();
	}

	async continueToAssignEmployees(): Promise<void> {
		await this.assignEmployeesButton.click();
	}

	/** Searches the Assign employees screen for the employee, then picks them */
	async pickEmployee(employeeName: string): Promise<void> {
		await this.employeeSearchInput.fill(employeeName);
		await this.getEmployeeToAssign(employeeName).click();
	}

	/** Saves the leave and waits for the "has been added for" message */
	async saveMandatoryLeave(): Promise<void> {
		await this.saveMandatoryLeaveButton.click();
		await this.mandatoryLeaveAddedMessage.waitFor();
	}

	/** Deletes the leave and waits for the "Mandatory leave deleted" toast */
	async deleteMandatoryLeave(name: string): Promise<void> {
		await this.getMandatoryLeaveDeleteButton(name).click();
		await this.deletePermanentlyButton.click();
		await this.mandatoryLeaveDeletedToast.waitFor();
	}

	getLegendItem(label: string): Locator {
		// The legend renders a duplicate for the responsive mobile layout; .first() picks the visible one.
		return this.page.getByText(label, { exact: true }).first();
	}

	getViewMenuOption(name: AbsenceViewOption): Locator {
		return this.absenceViewNav.getByRole('button', { name, exact: true });
	}

	// Only unique for days 8–21: lower and higher day numbers can also appear as overflow days from the neighbouring months
	getDayCell(dayOfMonth: number): Locator {
		return this.gridDayCells.filter({ has: this.page.getByText(String(dayOfMonth), { exact: true }) });
	}

	// One employee's absence card in the day detail list (AbsenceCard, wrapped in data-testid="absence-wrapper")
	getAbsenceEntry(employeeName: string): Locator {
		return this.dayDetailPanel
			.getByTestId('absence-wrapper')
			.filter({ has: this.page.getByRole('link', { name: employeeName, exact: true }) });
	}

	getDayDetailHeading(name: string | RegExp): Locator {
		return this.dayDetailPanel.getByRole('heading', { name, level: 3 });
	}

	/** The day details' All, Short-term absences and Long-term absences buttons, named with their counts, e.g. "All (2)" */
	getDayDetailSubTab(name: string | RegExp): Locator {
		return this.dayDetailPanel.getByRole('button', { name });
	}

	/** An absence card's Notes button, which only shows when the absence has notes */
	getAbsenceEntryNotesButton(employeeName: string): Locator {
		return this.getAbsenceEntry(employeeName).getByRole('button', { name: 'Notes', exact: true });
	}

	getAbsenceTypeFilterOption(type: AbsenceTypeFilter): Locator {
		return this.page.locator(`label[for="${ABSENCE_TYPE_FILTER_IDS[type]}"]`);
	}

	async goToNextMonth(): Promise<void> {
		await this.nextMonthButton.click();
	}

	async goToPreviousMonth(): Promise<void> {
		await this.previousMonthButton.click();
	}

	async goToToday(): Promise<void> {
		await this.todayButton.click();
	}

	/** Shows the month the date is in, with the month and year selects */
	async goToMonth(date: Date): Promise<void> {
		const { month, year } = toDatePickerParts(date);
		await this.selectMonthAndYear(month, year);
	}

	/** Opens a day's details in month view; clicking an open day again closes them. The day must be the 8th–21st. */
	async openDay(date: Date): Promise<void> {
		await this.getDayCell(date.getDate()).click();
	}

	/** Shows only the open day's short-term absences (28 days or fewer) */
	async showShortTermAbsences(): Promise<void> {
		await this.getDayDetailSubTab(/^Short-term absences \(/).click();
	}

	/** Shows the notes on an employee's absence card in the open day's details */
	async openNotes(employeeName: string): Promise<void> {
		await this.getAbsenceEntryNotesButton(employeeName).click();
	}

	/** Follows the employee's name on their absence card to their profile */
	async openEmployeeFromEntry(employeeName: string): Promise<void> {
		await this.getAbsenceEntry(employeeName).getByRole('link', { name: employeeName, exact: true }).click();
	}

	async openAbsenceFilters(): Promise<void> {
		await this.filterAbsencesButton.click();
	}

	/** In the open Filter absences panel, shows only one absence type on the calendar */
	async filterByAbsenceType(type: AbsenceTypeFilter): Promise<void> {
		await this.getAbsenceTypeFilterOption(type).click();
	}

	async openAbsenceViewMenu(): Promise<void> {
		await this.absenceViewMenuButton.click();
	}

	async selectAbsenceView(name: AbsenceViewOption): Promise<void> {
		await this.openAbsenceViewMenu();
		await this.getViewMenuOption(name).click();
	}

	async selectMonthAndYear(month: string, year: string): Promise<void> {
		await this.monthDropdown.selectOption(month);
		await this.yearDropdown.selectOption(year);
	}
}
