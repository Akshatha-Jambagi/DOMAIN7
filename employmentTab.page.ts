import type { Locator, Page } from '@playwright/test';

/** A new annual leave balance, as the Edit balance modal takes it, with the reason picked from its list */
export type AnnualLeaveBalanceChange = { hours: number; minutes: number; reason: string };

/** The Edit role information form. Dates are typed as dd/MM/yyyy; selects take an option's value or label. */
export type RoleInformation = {
	jobTitle: string;
	effectiveDate: string;
	contractType: string;
	noticePeriod: number;
	noticePeriodUnit: string;
	reasonForChange: string;
};

/** The Edit salary form. Dates are typed as dd/MM/yyyy; selects take an option's value or label. */
export type SalaryChange = {
	amount: string;
	rate: string;
	frequency: string;
	effectiveDate: string;
	reasonForChange: string;
};

/** The termination panel's form. The date is typed as dd/MM/yyyy; the reason is an option of its select. */
export type Termination = { terminationDate: string; reason: string; details: string };

/** The remaining holiday calculator. Dates are typed as dd/MM/yyyy; the entitlement is in hours. */
export type HolidayCalculation = {
	terminationDate: string;
	annualHolidayEntitlement: string;
	holidayYearStartDate: string;
};

/**
 * The employee profile's Employment tab: the contract summary with its sickness entitlement and leave balances, role
 * and salary, notes, termination and deleting the record. Reached through EmployeeProfilePage, which opens the tab
 * and the contract wizard and history dialogs launched from it.
 */
export class EmploymentTab {
	readonly page: Page;

	// Contract summary
	readonly contractInfoContent: Locator;
	readonly contractEmploymentType: Locator;
	// The panel's spinner, shown in place of the panel (heading included) while its pattern loads
	readonly contractInfoLoading: Locator;

	// Sickness entitlement (Personal/carer's leave in AU), and its Edit balance modal
	readonly sicknessEntitlementAlert: Locator;
	// Shown in place of the pattern details when the pattern can't be fetched
	readonly sicknessEntitlementErrorAlert: Locator;
	readonly sicknessEntitlementEditLink: Locator;
	readonly sicknessEntitlementPanelHeader: Locator;
	readonly sicknessEntitlementPatternDetails: Locator;
	readonly sicknessCurrentBalance: Locator;
	readonly sicknessEditBalanceButton: Locator;
	readonly editBalanceHoursInput: Locator;
	readonly editBalanceMinutesInput: Locator;
	readonly editBalanceConfirmation: Locator;
	readonly editBalanceSaveButton: Locator;
	readonly editBalanceForm: Locator;

	// Annual leave balance. Its Balance box is the same component as the Personal/carer's leave one (current-balance),
	// but the Edit balance modal is a different one (newEntitlement.* ids).
	readonly editAnnualLeaveBalanceButton: Locator;
	readonly annualLeaveBalance: Locator;
	readonly annualLeaveBalanceForm: Locator;

	// Role information
	readonly editRoleInformationButton: Locator;
	readonly editRoleInformationDialog: Locator;
	readonly roleInformationTable: Locator;
	readonly roleJobTitleInput: Locator;
	readonly roleEffectiveDateInput: Locator;
	readonly roleContractTypeSelect: Locator;
	readonly roleNoticePeriodSelect: Locator;
	readonly roleReasonForChangeSelect: Locator;
	readonly saveRoleInformationButton: Locator;
	readonly periodDuration: Locator;

	// Salary information
	readonly salaryPanelToggle: Locator;
	readonly salaryPanelContent: Locator;
	readonly editSalaryButton: Locator;
	readonly salaryEditDialog: Locator;
	readonly salaryAmountInput: Locator;
	readonly salaryRateSelect: Locator;
	readonly salaryFrequencySelect: Locator;
	readonly salaryEffectiveDateInput: Locator;
	readonly salaryReasonForChangeSelect: Locator;
	readonly saveSalaryButton: Locator;
	readonly salaryHistoryButton: Locator;
	readonly salaryHistoryDialog: Locator;
	readonly salaryAmount: Locator;
	readonly salaryFrequency: Locator;

