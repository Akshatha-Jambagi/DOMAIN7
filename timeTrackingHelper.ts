/**
 * Time Tracking (internally "Blip") test setup: waits for a new employee to reach Time Tracking, clocks them in or adds
 * completed clockings through the API, and puts company-wide Time Tracking settings into the state tests need.
 */

import { expect } from '@playwright/test';
import { startOfYesterday } from 'date-fns';
import { Company } from 'types/company.types';
import { TimeRange } from 'types/blipClocking.types';
import { addManualClocking, managerClockIn } from 'services/blipClockingApi';
import { getInactiveBlipUsers } from 'services/blipEmployeeApi';
import { getBlipCompanySettings, updateBlipCompanySettings } from 'services/blipSettingsApi';
import { toApiDate } from 'utils/dates';

// A new employee reaches Time Tracking's own employee list some time after they're created
const EMPLOYEE_SYNC_TIMEOUT = 60_000;

export class TimeTrackingHelper {
	constructor(private readonly company: Company) {}

	/** Waits until Time Tracking lists the employee, so they appear on Who's in and in its employee pickers */
	async waitForEmployeeSync(employeeGuid: string): Promise<void> {
		await expect
			.poll(
				async () =>
					(await getInactiveBlipUsers(this.company.ownerToken)).some((user) => user.userId === employeeGuid),
				{
					message: `Employee ${employeeGuid} never appeared in Time Tracking`,
					timeout: EMPLOYEE_SYNC_TIMEOUT,
					intervals: [2_000, 5_000],
				}
			)
			.toBe(true);
	}

	/** Clocks the employee in at the location now, as an admin does on Who's in. Waits first for Time Tracking to know them. */
	async clockIn(employeeGuid: string, locationId: string): Promise<void> {
		await this.waitForEmployeeSync(employeeGuid);
		await managerClockIn(this.company.ownerToken, employeeGuid, locationId);
	}

	/**
	 * Adds a completed clocking for the employee yesterday, with any breaks. The API rejects a clocking that ends in the
	 * future, and any time yesterday has already passed, so this works whatever time the test runs. Clock-in History's
	 * "Last 7 days" range shows it (WhosInPage.openClockInHistory). Waits first for Time Tracking to know the employee.
	 */
	async addClockingYesterday(employeeGuid: string, clocking: TimeRange, breaks: TimeRange[] = []): Promise<void> {
		await this.waitForEmployeeSync(employeeGuid);

		const yesterday = toApiDate(startOfYesterday());
		const yesterdayAt = (time: string) => `${yesterday}T${time}:00`;

		await addManualClocking(this.company.ownerToken, {
			userId: employeeGuid,
			start: yesterdayAt(clocking.start),
			end: yesterdayAt(clocking.end),
			breaks: breaks.map(({ start, end }) => ({ start: yesterdayAt(start), end: yesterdayAt(end) })),
			notes: null,
		});
	}

	/**
	 * Turns on web clocking (the dashboard Clock in panel), keeping every other setting as it is. Company-wide, so only
	 * the region's company setup calls it (tests/companyConfig.ts). It's never turned back off: other tests rely on it.
	 */
	async ensureWebClockingEnabled(): Promise<void> {
		const settings = await getBlipCompanySettings(this.company.ownerToken);
		if (!settings.webClockingEnabled) {
			await updateBlipCompanySettings(this.company.ownerToken, { ...settings, webClockingEnabled: true });
		}
	}
}
