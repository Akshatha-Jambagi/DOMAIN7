import type { Locator, Page } from '@playwright/test';

/**
 * What every screen of the app has: the browser page, the sidebar main navigation and the 404 page.
 * Every top-level page object extends this, so these are written once and work the same on every page.
 * Tab files (pages/<page>/*.page.ts) don't extend it; their parent page object does.
 */
export class BasePage {
	readonly page: Page;

	// No test id. "Page not found" is the app's 404 page, which a route shows anyone who isn't allowed to see it.
	readonly pageNotFoundHeading: Locator;

	constructor(page: Page) {
		this.page = page;
		this.pageNotFoundHeading = page.getByRole('heading', { name: 'Page not found', exact: true });
	}

	/** Reloads the current page, e.g. to prove a change was saved rather than only shown */
	async reload(): Promise<void> {
		await this.page.reload();
	}

	/**
	 * A link in the sidebar's main navigation, by its label, e.g. "Calendar" or "Time Tracking". Labels differ between
	 * regions (UK "Rotas & shifts", AU "Rosters & shifts"), so keep a region's labels in its spec's data file.
	 */
	getMainNavLink(name: string): Locator {
		// Scoped to the sidebar testid: some link names (e.g. Calendar) also appear as dashboard content links.
		return this.page.getByTestId('sideBar').getByRole('link', { name, exact: true });
	}

	async navigateViaMainNav(name: string): Promise<void> {
		await this.getMainNavLink(name).click();
	}
}
