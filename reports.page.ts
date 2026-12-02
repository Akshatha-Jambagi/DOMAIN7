import type { Locator, Page } from '@playwright/test';
import { BasePage } from 'pages/components/basePage';

/**
 * Reports: the report library, a report's form, and the custom report builder, each opened by its URL. The reports
 * routes show the 404 page (pageNotFoundHeading, from BasePage) to anyone who isn't allowed to see them.
 */
export class ReportsPage extends BasePage {
	// No test id on this heading
	readonly reportsHeading: Locator;

	constructor(page: Page) {
		super(page);

		this.reportsHeading = page.getByRole('heading', { name: 'Reports', exact: true });
	}

	async gotoReportLibrary(): Promise<void> {
		await this.page.goto('/reports');
	}

	/** Opens a report's form by its key, e.g. "personalExtract" for Employee details */
	async gotoReport(reportKey: string): Promise<void> {
		await this.page.goto(`/reports/${reportKey}`);
	}

	async gotoNewCustomReport(): Promise<void> {
		await this.page.goto('/reports/custom-reporting/create');
	}

	/** A report form's heading, "<report name> report", e.g. "Employee details report" */
	getReportFormHeading(reportName: string): Locator {
		return this.page.getByRole('heading', { name: `${reportName} report`, exact: true });
	}
}
