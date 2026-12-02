import type { Locator, Page } from '@playwright/test';

/**
 * The employee profile's Absence tab: the Add buttons, the absence history, and the Annual leave and Sickness summary
 * sub-tabs. Reached through EmployeeProfilePage. The Add buttons open the add forms, which are pages of their own
 * (AbsenceFormPage, SicknessFormPage).
 */
export class AbsenceTab {
	readonly page: Page;

	readonly addAnnualLeaveButton: Locator;
	readonly addSicknessButton: Locator;
	// AU name for Add sickness
	readonly addPersonalCarersLeaveButton: Locator;
	readonly addLatenessButton: Locator;
	readonly addOtherButton: Locator;
	readonly editAbsenceLink: Locator;
	// The collapsed list of past absences this calendar year, "Absence history (n)". No test id.
	readonly absenceHistoryToggle: Locator;
	// The absence list shows one leave year at a time, the current one by default; this moves it on a year (RangeNavigator)
	readonly nextLeaveYearButton: Locator;

	// Annual leave sub-tab: carryover
	readonly annualLeaveTab: Locator;
	readonly updateCarryoverButton: Locator;
	readonly carryoverHoursInput: Locator;
	readonly carryoverSaveButton: Locator;
	readonly annualLeaveCarriedOver: Locator;

	// Sickness sub-tab: Personal / Carer's Leave balance as of today
	readonly sicknessTab: Locator;
	readonly sicknessRemainingEntitlement: Locator;
	readonly sicknessTotalTaken: Locator;
	readonly sicknessTotalHours: Locator;

	constructor(page: Page) {
		this.page = page;

		this.addAnnualLeaveButton = page.getByRole('button', { name: 'Add annual leave' });
		this.addSicknessButton = page.getByRole('button', { name: 'Add sickness' });
		this.addPersonalCarersLeaveButton = page.getByRole('button', { name: "Add personal/carer's leave" });
		this.addLatenessButton = page.getByRole('button', { name: 'Add lateness' });
		this.addOtherButton = page.getByRole('button', { name: 'Add other' });
		this.editAbsenceLink = page.getByTestId('edit-absence');
		this.absenceHistoryToggle = page.getByRole('button', { name: /^Absence history \(\d+\)$/ });
		this.nextLeaveYearButton = page.getByRole('button', { name: 'Next year', exact: true });

		// Update carryover and the hours input have no test ids
		this.annualLeaveTab = page.getByTestId('tab-annual-leave');
		this.updateCarryoverButton = page.getByRole('button', { name: 'Update carryover' });
		this.carryoverHoursInput = page.getByRole('dialog').getByRole('spinbutton', { name: 'Enter hours' });
		this.carryoverSaveButton = page.getByTestId('carryover-save');
		// The annual leave card's "N hrs carried over" line has no test id
		this.annualLeaveCarriedOver = page.getByText(/carried over$/);

		// No test ids on these. Each is its own <dl> of a label and a value, so the value is found by its label.
		this.sicknessTab = page.getByTestId('tab-sickness');
		this.sicknessRemainingEntitlement = this.getSicknessSummaryValue('Remaining entitlement');
		// Followed by "approx. N days" once anything is taken
		this.sicknessTotalTaken = this.getSicknessSummaryValue('Total taken');
		// Shown instead of the two above when the viewer can't see the balance
		this.sicknessTotalHours = this.getSicknessSummaryValue('Total hours');
	}

	/**
	 * Shows the leave year the date is in. The absence list shows only the current leave year (January to December for
	 * test companies), so an absence booked a few weeks ahead in late December is in next year's list. For any date in
	 * this year it does nothing.
	 */
	async showLeaveYearOf(date: Date): Promise<void> {
		const yearsAhead = date.getFullYear() - new Date().getFullYear();
		for (let year = 0; year < yearsAhead; year += 1) {
			await this.nextLeaveYearButton.click();
		}
	}

	async openAddAnnualLeave(): Promise<void> {
		await this.addAnnualLeaveButton.click();
	}

	async openAddSickness(): Promise<void> {
		await this.addSicknessButton.click();
	}

	async openAddPersonalCarersLeave(): Promise<void> {
		await this.addPersonalCarersLeaveButton.click();
	}

	async openAddLateness(): Promise<void> {
		await this.addLatenessButton.click();
	}

	async openAddOther(): Promise<void> {
		await this.addOtherButton.click();
	}

	/** Opens the edit form from the absence history (the employee must have exactly one editable absence) */
	async openAbsenceForEditing(): Promise<void> {
		await this.editAbsenceLink.click();
	}

	/** An entry in the absence history, found by text it shows, e.g. its date */
	getAbsenceHistoryEntry(text: string): Locator {
		return this.page.getByRole('row').filter({ hasText: text });
	}

	/**
	 * The "Current & future (n)" absences toggle, with the count of upcoming absences. Shown on every profile, the
	 * employee's own included, so it also shows the absence list has loaded. No test id.
	 */
	getCurrentAndFutureAbsences(): Locator {
		return this.page.getByRole('button', { name: /^Current & future \(\d+\)$/ });
	}

	/** Expands the past absences. Upcoming ones, under Current & future, are already expanded. */
	async openAbsenceHistory(): Promise<void> {
		await this.absenceHistoryToggle.click();
	}

	/** Removes an absence from the history with its trash icon, confirming "Yes, remove", and waits for its row to go */
	async removeAbsence(text: string): Promise<void> {
		const entry = this.getAbsenceHistoryEntry(text);
		await entry.getByTestId('delete-icon').click();
		await this.page.getByTestId('delete-button').click();
		await entry.waitFor({ state: 'hidden' });
	}

	async openAnnualLeaveTab(): Promise<void> {
		await this.annualLeaveTab.click();
	}

	/** Sets the carryover for the current period. Saving reloads the profile, so the annual leave tab is reopened after. */
	async saveCarryoverHours(hours: number): Promise<void> {
		await this.updateCarryoverButton.click();
		await this.carryoverHoursInput.fill(String(hours));
		const reloaded = this.page.waitForEvent('load');
		await this.carryoverSaveButton.click();
		await reloaded;
		await this.openAnnualLeaveTab();
	}

	async openSicknessTab(): Promise<void> {
		await this.sicknessTab.click();
	}

	// The value next to the label, without the label
	private getSicknessSummaryValue(label: string): Locator {
		return this.page
			.locator('dl')
			.filter({ has: this.page.getByRole('term').filter({ hasText: label }) })
			.getByRole('definition');
	}
}
