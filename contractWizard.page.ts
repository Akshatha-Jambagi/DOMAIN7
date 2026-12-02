import type { Locator, Page } from '@playwright/test';

/**
 * The contract wizard: change the employee's contract, or correct the existing one. A dialog on the Employment tab,
 * opened with EmployeeProfilePage.editContract().
 */
export class ContractWizard {
	readonly page: Page;

	readonly contractWizardDialog: Locator;
	readonly changeContractRadio: Locator;
	readonly correctExistingContractRadio: Locator;
	readonly contractWizardNextButton: Locator;
	readonly contractWizardNextStepButton: Locator;

	// Change contract
	readonly contractStartDateInput: Locator;
	readonly newContractHoursInput: Locator;
	readonly newContractReasonSelect: Locator;
	readonly contractWizardConfirmCheckbox: Locator;
	readonly saveContractButton: Locator;
	readonly wizardSummaryStartDate: Locator;
	readonly wizardSummaryHours: Locator;

	// Correct existing contract
	readonly contractWorkingHoursInput: Locator;
	readonly contractWizardSaveAndUpdateButton: Locator;

	// The success screen
	readonly contractSavedMessage: Locator;
	readonly contractFinishButton: Locator;

	constructor(page: Page) {
		this.page = page;

		this.contractWizardDialog = page.getByRole('dialog');
		this.changeContractRadio = page.getByRole('radio', { name: 'Change employee contract' });
		this.correctExistingContractRadio = page.getByRole('radio', { name: 'Correct existing contract' });
		this.contractWizardNextButton = page.getByTestId('next-button');
		this.contractWizardNextStepButton = page.getByRole('button', { name: 'Next step' });

		// The effective-date test id is on both the date picker's wrapper and its input, so the input is found by its label
		this.contractStartDateInput = this.contractWizardDialog.getByRole('textbox', { name: 'Contract start date' });
		// Change contract, step 1 (variable employees): the hours field sits in a group named after its label
		this.newContractHoursInput = this.contractWizardDialog
			.getByRole('group', { name: 'Employee contracted hours per week' })
			.getByRole('spinbutton', { name: 'Enter hours' });
		this.newContractReasonSelect = this.contractWizardDialog.getByTestId('reason-for-new-contract');
		// The checkbox input is visually hidden, so the app's label is what gets clicked
		this.contractWizardConfirmCheckbox = this.contractWizardDialog.getByTestId('checkboxLabel');
		this.saveContractButton = this.contractWizardDialog.getByTestId('save-button');
		this.wizardSummaryStartDate = this.contractWizardDialog.getByTestId('summary-effective-date');
		this.wizardSummaryHours = this.contractWizardDialog.getByTestId('summary-hours-per-week');

		// Correct existing contract, step 1. The two "Enter hours" fields have no group or test id: the first is the
		// employee's contracted hours (variable employees) and the second is the company's working week. The profile
		// behind the dialog has its own "Enter hours" field, so the search stays inside the dialog.
		this.contractWorkingHoursInput = this.contractWizardDialog
			.getByRole('spinbutton', { name: 'Enter hours' })
			.first();
		this.contractWizardSaveAndUpdateButton = page.getByRole('button', { name: 'Save and update' });

		// "<first name>'s contract has been added." or "... has been updated." The success screen's test id isn't in the DOM
		this.contractSavedMessage = this.contractWizardDialog.getByRole('heading', {
			name: /has been (added|updated)\.$/,
		});
		this.contractFinishButton = page.getByRole('button', { name: 'Finish' });
	}

	async chooseChangeContract(): Promise<void> {
		await this.changeContractRadio.click();
		await this.contractWizardNextButton.click();
	}

	async enterContractStartDate(date: string): Promise<void> {
		await this.contractStartDateInput.fill(date);
		await this.contractStartDateInput.blur();
	}

	async enterContractedHours(hours: string): Promise<void> {
		await this.newContractHoursInput.fill(hours);
	}

	// Contract, Annual leave and Sickness steps each end with "Next step". The button waits while the entitlement is calculated.
	async continueToContractSummary(): Promise<void> {
		await this.contractWizardNextStepButton.click();
		await this.contractWizardNextStepButton.click();
		await this.contractWizardNextStepButton.click();
	}

	async selectReasonForChange(reason: string): Promise<void> {
		await this.newContractReasonSelect.selectOption({ label: reason });
	}

	async confirmContractChange(): Promise<void> {
		await this.contractWizardConfirmCheckbox.click();
	}

	async saveNewContract(): Promise<void> {
		await this.saveContractButton.click();
	}

	async finishContractChange(): Promise<void> {
		await this.contractFinishButton.click();
	}

	async correctExistingContract(hours: string): Promise<void> {
		await this.correctExistingContractRadio.click();
		await this.contractWizardNextButton.click();
		await this.contractWorkingHoursInput.fill(hours);
		await this.continueToContractSummary();
		await this.confirmContractChange();
		await this.contractWizardSaveAndUpdateButton.click();
	}
}
