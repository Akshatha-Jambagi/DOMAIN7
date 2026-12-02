import type { Locator, Page } from '@playwright/test';
import { BasePage } from 'pages/components/basePage';
import { toast } from 'pages/components/toast';

export class CompanySettingsPage extends BasePage {
	readonly negativeBalanceHeading: Locator;
	readonly negativeBalanceSection: Locator;
	readonly personalCarersLeaveNegativeBalanceEnableRadio: Locator;
	readonly personalCarersLeaveNegativeBalanceDisableRadio: Locator;
	readonly carryOverSection: Locator;
	readonly carryOverEnableRadio: Locator;
	readonly carryOverDisableRadio: Locator;
	readonly updateButton: Locator;
	readonly savedMessage: Locator;

	constructor(page: Page) {
		super(page);

		this.negativeBalanceHeading = page.getByRole('heading', { name: 'Allow employees to exceed' });
		this.negativeBalanceSection = page.getByTestId('allow-personal-carers-leave-negative-balance');
		this.personalCarersLeaveNegativeBalanceEnableRadio = this.negativeBalanceSection.getByRole('radio', {
			name: 'Enable',
		});
		this.personalCarersLeaveNegativeBalanceDisableRadio = this.negativeBalanceSection.getByRole('radio', {
			name: 'Disable',
		});
		this.carryOverSection = page.getByTestId('carry-over');
		this.carryOverEnableRadio = this.carryOverSection.getByRole('radio', { name: 'Enable' });
		this.carryOverDisableRadio = this.carryOverSection.getByRole('radio', { name: 'Disable' });
		this.updateButton = page.getByTestId('update-company-button');
		this.savedMessage = toast(page, 'Company settings saved successfully!');
	}

	// Company settings
	async enablePersonalCarersLeaveNegativeBalance(): Promise<void> {
		await this.personalCarersLeaveNegativeBalanceEnableRadio.click();
	}

	async disablePersonalCarersLeaveNegativeBalance(): Promise<void> {
		await this.personalCarersLeaveNegativeBalanceDisableRadio.click();
	}

	async enableCarryOver(): Promise<void> {
		await this.carryOverEnableRadio.click();
	}

	async disableCarryOver(): Promise<void> {
		await this.carryOverDisableRadio.click();
	}

	async saveSettings(): Promise<void> {
		await this.updateButton.click();
	}
}
