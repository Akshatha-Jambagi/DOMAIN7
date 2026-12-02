import { Page } from '@playwright/test';
import type { Locator } from '@playwright/test';
import { fillAndBlur } from 'pages/components/formInputs';

/** Overtime as the Log overtime form takes it: times as HH:mm, and the reward as "Payable" or "TOIL" */
export type OvertimeEntry = {
	startTime: string;
	endTime: string;
	hours: string;
	minutes: string;
	notes: string;
	reward: string;
};

/** TOIL taken on one day: the date as dd/MM/yyyy, times as HH:mm, and the amount taken from the balance */
export type ToilBooking = { date: string; startTime: string; endTime: string; hours: string; minutes: string };

/**
 * The employee profile's Overtime tab, with the Log overtime form and the TOIL page it links to. Reached through
 * EmployeeProfilePage, which opens the tab.
 */
export class OvertimeTab {
	readonly page: Page;

	readonly logOvertimeLink: Locator;
	readonly overtimeLoggedText: Locator;
	readonly overtimeAddedDialog: Locator;
	readonly useTOILLink: Locator;
	readonly toilPageHeading: Locator;
	readonly backToProfileFromTOILLink: Locator;
	// The TOIL box's "TOIL balance", e.g. "2h 0m". The box has no test ids, so the figure is found from its label, as
	// "Overtime logged" is.
	readonly toilBalanceText: Locator;
	// Editing approved overtime: the hours can be changed in place; only the reward (TOIL or Payable) can't
	readonly overtimeHoursInput: Locator;
	readonly updateOvertimeButton: Locator;
	readonly cancelOvertimeDialog: Locator;
	// The TOIL page's form, as an admin sees it for someone else: start, end, amount taken, then "Add absence"
	readonly toilStartDateInput: Locator;
	readonly toilStartTimeInput: Locator;
	readonly toilEndDateInput: Locator;
	readonly toilEndTimeInput: Locator;
	readonly toilDatePickerPreviousMonthButton: Locator;
	readonly toilHoursTakenInput: Locator;
	readonly toilMinutesTakenInput: Locator;
	readonly addToilAbsenceButton: Locator;
	readonly toilAbsenceAddedMessage: Locator;

	constructor(page: Page) {
		this.page = page;

		this.logOvertimeLink = page.getByRole('link', { name: 'Log overtime' });
		this.overtimeLoggedText = page
			.getByText('Overtime logged')
			.locator('..')
			.getByText(/^\d+h \d+m$/);
		this.overtimeAddedDialog = page.getByRole('dialog').filter({ hasText: 'Overtime added' });
		this.useTOILLink = page.getByRole('link', { name: /use TOIL|TOIL balance/i });
		this.toilPageHeading = page.getByRole('heading', { name: /Add time off in lieu for/ });
		this.backToProfileFromTOILLink = page.getByRole('link').filter({ hasText: 'Back to profile' });
		this.toilBalanceText = page
			.getByText('TOIL balance', { exact: true })
			.locator('..')
			.getByText(/^\d+h \d+m$/);
		this.overtimeHoursInput = page.getByRole('spinbutton', { name: 'Enter hours' });
		this.updateOvertimeButton = page.getByRole('button', { name: 'Update overtime' });
		this.cancelOvertimeDialog = page.getByRole('dialog').filter({ hasText: 'Cancel overtime' });

		// The start and end rows are wrapped in test ids; their date and time inputs have no ids of their own. The date
		// picker also puts its placeholder on a wrapper div, so these match the textbox role and its accessible name.
		this.toilStartDateInput = page.getByTestId('toilStartDate').getByRole('textbox', { name: 'Select Date' });
		this.toilStartTimeInput = page
			.getByTestId('startTimePicker')
			.getByRole('textbox', { name: 'Open time picker' });
		this.toilEndDateInput = page.getByTestId('toilEndDate').getByRole('textbox', { name: 'Select Date' });
		this.toilEndTimeInput = page.getByTestId('endTimePicker').getByRole('textbox', { name: 'Open time picker' });
		// Part of a date picker's calendar, which opens over the rows below while its date box has focus
		this.toilDatePickerPreviousMonthButton = page.getByRole('button', { name: 'previous month' });
		// "Amount of TOIL taken"
		this.toilHoursTakenInput = page.getByRole('spinbutton', { name: 'Enter hours' });
		this.toilMinutesTakenInput = page.getByRole('spinbutton', { name: 'Enter minutes' });
		this.addToilAbsenceButton = page.getByRole('button', { name: 'Add absence' });
		// Shown when the TOIL was approved straight away; a request waiting for approval says something else
		this.toilAbsenceAddedMessage = page.getByText(/You have added a TOIL absence/);
	}

