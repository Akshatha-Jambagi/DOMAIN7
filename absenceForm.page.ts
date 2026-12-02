import type { Locator, Page } from '@playwright/test';
import { BasePage } from 'pages/components/basePage';
import { fillAndBlur } from 'pages/components/formInputs';

/** A full-day absence as the add forms take it: dates as typed (dd/MM/yyyy) */
export type AbsenceEntry = {
	startDate: string;
	endDate: string;
	description: string;
};

/** A lateness: the day as typed (dd/MM/yyyy), and how late as hours and minutes */
export type LatenessEntry = {
	date: string;
	hours: string;
	minutes: string;
	description: string;
};

/**
 * The add and edit forms for annual leave, lateness and other absence, and the confirmation screen they all end on.
 * Opened from the profile's Absence tab. Sickness has a form of its own (SicknessFormPage).
 */
export class AbsenceFormPage extends BasePage {
	readonly annualLeaveFormHeading: Locator;
	readonly latenessFormHeading: Locator;
	readonly otherAbsenceFormHeading: Locator;
	// The page the "Add time off" links open, before an employee or type is chosen

	readonly absenceTypeSelect: Locator;
	readonly absenceStartDate: Locator;
	readonly absenceEndDate: Locator;
	readonly absenceStartTime: Locator;
	readonly absenceEndTime: Locator;
	readonly descriptionTextarea: Locator;
	readonly absenceSummary: Locator;
	readonly addAbsenceButton: Locator;

	readonly latenessDateInput: Locator;
	readonly latenessHoursInput: Locator;
	readonly latenessMinutesInput: Locator;

	readonly updateAbsenceButton: Locator;

	// The confirmation screen
	readonly annualLeaveUpdatedHeading: Locator;
	readonly confirmationMessage: Locator;
	readonly backToProfileLink: Locator;

	constructor(page: Page) {
		super(page);

		this.annualLeaveFormHeading = page.getByRole('heading', { name: /Add annual leave for/ });
		this.latenessFormHeading = page.getByRole('heading', { name: /Add lateness for/ });
		this.otherAbsenceFormHeading = page.getByRole('heading', { name: /Add other absence for/ });

		// Labelled by the "Absence type" text beside it (aria-labelledby); no test id
		this.absenceTypeSelect = page.getByRole('combobox', { name: 'Absence type' });
		this.absenceStartDate = page.getByRole('textbox', { name: 'Date picker - start date' });
		this.absenceEndDate = page.getByRole('textbox', { name: 'Date picker - end date' });
		// Hours employees only, once the date is a working day. Both time inputs share the test id "time-picker"; only
		// their data-e2e tells start from end.
		this.absenceStartTime = page.getByTestId('time-picker').and(page.locator('[data-e2e="startDate-time"]'));
		this.absenceEndTime = page.getByTestId('time-picker').and(page.locator('[data-e2e="endDate-time"]'));
		this.descriptionTextarea = page.locator('textarea[name="description"]');
		// "<name> will be off from <date, time> until <date, time> and <duration> will be deducted from their entitlement."
		this.absenceSummary = page.getByTestId('absence-summary');
		this.addAbsenceButton = page.getByRole('button', { name: 'Add absence' });

		this.latenessDateInput = page.getByRole('textbox', { name: 'dd/mm/yyyy' });
		this.latenessHoursInput = page.getByRole('spinbutton', { name: 'Enter hours' });
		this.latenessMinutesInput = page.getByRole('spinbutton', { name: 'Enter minutes' });

		// The submit button and the updated heading have no test id (the button only has data-e2e), so they use role
		// locators until ids are added to the app.
		this.updateAbsenceButton = page.getByRole('button', { name: 'Update absence' });

		this.annualLeaveUpdatedHeading = page.getByRole('heading', { name: /Annual leave updated for/ });
		this.confirmationMessage = page.getByTestId('confirmation-message');
		this.backToProfileLink = page.getByRole('link', { name: 'Back to profile' });
	}

	/** Chooses the absence type by its API key, e.g. "unpaid-leave", which is each option's value in every region */
	async chooseAbsenceType(absenceTypeKey: string): Promise<void> {
		await this.absenceTypeSelect.selectOption(absenceTypeKey);
	}

	/** Fills in and adds an annual leave or other absence */
	async addAbsence({ startDate, endDate, description }: AbsenceEntry): Promise<void> {
		await this.absenceStartDate.fill(startDate);
		await this.absenceEndDate.fill(endDate);
		await this.descriptionTextarea.fill(description);
		await this.addAbsenceButton.click();
		// The confirmation is built from the saved absence, so it shows once the save has finished
		await this.confirmationMessage.waitFor();
	}

	async addLateness({ date, hours, minutes, description }: LatenessEntry): Promise<void> {
		await this.latenessDateInput.fill(date);
		await this.latenessHoursInput.fill(hours);
		await this.latenessMinutesInput.fill(minutes);
		await this.descriptionTextarea.fill(description);
		await this.addAbsenceButton.click();
		await this.confirmationMessage.waitFor();
	}

	/**
	 * The date picker shows a typed date straight away, but only applies it to the form once the field loses focus.
	 * Without the blur, a save could still send the booking's old dates (seen 18 Nov).
	 */
	async changeAbsenceDates(startDate: string, endDate: string): Promise<void> {
		await fillAndBlur(this.absenceStartDate, startDate);
		await fillAndBlur(this.absenceEndDate, endDate);
	}

	/**
	 * Changes only the end date, as a user does. Re-typing the start date as well fires two date changes in quick
	 * succession, and the form can apply the older one last.
	 */
	async changeAbsenceEndDate(endDate: string): Promise<void> {
		await fillAndBlur(this.absenceEndDate, endDate);
	}

	/** Types an end time such as "08:00". The time picker applies it on blur, and limits it to the day's shift times. */
	async changeAbsenceEndTime(time: string): Promise<void> {
		await fillAndBlur(this.absenceEndTime, time);
	}

	/** Saves the edit and waits for the confirmation, which is built from the saved absence */
	async saveAbsenceChanges(): Promise<void> {
		await this.updateAbsenceButton.click();
		await this.confirmationMessage.waitFor();
	}

	async backToProfile(): Promise<void> {
		await this.backToProfileLink.click();
	}
}
