import { expect, APIResponse } from '@playwright/test';
import { getEmployeeEntitlementPattern } from 'services/entitlementApi';
import { EntitlementBalance, HoursAndMinutes } from 'types/sickness.types';

// Kept for tests/AU/employee-profile/employment.spec.ts, which imports these through this file
export {
	assignEntitlementPattern,
	createEntitlementPattern,
	getEmployeeEntitlementPatternHistory,
} from 'services/entitlementApi';
export { HOURS_ALLOWANCE, createAssignHoursMinutesPatternRequest } from 'helpers/sicknessEntitlementRequestHelper';

export const toMinutes = (duration: HoursAndMinutes) => duration.hours * 60 + duration.minutes;

/** Extract sickness GUID from a create response. */
export async function extractSicknessGuid(response: APIResponse): Promise<string> {
	const body = (await response.json()) as { sicknessGuid: string };
	expect(body).toHaveProperty('sicknessGuid');
	return body.sicknessGuid;
}

/**
 * Poll until the employee's active entitlement pattern switches to the expected pattern ID.
 * Until the assignment lands the endpoint returns 204, which the service throws on after its own retries; that's caught
 * so the poll keeps going for its full timeout instead of failing after about 6 seconds.
 */
export async function waitForActivePatternToSwitch(
	token: string,
	employeeGuid: string,
	expectedPatternId: number
): Promise<void> {
	await expect
		.poll(
			async () => {
				const response = await getEmployeeEntitlementPattern(token, employeeGuid).catch(() => null);
				if (response?.status() !== 200) return null;
				const body = (await response.json()) as { activePattern?: { patternId?: number } };
				return body.activePattern?.patternId ?? null;
			},
			{ timeout: 100000 }
		)
		.toBe(expectedPatternId);
}

/** Pattern balance API response for an employee, optionally as of a date (YYYY-MM-DD). Use to compare with the UI. */
export async function getBalance(token: string, employeeGuid: string, asOf?: string): Promise<EntitlementBalance> {
	const response = await getEmployeeEntitlementPattern(token, employeeGuid, undefined, 200, asOf);
	return ((await response.json()) as { entitlementBalance: EntitlementBalance }).entitlementBalance;
}