	/** Books TOIL on one day, e.g. "02/12/2026" from "09:00" to "11:00", taking the given amount from the balance */
	async bookToil(booking: ToilBooking): Promise<void> {
		await this.enterToilDate(this.toilStartDateInput, booking.date);
		await this.enterToilDate(this.toilEndDateInput, booking.date);
		await fillAndBlur(this.toilStartTimeInput, booking.startTime);
		await fillAndBlur(this.toilEndTimeInput, booking.endTime);
		await this.toilHoursTakenInput.fill(booking.hours);
		await this.toilMinutesTakenInput.fill(booking.minutes);
		await this.addToilAbsenceButton.click();
	}

	/** Types a date, then tabs out and waits for the picker's calendar to close, so it doesn't cover the next field */
	private async enterToilDate(dateInput: Locator, date: string): Promise<void> {
		await fillAndBlur(dateInput, date);
		await this.toilDatePickerPreviousMonthButton.waitFor({ state: 'hidden' });
	}

	/** An overtime entry in the tab's list, found by its notes; the tests give each one unique notes */
	getOvertimeEntry(notes: string): Locator {
		return this.page.getByRole('listitem').filter({ hasText: notes });
	}

	/** Opens the overtime for editing, changes its hours and saves ("Update overtime"); it stays approved */
	async changeOvertimeHours(notes: string, hours: string): Promise<void> {
		await this.getOvertimeEntry(notes).getByRole('button', { name: 'Edit overtime absence' }).click();
		await this.overtimeHoursInput.fill(hours);
		await this.updateOvertimeButton.click();
	}

	/** Cancels the overtime from its trash button; a reason is required */
	async cancelOvertime(notes: string, reason: string): Promise<void> {
		await this.getOvertimeEntry(notes).getByRole('button', { name: 'Cancel overtime' }).click();
		await this.cancelOvertimeDialog.getByRole('textbox', { name: 'Reason' }).fill(reason);
		await this.cancelOvertimeDialog.getByRole('button', { name: 'Cancel overtime' }).click();
	}

	async navigateToLogOvertime(): Promise<void> {
		await this.logOvertimeLink.click();
	}

	/** Fills in and submits the Log overtime form */
	async logOvertime(overtime: OvertimeEntry): Promise<void> {
		await this.page.getByRole('radio', { name: overtime.reward, exact: true }).click();
		await this.page.getByTestId('from-time-picker').fill(overtime.startTime);
		await this.page.getByTestId('to-time-picker').fill(overtime.endTime);
		await this.page.getByRole('spinbutton', { name: 'Enter hours' }).fill(overtime.hours);
		await this.page.getByRole('spinbutton', { name: 'Enter minutes' }).fill(overtime.minutes);
		await this.page.getByRole('textbox', { name: 'Notes' }).fill(overtime.notes);
		await this.page.getByRole('button', { name: 'Log overtime' }).click();
	}

	async returnToProfileFromOvertimeConfirmation(): Promise<void> {
		await this.overtimeAddedDialog.getByRole('link', { name: 'Back to profile' }).click();
	}

	// Use TOIL (P1)
	async clickUseTOILLink(): Promise<void> {
		await this.useTOILLink.click();
	}
}
