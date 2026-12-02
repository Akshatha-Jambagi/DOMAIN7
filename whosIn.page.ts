import type { Locator, Page, Response } from '@playwright/test';
import { BasePage } from 'pages/components/basePage';
import { fillAndBlur } from 'pages/components/formInputs';

export class WhosInPage extends BasePage {
	readonly clockInModal: Locator;
	readonly clockInModalLocationCombobox: Locator;
	readonly clockInModalConfirmButton: Locator;
	readonly clockOutModal: Locator;
	readonly clockOutModalConfirmButton: Locator;
	// Clock-in History, and its "Edit time entry" side drawer for one clocking
	readonly editTimeEntryForm: Locator;
	readonly clockInTimeInput: Locator;
	readonly addBreakButton: Locator;
	readonly firstBreakStartInput: Locator;
	readonly firstBreakEndInput: Locator;
	readonly removeFirstBreakButton: Locator;
	readonly updateTimeEntryButton: Locator;
	// Clock-in History's preset date range menu (a ContextMenu named "Preset date ranges") and its "Last 7 days" option
	readonly historyDateRangeMenuButton: Locator;
	readonly historyLast7DaysOption: Locator;

	constructor(page: Page) {
		super(page);

		this.clockInModal = page.getByRole('dialog').filter({ hasText: 'Clock in an employee' });
		this.clockInModalLocationCombobox = this.clockInModal.getByRole('textbox', { name: 'Select a location' });
		this.clockInModalConfirmButton = this.clockInModal.getByRole('button', { name: 'Clock in' });
		this.clockOutModal = page.getByRole('dialog').filter({ hasText: 'Clock out an employee' });
		this.clockOutModalConfirmButton = this.clockOutModal.getByRole('button', { name: 'Confirm' });
		// The form inside the "Edit time entry" drawer. The drawer itself has no test id: the page passes
		// data-testid="edit-clocking-sidedraw", but the SideDraw component only accepts a testId prop, so it never renders.
		this.editTimeEntryForm = page.getByTestId('manual-clocking-form');
		// The clock in and clock out inputs share their test ids, so the clock in one is found by its "Clock in" label
		this.clockInTimeInput = this.editTimeEntryForm
			.getByTestId('clocking-time-inputs')
			.filter({ hasText: 'Clock in' })
			.getByTestId('time-picker');
		this.addBreakButton = this.editTimeEntryForm.getByTestId('add-break-btn');
		// A break's time pickers have no test id, name or label. Each break shows a start then an end picker, so with
		// one break in the list nth(0) is its start time and nth(1) its end time.
		const breakTimeInputs = this.editTimeEntryForm.getByTestId('breaks-list').getByPlaceholder('hh:mm');
		this.firstBreakStartInput = breakTimeInputs.nth(0);
		this.firstBreakEndInput = breakTimeInputs.nth(1);
		this.removeFirstBreakButton = this.editTimeEntryForm.getByRole('button', { name: 'Remove break 1' });
		// "Update & Approve" for an admin editing an employee's clocking
		this.updateTimeEntryButton = this.editTimeEntryForm.getByTestId('submit-btn');
		this.historyDateRangeMenuButton = page.getByRole('button', { name: 'Open Preset date ranges menu' });
		// The menu's options aren't buttons or menu items, just clickable text in its "Preset date ranges" navigation
		this.historyLast7DaysOption = page
			.getByRole('navigation', { name: 'Preset date ranges' })
			.getByText('Last 7 days', { exact: true });
	}

	/** The employee's card on Who's in: their name links to their profile, and the card holds their buttons and status */
	getEmployeeRow(employeeName: string): Locator {
		return this.page
			.getByTestId('blipCard')
			.filter({ has: this.page.getByTestId('profile-link').filter({ hasText: employeeName }) });
	}

	getClockInButton(employeeName: string): Locator {
		return this.getEmployeeRow(employeeName).getByRole('button', { name: 'Clock in' });
	}

	getClockOutButton(employeeName: string): Locator {
		return this.getEmployeeRow(employeeName).getByRole('button', { name: 'Clock out' });
	}

	getEmployeeStatusText(employeeName: string): Locator {
		return this.getEmployeeRow(employeeName).getByText(/Not clocked in|\d{2}:\d{2}/);
	}

