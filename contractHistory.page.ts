import type { Locator, Page } from '@playwright/test';
import type { SicknessHistoryItem } from 'types/sickness.types';

/** The request the contract history modal's Sickness balance tab loads its rows from. Sickness is absence type 3. */
export const isSicknessHistoryUrl = (url: URL) =>
	/\/absence\/entitlement\/employee\/[^/]+\/pattern\/history$/.test(url.pathname) &&
	url.searchParams.get('absenceType') === '3';

/**
 * The contract history modal: previous contracts, and the annual leave and sickness balance history. Opened from the
 * Employment tab with EmployeeProfilePage.openContractHistory().
 */
export class ContractHistory {
	readonly page: Page;

	readonly contractHistoryDialog: Locator;
	readonly contractsTab: Locator;
	readonly annualLeaveHistoryTab: Locator;
	readonly sicknessBalanceTab: Locator;
	// AU name for the Sickness balance tab
	readonly pclaContractTab: Locator;

	// Contracts tab
	readonly noPreviousContractsMessage: Locator;
	readonly previousContractDetails: Locator;

	// Sickness balance tab
	readonly noSicknessEntitlementHeading: Locator;
	readonly sicknessHistoryEmptyState: Locator;
	readonly sicknessHistoryExpandAllButton: Locator;
	readonly sicknessHistoryCollapseAllButton: Locator;
	readonly sicknessHistoryChangedByHeading: Locator;
	readonly sicknessHistoryChangeValue: Locator;
	readonly sicknessHistoryResetDate: Locator;
	readonly sicknessHistoryDetailsRow: Locator;
	readonly sicknessHistoryTypeValue: Locator;

	constructor(page: Page) {
		this.page = page;

		this.contractHistoryDialog = page.getByRole('dialog');
		this.contractsTab = this.contractHistoryDialog.getByRole('tab', { name: 'Contracts' });
		// The history tabs have no test ids
		this.annualLeaveHistoryTab = this.contractHistoryDialog.getByRole('tab', { name: 'Annual leave' });
		this.sicknessBalanceTab = this.contractHistoryDialog.getByRole('tab', { name: 'Sickness balance' });
		this.pclaContractTab = page.getByRole('tab', { name: "Personal/carer's leave balance" });

		this.noPreviousContractsMessage = this.contractHistoryDialog.getByText(/Sorry, no previous contracts exist/);
		// The history table's rows and details have no test ids, so they use the accordion table's roles and labels
		this.previousContractDetails = this.contractHistoryDialog.getByLabel('expanded row content');

		this.noSicknessEntitlementHeading = this.contractHistoryDialog.getByRole('heading', {
			name: /No sickness entitlement assigned to/,
		});
		// The accordion table's buttons and the details' headings have no test ids
		this.sicknessHistoryEmptyState = this.contractHistoryDialog.getByTestId('sickness-history-empty-state');
		this.sicknessHistoryExpandAllButton = this.contractHistoryDialog.getByRole('button', { name: 'Expand all' });
		this.sicknessHistoryCollapseAllButton = this.contractHistoryDialog.getByRole('button', {
			name: 'Collapse all',
		});
		this.sicknessHistoryChangedByHeading = this.contractHistoryDialog.getByRole('heading', { name: 'Changed by' });
		// The test id is on the Change heading; it's only rendered for an adjustment
		this.sicknessHistoryChangeValue = this.contractHistoryDialog.getByTestId('sickness-history-change-value');
		this.sicknessHistoryResetDate = this.contractHistoryDialog.getByTestId('sickness-history-reset-date');
		this.sicknessHistoryDetailsRow = page.getByTestId('sickness-history-details-row');
		this.sicknessHistoryTypeValue = page.getByTestId('sickness-history-type-value');
	}

	async openContractsTab(): Promise<void> {
		await this.contractsTab.click();
	}

	async openSicknessBalanceHistory(): Promise<void> {
		await this.sicknessBalanceTab.click();
	}

	/** A row in the contract history, found by the contract's start date as the table shows it, e.g. "Sun 10 Sep 2023" */
	getPreviousContractRow(startDate: string): Locator {
		return this.contractHistoryDialog
			.getByRole('row')
			.filter({ has: this.page.getByRole('cell', { name: startDate, exact: true }) });
	}

	getSicknessHistoryColumnHeader(name: string): Locator {
		return this.contractHistoryDialog.getByRole('columnheader', { name, exact: true });
	}

	/**
	 * Answers the Sickness balance tab's history request with these rows instead of the server's, for rows (such as an
	 * adjustment with a known reset date) that can't be made through the API. Call it before opening the history.
	 */
	async mockSicknessHistory(rows: SicknessHistoryItem[]): Promise<void> {
		await this.page.route(isSicknessHistoryUrl, (route) => route.fulfill({ json: rows }));
	}

	async expandAllSicknessHistory(): Promise<void> {
		await this.sicknessHistoryExpandAllButton.click();
	}

	async collapseAllSicknessHistory(): Promise<void> {
		await this.sicknessHistoryCollapseAllButton.click();
	}
}