	// Notes
	readonly notesPanelToggle: Locator;
	readonly notesPanelContent: Locator;
	readonly notesTextarea: Locator;
	readonly saveNotesButton: Locator;

	// Termination
	readonly terminationPanelToggle: Locator;
	readonly terminationPanelContent: Locator;
	readonly terminationDateInput: Locator;
	readonly terminationReasonSelect: Locator;
	readonly terminationDetailsInput: Locator;
	readonly saveTerminationButton: Locator;
	readonly terminationConfirmCheckbox: Locator;
	readonly scheduleTerminationButton: Locator;
	readonly terminationScheduledHeading: Locator;
	// The day the termination is scheduled for, e.g. "Thursday 05 March 2026"
	readonly terminationScheduledDate: Locator;

	// Holiday calculation
	readonly calculateRemainingHolidayButton: Locator;
	readonly holidayCalculatorDialog: Locator;
	readonly holidayCalculatorTerminationDateInput: Locator;
	readonly holidayCalculatorAnnualEntitlementInput: Locator;
	readonly holidayCalculatorYearStartDateInput: Locator;
	readonly holidayCalculatorCalculateButton: Locator;
	readonly holidayCalculationResult: Locator;

	// Delete employee record
	readonly deletePanelToggle: Locator;
	readonly deletePanelContent: Locator;
	readonly deleteRecordButton: Locator;
	readonly deleteConfirmationDialog: Locator;
	readonly deleteConfirmationCancelButton: Locator;

