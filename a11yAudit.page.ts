import type { Page } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import type { A11yAuditResult, AxeScope, LighthouseResultLike } from 'types/a11y.types';

type LighthouseModule = {
	default: (
		url: string,
		flags: { port: number; onlyCategories: string[]; logLevel: string; disableStorageReset: boolean },
		config?: unknown
	) => Promise<{ lhr: unknown } | undefined>;
	desktopConfig: unknown;
};

const LOADING_INDICATOR_TIMEOUT_MS = 15_000;

// The same list as BrightSafe, so the two apps' results are comparable. Only these rules run, including ones axe has
// off by default.
const AXE_RULES = [
	'accesskeys',
	'area-alt',
	'aria-allowed-role',
	'aria-braille-equivalent',
	'aria-conditional-attr',
	'aria-deprecated-role',
	'aria-dialog-name',
	'aria-prohibited-attr',
	'aria-roledescription',
	'aria-treeitem-name',
	'aria-text',
	'audio-caption',
	'blink',
	'duplicate-id',
	'empty-heading',
	'frame-focusable-content',
	'frame-title-unique',
	'heading-order',
	'html-xml-lang-mismatch',
	'identical-links-same-purpose',
	'image-redundant-alt',
	'input-button-name',
	'label-content-name-mismatch',
	'landmark-one-main',
	'link-in-text-block',
	'marquee',
	'meta-viewport',
	// https://github.com/dequelabs/axe-core/issues/2958
	'nested-interactive',
	'no-autoplay-audio',
	'role-img-alt',
	'scrollable-region-focusable',
	'select-name',
	'server-side-image-map',
	'skip-link',
	// https://github.com/GoogleChrome/lighthouse/issues/16163
	'summary-name',
	// 'svg-img-alt',
	'tabindex',
	'table-duplicate-name',
	'table-fake-caption',
	'target-size',
	'td-has-header',
	// Not 'color-contrast': false positives in test environments with limited colour rendering
];

export class A11yAuditPage {
	constructor(
		private readonly page: Page,
		/** Debugging port of the page's browser, which Lighthouse attaches to */
		private readonly debuggingPort: number
	) {}

	/**
	 * Waits for loading indicators to clear, then runs axe on the live page and Lighthouse on its URL. Lighthouse
	 * reloads the URL, so call this once the spec has seen the page's own "page ready" locator. `axeScope` limits the axe
	 * scan to some elements or leaves some out.
	 */
	async audit(axeScope: AxeScope = {}): Promise<A11yAuditResult> {
		await this.waitForLoadingToFinish();
		const axe = new AxeBuilder({ page: this.page }).withRules(AXE_RULES);
		if (axeScope.include) axe.include(axeScope.include);
		if (axeScope.exclude) axe.exclude(axeScope.exclude);

		const { violations } = await axe.analyze();
		const lighthouse = await this.runLighthouse(this.page.url());
		return { axeViolations: violations, lighthouse };
	}

	// A heading can come before the data. A progress bar with a value (the dashboard's leave allowance) shows data, not
	// loading, so only one without a value counts, or aria-busy. A stuck indicator fails the test rather than scoring a
	// half-loaded page.
	private async waitForLoadingToFinish(): Promise<void> {
		await this.page.waitForFunction(
			() =>
				!document.querySelector(
					'progress:not([value]), [role="progressbar"]:not([aria-valuenow]), [aria-busy="true"]'
				),
			undefined,
			{ timeout: LOADING_INDICATOR_TIMEOUT_MS }
		);
	}

	private async runLighthouse(url: string): Promise<LighthouseResultLike> {
		const { default: lighthouse, desktopConfig } = (await import('lighthouse')) as unknown as LighthouseModule;
		const result = await lighthouse(
			url,
			{
				port: this.debuggingPort,
				onlyCategories: ['accessibility'],
				logLevel: 'error',
				// Lighthouse resets storage by default, which can sign the user out (disableStorageReset in
				// lighthouse's core/gather/driver/prepare.js). The finalDisplayedUrl check below catches a lost session.
				disableStorageReset: true,
			},
			desktopConfig
		);
		if (!result) throw new Error(`Lighthouse returned no result for ${url}`);
		const lhr = result.lhr as LighthouseResultLike;

		if (!lhr.finalDisplayedUrl) return lhr;
		const requestedPath = pathOf(url);
		const finalPath = pathOf(lhr.finalDisplayedUrl);
		if (finalPath !== requestedPath) {
			throw new Error(
				`Lighthouse audited ${finalPath} instead of ${requestedPath}: the session may have been lost`
			);
		}
		return lhr;
	}
}

// Compared by path, ignoring a trailing slash, so query strings and tokens never reach an error message
function pathOf(url: string): string {
	return new URL(url).pathname.replace(/\/$/, '') || '/';
}
