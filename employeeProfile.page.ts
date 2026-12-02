import type { Locator, Page } from '@playwright/test';
import { BasePage } from 'pages/components/basePage';
import { toast } from 'pages/components/toast';
import { AbsenceTab } from 'pages/employeeProfile/absenceTab.page';
import { ContractHistory } from 'pages/employeeProfile/contractHistory.page';
import { ContractWizard } from 'pages/employeeProfile/contractWizard.page';
import { DocumentsTab } from 'pages/employeeProfile/documentsTab.page';
import { EmergenciesTab } from 'pages/employeeProfile/emergenciesTab.page';
import { EmploymentTab } from 'pages/employeeProfile/employmentTab.page';
import { OvertimeTab } from 'pages/employeeProfile/overtimeTab.page';
import { PersonalTab } from 'pages/employeeProfile/personalTab.page';

export class EmployeeProfilePage extends BasePage {
	// The profile's tabs and the Employment tab's contract dialogs, each in its own file under pages/employeeProfile/.
	// Opening a tab or dialog stays on this class.
	readonly absence: AbsenceTab;
	readonly employment: EmploymentTab;
	readonly contractWizard: ContractWizard;
	readonly contractHistory: ContractHistory;
	readonly emergencies: EmergenciesTab;
	readonly documents: DocumentsTab;
	readonly overtime: OvertimeTab;
	readonly personal: PersonalTab;

	readonly employmentTab: Locator;
	readonly overtimeTab: Locator;
	readonly personalTab: Locator;
	readonly emergenciesTab: Locator;
	readonly documentsTab: Locator;
	readonly editContractButton: Locator;
	readonly contractHistoryButton: Locator;
	readonly changesSavedToast: Locator;

	// Profile header
	// The employee's first and last name, the header's h1
	readonly employeeFullName: Locator;
	readonly profileWorkingStatusButton: Locator;
	readonly profileWorkingStatusText: Locator;
	readonly workingStatusDialog: Locator;

	constructor(page: Page) {
		super(page);
		this.absence = new AbsenceTab(page);
		this.employment = new EmploymentTab(page);
		this.contractWizard = new ContractWizard(page);
		this.contractHistory = new ContractHistory(page);
		this.emergencies = new EmergenciesTab(page);
		this.documents = new DocumentsTab(page);
		this.overtime = new OvertimeTab(page);
		this.personal = new PersonalTab(page);

		this.employmentTab = page.getByRole('tab', { name: 'Employment' });
		this.overtimeTab = page.getByRole('tab', { name: 'Overtime' });
		this.personalTab = page.getByRole('tab', { name: 'Personal' });
		this.emergenciesTab = page.getByRole('tab', { name: 'Emergencies' });
		this.documentsTab = page.getByRole('tab', { name: 'Documents' });
		// The button's name is "Edit <first name>'s contract"; the sickness and balance edit buttons in the same panel don't end that way
		this.editContractButton = page
			.getByTestId('contract-info-content')
			.getByRole('button', { name: /^Edit .+'s contract$/ });
		this.contractHistoryButton = page.getByTestId('contract-history-button');
		this.changesSavedToast = toast(page, 'Changes saved');

		this.employeeFullName = page.getByTestId('employee-fullname');
		// Scoped to the profile-header container so it doesn't match unrelated "Working ..." text elsewhere on the page (e.g. sidebar links).
		this.profileWorkingStatusButton = page
			.getByTestId('profile-header')
			.getByRole('button', { name: 'Set working status' });
		this.profileWorkingStatusText = page.getByTestId('profile-header').locator('p');
		this.workingStatusDialog = page.getByRole('dialog').filter({ hasText: 'Select your current status' });
	}

	async openEmployment(): Promise<void> {
		await this.employmentTab.click();
	}

	/**
	 * Opens the Employment tab and waits for the company settings it fetches. For an employee, hideSicknessEntitlement in
	 * those settings decides whether the sickness entitlement panel is rendered at all.
	 */
	async openEmploymentAndWaitForCompanySettings(): Promise<void> {
		const settingsLoaded = this.page.waitForResponse(
			(response) =>
				response.request().method() === 'GET' && new URL(response.url()).pathname.endsWith('/company/settings')
		);
		await this.openEmployment();
		await settingsLoaded;
	}

	async openOvertime(): Promise<void> {
		await this.overtimeTab.click();
	}

	async openPersonal(): Promise<void> {
		await this.personalTab.click();
	}

	async openEmergencies(): Promise<void> {
		await this.emergenciesTab.click();
	}

	async openDocuments(): Promise<void> {
		await this.documentsTab.click();
	}

	/** Opens the contract wizard from the Employment tab's contract summary */
	async editContract(): Promise<void> {
		await this.editContractButton.click();
	}

	async openContractHistory(): Promise<void> {
		await this.contractHistoryButton.click();
	}

	// Profile header
	async clickSetWorkingStatusButton(): Promise<void> {
		await this.profileWorkingStatusButton.click();
	}

	async selectWorkingStatus(status: string): Promise<void> {
		await this.workingStatusDialog.getByRole('button', { name: status }).click();
	}
}