	constructor(page: Page) {
		this.page = page;

		this.contractInfoContent = page.getByTestId('contract-info-content');
		// Fixed, Variable or Casual. Entitlement unit reuses the same data-e2e, after it.
		this.contractEmploymentType = this.contractInfoContent.locator('[data-e2e="employeeType"]').first();
		this.contractInfoLoading = this.contractInfoContent.locator('[aria-busy="true"]');

		this.sicknessEntitlementAlert = this.contractInfoContent.getByText('Assign a sickness entitlement');
		// The deployed alert doesn't render its leave-entitlement-error-alert test id, so it's found by role instead
		this.sicknessEntitlementErrorAlert = this.contractInfoContent.getByRole('alert');
		this.sicknessEntitlementEditLink = page.getByTestId('edit-contract-button');
		// The Balance box is shared with the annual leave panel, so its test ids are looked up inside this panel's
		// pattern details
		this.sicknessEntitlementPanelHeader = page.getByTestId('leave-entitlement-panel-header');
		this.sicknessEntitlementPatternDetails = page.getByTestId('leave-entitlement-pattern-details');
		this.sicknessCurrentBalance = this.sicknessEntitlementPatternDetails.getByTestId('current-balance');
		this.sicknessEditBalanceButton = this.sicknessEntitlementPatternDetails.getByTestId('edit-balance-button');
		// edit-entitlement-hours-mins-input is only a prefix: the duration picker adds -hours-input and -minutes-input
		this.editBalanceHoursInput = page.getByTestId('edit-entitlement-hours-mins-input-hours-input');
		this.editBalanceMinutesInput = page.getByTestId('edit-entitlement-hours-mins-input-minutes-input');
		// The test id is on the checkbox input, which is styled to nothing, so its label is what gets clicked
		this.editBalanceConfirmation = page
			.getByTestId('checkboxLabel')
			.filter({ has: page.getByTestId('edit-entitlement-confirmation') });
		this.editBalanceSaveButton = page.getByTestId('edit-entitlement-save');
		this.editBalanceForm = page.getByTestId('edit-entitlement-balance-form');

		// The two Balance regions share a heading, so the annual leave one is found by its Edit button's aria-label. The
		// app builds that label from the region id "annual-leave" ("Edit annual leave balance" since #9299).
		this.editAnnualLeaveBalanceButton = page.getByRole('button', { name: 'Edit annual leave balance' });
		this.annualLeaveBalance = page
			.getByRole('region')
			.filter({ has: this.editAnnualLeaveBalanceButton })
			.getByTestId('current-balance');
		this.annualLeaveBalanceForm = page.getByTestId('changeAnnualLeaveBalanceForm');

		this.editRoleInformationButton = page.getByRole('button', { name: /^Edit .+'s role information$/ });
		this.editRoleInformationDialog = page.getByRole('dialog', { name: 'Edit role information modal' });
		this.roleInformationTable = page
			.getByRole('table')
			.filter({ has: page.getByRole('cell', { name: 'Job title' }) });
		this.roleJobTitleInput = this.editRoleInformationDialog.getByRole('textbox', { name: 'Job title' });
		this.roleEffectiveDateInput = this.editRoleInformationDialog.getByRole('textbox', { name: 'Effective date' });
		this.roleContractTypeSelect = this.editRoleInformationDialog
			.locator('select')
			.filter({ has: page.getByRole('option', { name: 'Full-Time' }) });
		this.roleNoticePeriodSelect = this.editRoleInformationDialog
			.getByTestId('general-notice-period-edit')
			.locator('select');
		this.roleReasonForChangeSelect = this.editRoleInformationDialog
			.locator('select')
			.filter({ has: page.getByRole('option', { name: 'Job change' }) });
		this.saveRoleInformationButton = this.editRoleInformationDialog.getByRole('button', { name: 'Save' });
		this.periodDuration = this.editRoleInformationDialog
			.getByTestId('general-notice-period-edit')
			.getByLabel('', { exact: true });

		this.salaryPanelToggle = page.getByTestId('salary-panel-toggle');
		this.salaryPanelContent = this.salaryPanelToggle.locator('..');
		// Visible text is "Edit"/"History" but the accessible name is the longer "open ... modal" string.
		this.editSalaryButton = this.salaryPanelContent.getByRole('button', { name: 'open edit salary modal' });
		this.salaryEditDialog = page.getByRole('dialog').filter({ hasText: 'New salary' });
		this.salaryAmountInput = this.salaryEditDialog.locator('input[name="salary"]');
		this.salaryRateSelect = this.salaryEditDialog.locator('select[name="rate"]');
		this.salaryFrequencySelect = this.salaryEditDialog.getByTestId('payment-frequency-edit').locator('select');
		this.salaryEffectiveDateInput = this.salaryEditDialog
			.getByTestId('contract-effective-date-edit')
			.getByRole('textbox');
		this.salaryReasonForChangeSelect = this.salaryEditDialog
			.getByTestId('reason-for-update-edit')
			.locator('select');
		this.saveSalaryButton = this.salaryEditDialog.getByRole('button', { name: 'Save' });
		this.salaryHistoryButton = this.salaryPanelContent.getByRole('button', { name: 'open salary history modal' });
		this.salaryHistoryDialog = page.getByRole('dialog', { name: 'Salary history modal' });
		// e.g. "35,000.00 per year"
		this.salaryAmount = this.getSalaryValue('Amount/rate');
		// e.g. "Monthly"
		this.salaryFrequency = this.getSalaryValue('Payment frequency');

		this.notesPanelToggle = page.getByTestId('notes-panel-toggle');
		this.notesPanelContent = this.notesPanelToggle.locator('..');
		this.notesTextarea = this.notesPanelContent.getByRole('textbox', { name: 'Notes' });
		this.saveNotesButton = this.notesPanelContent.getByRole('button', { name: 'Save' });

		this.terminationPanelToggle = page.getByTestId('termination-panel-toggle');
		this.terminationPanelContent = this.terminationPanelToggle.locator('..');
		this.terminationDateInput = this.terminationPanelContent.getByRole('textbox', { name: 'dd/mm/yyyy' });
		this.terminationReasonSelect = this.terminationPanelContent
			.locator('select')
			.filter({ has: page.getByRole('option', { name: 'Resigned' }) });
		this.terminationDetailsInput = this.terminationPanelContent.getByPlaceholder('Details');
		this.saveTerminationButton = this.terminationPanelContent.getByRole('button', { name: 'Save' });
		// The schedule termination dialog's "I understand" tick. Its input is visually hidden, so its label is clicked.
		this.terminationConfirmCheckbox = page.getByTestId('checkboxLabel');
		this.scheduleTerminationButton = page.getByRole('button', { name: 'Schedule termination' });
		// A future date is scheduled; a date of today or earlier shows "Account termination successful" instead
		this.terminationScheduledHeading = page.getByRole('heading', {
			name: 'Account termination has been scheduled',
		});
		this.terminationScheduledDate = page
			.getByRole('dialog')
			.filter({ has: this.terminationScheduledHeading })
			.locator('strong');

		this.calculateRemainingHolidayButton = this.terminationPanelContent.getByRole('button', {
			name: 'Calculate remaining holiday entitlement',
		});
		this.holidayCalculatorDialog = page.getByRole('dialog').filter({ hasText: 'termination entitlement' });
		this.holidayCalculatorTerminationDateInput = this.holidayCalculatorDialog.getByRole('textbox', {
			name: 'Termination date',
		});
		this.holidayCalculatorAnnualEntitlementInput = this.holidayCalculatorDialog.getByRole('textbox', {
			name: 'Annual holiday entitlement',
		});
		this.holidayCalculatorYearStartDateInput = this.holidayCalculatorDialog.getByRole('textbox', {
			name: 'Holiday year start date',
		});
		this.holidayCalculatorCalculateButton = this.holidayCalculatorDialog.getByRole('button', { name: 'Calculate' });
		this.holidayCalculationResult = this.holidayCalculatorDialog.getByRole('alert');

		this.deletePanelToggle = page.getByTestId('delete-panel-toggle');
		this.deletePanelContent = this.deletePanelToggle.locator('..');
		this.deleteRecordButton = this.deletePanelContent.getByRole('button', { name: 'Delete record' });
		this.deleteConfirmationDialog = page.getByRole('heading', { name: 'Permanently delete' });
		this.deleteConfirmationCancelButton = page.getByRole('button', { name: 'Cancel' });
	}

	// Sickness entitlement
	getSicknessEntitlementAlert(): Locator {
		return this.sicknessEntitlementAlert;
	}

	/** Opens Edit balance on the Personal/carer's leave panel, enters the new balance and ticks the confirmation, leaving Save to the caller */
	async fillSicknessEditBalance(balance: { hours: number; minutes: number }): Promise<void> {
		await this.sicknessEditBalanceButton.click();
		await this.editBalanceHoursInput.fill(String(balance.hours));
		await this.editBalanceMinutesInput.fill(String(balance.minutes));
		await this.editBalanceConfirmation.click();
	}

	/** Saves the Edit balance modal and returns the status of the pattern assignment it sends */
	async saveSicknessEditBalance(): Promise<number> {
		const assignment = this.page.waitForResponse(
			(response) =>
				response.request().method() === 'PUT' &&
				/\/pattern\/\d+\/assign$/.test(new URL(response.url()).pathname)
		);
		await this.editBalanceSaveButton.click();
		return (await assignment).status();
	}

	// The pattern name has no test id on the deployed panel. Matched by its exact text, which is safe because every
	// pattern the tests create gets a random 8-letter name that appears nowhere else on the page.
	getSicknessEntitlementPatternName(patternName: string): Locator {
		return this.page.getByText(patternName, { exact: true });
	}

	/** Sets a new annual leave balance, with a reason, and saves it */
	async editAnnualLeaveBalance({ hours, minutes, reason }: AnnualLeaveBalanceChange): Promise<void> {
		const form = this.annualLeaveBalanceForm;
		await this.editAnnualLeaveBalanceButton.click();
		await form.getByTestId('newEntitlement.hours').fill(String(hours));
		await form.getByTestId('newEntitlement.minutes').fill(String(minutes));
		await form.getByTestId('adjustmentReason').selectOption(reason);
		// The test id is on the checkbox input, which is styled to nothing, so its label is what gets clicked
		await form
			.getByTestId('checkboxLabel')
			.filter({ has: this.page.getByTestId('confirmation') })
			.click();
		await form.getByRole('button', { name: 'Save' }).click();
	}

	// Role information
	async editRoleInformation(): Promise<void> {
		await this.editRoleInformationButton.click();
	}

	async fillRoleInformationForm(role: RoleInformation): Promise<void> {
		await this.roleJobTitleInput.fill(role.jobTitle);
		await this.roleEffectiveDateInput.fill(role.effectiveDate);
		await this.roleContractTypeSelect.selectOption(role.contractType);
		await this.roleNoticePeriodSelect.selectOption(role.noticePeriodUnit);
		await this.periodDuration.fill(String(role.noticePeriod));
		await this.roleReasonForChangeSelect.selectOption(role.reasonForChange);
	}

	async saveRoleInformation(): Promise<void> {
		await this.saveRoleInformationButton.click();
	}

	getRoleInformationCell(fieldName: string): Locator {
		return this.roleInformationTable.getByRole('row').filter({ hasText: fieldName }).getByRole('cell').last();
	}

	// Salary information
	async expandSalaryPanel(): Promise<void> {
		await this.salaryPanelToggle.click();
	}

	async editSalaryInformation(): Promise<void> {
		await this.editSalaryButton.click();
	}

	async fillSalaryForm(salary: SalaryChange): Promise<void> {
		await this.salaryAmountInput.fill(salary.amount);
		await this.salaryRateSelect.selectOption(salary.rate);
		await this.salaryFrequencySelect.selectOption(salary.frequency);
		await this.salaryEffectiveDateInput.fill(salary.effectiveDate);
		await this.salaryReasonForChangeSelect.selectOption(salary.reasonForChange);
	}

	async saveSalaryInformation(): Promise<void> {
		await this.saveSalaryButton.click();
	}

	async openSalaryHistory(): Promise<void> {
		await this.salaryHistoryButton.click();
	}

	/**
	 * A value in the salary viewer, found by its label. Each row is a div of a label div and a value div, with no test
	 * ids, so the value is the row's last div.
	 */
	private getSalaryValue(label: string): Locator {
		return this.salaryPanelContent
			.getByTestId('Salary viewer')
			.locator(':scope > div')
			.filter({ has: this.page.getByText(label, { exact: true }) })
			.locator(':scope > div')
			.last();
	}

	// Notes
	async openNotesPanel(): Promise<void> {
		await this.notesPanelToggle.click();
	}

	async fillAndSaveNote(note: string): Promise<void> {
		await this.notesTextarea.fill(note);
		await this.saveNotesButton.click();
	}

	// Termination
	async openTerminationPanel(): Promise<void> {
		await this.terminationPanelToggle.click();
	}

	async fillTerminationForm({ terminationDate, reason, details }: Termination): Promise<void> {
		await this.terminationDateInput.fill(terminationDate);
		await this.terminationReasonSelect.selectOption(reason);
		await this.terminationDetailsInput.fill(details);
	}

	async saveTermination(): Promise<void> {
		await this.saveTerminationButton.click();
	}

	/** Ticks "I understand" in the schedule termination dialog that Save opens, and schedules the termination */
	async confirmAndScheduleTermination(): Promise<void> {
		await this.terminationConfirmCheckbox.click();
		await this.scheduleTerminationButton.click();
	}

	// Holiday calculation
	async clickCalculateRemainingHolidayButton(): Promise<void> {
		await this.calculateRemainingHolidayButton.click();
	}

	async fillHolidayCalculatorForm(calculation: HolidayCalculation): Promise<void> {
		await this.holidayCalculatorTerminationDateInput.fill(calculation.terminationDate);
		await this.holidayCalculatorAnnualEntitlementInput.fill(calculation.annualHolidayEntitlement);
		await this.holidayCalculatorYearStartDateInput.fill(calculation.holidayYearStartDate);
	}

	async runHolidayCalculation(): Promise<void> {
		await this.holidayCalculatorCalculateButton.click();
	}

	// Delete employee record
	async openDeletePanel(): Promise<void> {
		await this.deletePanelToggle.click();
	}

	async clickDeleteRecord(): Promise<void> {
		await this.deleteRecordButton.click();
	}

	async cancelDeleteConfirmation(): Promise<void> {
		await this.deleteConfirmationCancelButton.click();
	}
}
