import type { Locator, Page } from '@playwright/test';

/**
 * The confirmation toast the app shows after an action, e.g. toast(page, 'Changes saved').
 * Every toast comes from the app's one Toaster (@brighthr/component-toast), which draws the message in a
 * role="alert" box next to its Dismiss button, so matching the alert by text finds it without the button's text.
 * Pass a RegExp when part of the message changes, e.g. /uploaded successfully/.
 */
export function toast(page: Page, message: string | RegExp): Locator {
	return page.getByRole('alert').filter({ hasText: message });
}
