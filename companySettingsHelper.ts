import { Company } from 'types/company.types';
import { CompanySettingsRequest } from 'types/sickness.types';
import { getCompanySettings, updateCompanySettings } from 'services/entitlementApi';

/**
 * Settings > Company: carryover, sickness entitlement visibility, negative balances and the like. Every test in a region
 * shares the company, so only specs in a company-settings/ folder may change these (they run one at a time), and they
 * put the original settings back after each test.
 */
export class CompanySettingsHelper {
	constructor(private readonly company: Company) {}

	/** The company's settings as they are now, kept so a test can put them back afterwards */
	async getSettings(): Promise<CompanySettingsRequest> {
		return (await (await getCompanySettings(this.company.ownerToken)).json()) as CompanySettingsRequest;
	}

	/** Saves the whole settings object. Pass the original with your changes spread over it, e.g. { ...original, x } */
	async saveSettings(settings: CompanySettingsRequest): Promise<void> {
		await updateCompanySettings(this.company.ownerToken, settings);
	}
}