	getHistoryRow(employeeName: string): Locator {
		return this.page.getByRole('row').filter({ hasText: employeeName });
	}

	/** From anywhere in Time Tracking */
	async openWhosInTab(): Promise<void> {
		await this.page.getByRole('tab', { name: "Who's in", exact: true }).click();
	}

	async openClockInModal(employeeName: string): Promise<void> {
		await this.getClockInButton(employeeName).click();
	}

	async selectClockInLocation(locationName: string): Promise<void> {
		await this.clockInModalLocationCombobox.click();
		await this.clockInModalLocationCombobox.fill(locationName);
		// The checkbox input is visually hidden (zero width); its wrapping label is the clickable target
		await this.clockInModal.getByText(locationName, { exact: true }).click();
	}

	// Returns the clock-in API response, so callers can check the server recorded it
	async confirmClockIn(): Promise<Response> {
		const response = this.page.waitForResponse(
			(res) => res.request().method() === 'POST' && new URL(res.url()).pathname.endsWith('/blip/clocking/clockin')
		);
		await this.clockInModalConfirmButton.click();
		return response;
	}

	async openClockOutModal(employeeName: string): Promise<void> {
		await this.getClockOutButton(employeeName).click();
	}

	// Returns the clock-out API response, so callers can check the server recorded it
	async confirmClockOut(): Promise<Response> {
		const response = this.page.waitForResponse(
			(res) => res.request().method() === 'PATCH' && new URL(res.url()).pathname.endsWith('/clockout')
		);
		await this.clockOutModalConfirmButton.click();
		return response;
	}

	// Who's In doesn't refetch after an admin clocks someone in or out; it waits for a real-time (Pusher) event, which
	// is sometimes late or missed. Reloading shows the state the server actually recorded.
	async reloadWhosIn(): Promise<void> {
		await this.page.reload();
	}

	/**
	 * Loads Clock-in History showing only this employee's clockings, through History's own "?employee=" filter.
	 * Loading it fresh matters: Time Tracking loads its clockings once, so it would otherwise miss one added through the
	 * API or just saved. Showing one employee keeps the test's row on the first page: History lists 10 rows a page,
	 * newest clock-in first, and every test adds a clocking.
	 * Then shows the last 7 days: the default range is this week so far, which on a Monday doesn't include yesterday,
	 * when the tests' clockings are (TimeTrackingHelper.addClockingYesterday).
	 */
	async openClockInHistory(employeeGuid: string): Promise<void> {
		await this.page.goto(`/blip/history?employee=${employeeGuid}`);
		await this.historyDateRangeMenuButton.click();
		await this.historyLast7DaysOption.click();
	}

	/** Opens the "Edit time entry" drawer from the employee's row in Clock-in History */
	async openTimeEntry(employeeName: string): Promise<void> {
		await this.getHistoryRow(employeeName).getByTestId('edit-clocking').click();
	}

	/**
	 * Clicks "Update & Approve" and waits for the drawer to close, which it does once the server has saved. Reloading
	 * any sooner could cancel the save (seen 18 Nov: the clock-in time stayed unchanged).
	 */
	private async saveTimeEntry(): Promise<void> {
		await this.updateTimeEntryButton.click();
		await this.editTimeEntryForm.waitFor({ state: 'hidden' });
	}

	// The time picker keeps a typed time only once the field loses focus, hence fillAndBlur
	async changeClockInTime(time: string): Promise<void> {
		await fillAndBlur(this.clockInTimeInput, time);
		await this.saveTimeEntry();
	}

	async addBreak(start: string, end: string): Promise<void> {
		await this.addBreakButton.click();
		await fillAndBlur(this.firstBreakStartInput, start);
		await fillAndBlur(this.firstBreakEndInput, end);
		await this.saveTimeEntry();
	}

	async changeFirstBreakEndTime(time: string): Promise<void> {
		await fillAndBlur(this.firstBreakEndInput, time);
		await this.saveTimeEntry();
	}

	/**
	 * For an admin, Remove takes the break off the form and queues its deletion, without a confirmation. The deletion
	 * is only saved by "Update & Approve". (Employees get a confirmation modal instead.)
	 */
	async deleteFirstBreak(): Promise<void> {
		await this.removeFirstBreakButton.click();
		await this.saveTimeEntry();
	}
}
