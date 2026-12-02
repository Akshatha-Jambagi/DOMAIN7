/**
 * Sickness Test Helper
 * Seeds sickness absences via the API so calendar tests have known absence data
 */

import { parseISO } from 'date-fns';
import { Company } from 'types/company.types';
import { toApiDate } from 'utils/dates';
import { EntitlementPeriodId } from 'types/sickness.types';
import { createSickness, deleteSickness } from 'services/sicknessApi';
import { assignEntitlementPattern, createEntitlementPattern } from 'services/entitlementApi';
import {
	FULL_ALLOWANCE,
	createAssignHoursMinutesPatternRequest,
	createHoursMinutesPatternRequest,
	createWorkdaySicknessTimeRequest,
	getIsoDateOffset,
} from 'helpers/sicknessEntitlementRequestHelper';
import { extractSicknessGuid, waitForActivePatternToSwitch } from 'helpers/sicknessEntitlementHelper';
import { PclaHelper } from 'helpers/pclaHelper';

export class SicknessHelper {
	constructor(private readonly company: Company) {}

	/**
	 * Create a fixed hours/minutes sickness entitlement pattern on the full allowance, assign it to the employee and wait
	 * for it to become active. Returns the pattern id.
	 */
	async assignNewPattern(employeeGuid: string): Promise<number> {
		const patternRequest = createHoursMinutesPatternRequest(FULL_ALLOWANCE.hours, FULL_ALLOWANCE.minutes);
		const patternId = (
			(await (await createEntitlementPattern(this.company.ownerToken, patternRequest)).json()) as { id: number }
		).id;
		await assignEntitlementPattern(
			this.company.ownerToken,
			patternId,
			createAssignHoursMinutesPatternRequest(
				patternId,
				employeeGuid,
				FULL_ALLOWANCE.hours,
				FULL_ALLOWANCE.minutes
			)
		);
		await waitForActivePatternToSwitch(this.company.ownerToken, employeeGuid, patternId);
		return patternId;
	}

	/**
	 * Create the same fixed hours/minutes pattern on the full allowance as assignNewPattern, with nobody on it, for tests
	 * that assign employees through the screen. Returns its id and its random name.
	 */
	async createUnassignedPattern(): Promise<{ id: number; name: string }> {
		return new PclaHelper(this.company).createUnassignedPattern({});
	}

	/** As createUnassignedPattern, but over a rolling 12 months rather than a fixed year */
	async createUnassignedRollingPattern(): Promise<{ id: number; name: string }> {
		return new PclaHelper(this.company).createUnassignedPattern({
			entitlementPeriodId: EntitlementPeriodId.Rolling,
		});
	}

	async waitForActivePattern(employeeGuid: string, patternId: number): Promise<void> {
		await waitForActivePatternToSwitch(this.company.ownerToken, employeeGuid, patternId);
	}

	/** Record a sickness on a weekday about a week ago, inside the 12 months a rolling pattern looks back over */
	async recordSicknessLastWeek(employeeGuid: string): Promise<string> {
		return this.createSingleDaySickness(
			employeeGuid,
			parseISO(getIsoDateOffset(-7)),
			'Recorded before the pattern'
		);
	}

	/**
	 * Record a single-day 09:00–17:00 sickness for an hours-based employee and return its GUID
	 */
	async createSingleDaySickness(employeeGuid: string, date: Date, notes: string): Promise<string> {
		// Hours employees need the duration in hours with days null; the builder's days-based default is rejected
		const eightHours = { days: null, hours: 8, minutes: 0 };
		// No entitlement deduction: the employee has no sickness entitlement pattern, and the API rejects a deduction
		// without one (ENT_ASSIGNMENT_NOT_FOUND). Left undefined, the builder's default is dropped from the request body.
		const request = createWorkdaySicknessTimeRequest(
			{ notes, duration: eightHours, entitlementDeduction: undefined },
			{ startDate: toApiDate(date) }
		);
		const response = await createSickness(this.company.ownerToken, employeeGuid, request);
		return extractSicknessGuid(response);
	}

	async deleteSickness(employeeGuid: string, sicknessGuid: string): Promise<void> {
		// The endpoint returns 200, not the service's 204 default; a mismatch retries and then 404s on the already-deleted sickness
		await deleteSickness(this.company.ownerToken, employeeGuid, sicknessGuid, 200);
	}
}
