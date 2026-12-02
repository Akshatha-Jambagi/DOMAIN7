import type { Locator } from '@playwright/test';

/**
 * Types a value into an input and tabs out of it, as a user moving to the next field does. Many of the app's inputs
 * only act when they lose focus: date and time inputs apply the typed value, validation messages appear, and the add
 * employees email field starts its availability check. Tabbing out also closes a date picker's calendar that would
 * otherwise cover the fields below it.
 */
export async function fillAndBlur(input: Locator, value: string): Promise<void> {
	await input.fill(value);
	await input.press('Tab');
}
