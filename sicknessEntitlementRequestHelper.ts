import { randomLetters } from 'utils/names';
import {
	AssignPatternRequest,
	EntitlementPatternCreateRequest,
	SicknessDateTimeWindow,
	SicknessTimeRequest,
} from 'types/sickness.types';

export const ENTITLEMENT_TYPE_ID = 1;
export const HOURS_ALLOWANCE = 28;
export const MINUTES_ALLOWANCE = 0;

export const FULL_ALLOWANCE = { hours: HOURS_ALLOWANCE, minutes: MINUTES_ALLOWANCE };

/** Next weekday offset from today as YYYY-MM-DD (weekends are moved to the nearest weekday in the direction of travel). */
export function getIsoDateOffset(daysFromToday: number): string {
	const date = new Date();
	date.setDate(date.getDate() + daysFromToday);

	const dayOfWeek = date.getDay();
	if (dayOfWeek === 6) {
		date.setDate(date.getDate() + (daysFromToday < 0 ? -1 : 2));
	} else if (dayOfWeek === 0) {
		date.setDate(date.getDate() + (daysFromToday < 0 ? -2 : 1));
	}

	return date.toISOString().split('T')[0];
}

export function createSicknessTimeRequest(
	startDate?: string,
	startTime?: string,
	endDate?: string,
	endTime?: string,
	overrides?: Partial<SicknessTimeRequest>
): SicknessTimeRequest {
	const defaultDate = new Date().toISOString().split('T')[0];
	const resolvedStartDate = startDate ?? defaultDate;
	const resolvedEndDate = endDate ?? resolvedStartDate;
	return {
		startDate: resolvedStartDate,
		startTime: startTime ?? '19:00',
		endDate: resolvedEndDate,
		endTime: endTime ?? '20:00',
		isOngoing: false,
		isCertified: false,
		duration: { days: 1, hours: 0, minutes: 0 },
		entitlementDeduction: { days: 1, hours: 0, minutes: 0 },
		sicknessPayment: { duration: null, isPaid: false },
		hasDocuments: false,
		...overrides,
	};
}

export function createWorkdaySicknessTimeRequest(
	overrides?: Partial<SicknessTimeRequest>,
	window?: SicknessDateTimeWindow
): SicknessTimeRequest {
	const startDate = window?.startDate;
	const startTime = window?.startTime ?? '09:00';
	const endDate = window?.endDate ?? startDate;
	const endTime = window?.endTime ?? '17:00';

	return createSicknessTimeRequest(startDate, startTime, endDate, endTime, {
		hasDocuments: false,
		...overrides,
	});
}

/** Sickness over a workday where the entitlement deduction (hours) can differ from the sickness duration. */
export function createHoursSicknessRequest(
	deductionHours: number,
	window?: SicknessDateTimeWindow,
	sicknessHours = deductionHours
): SicknessTimeRequest {
	return createWorkdaySicknessTimeRequest(
		{
			duration: { days: null, hours: sicknessHours, minutes: 0 },
			entitlementDeduction: { days: null, hours: deductionHours, minutes: 0 },
		},
		window
	);
}

export function createEntitlementPatternRequest(
	overrides?: Partial<EntitlementPatternCreateRequest>
): EntitlementPatternCreateRequest {
	return {
		patternName: randomLetters(8),
		patternDuration: { days: 28, hours: null, minutes: null },
		entitlementTypeId: 1,
		entitlementPeriodId: 1,
		startDay: 1,
		startMonth: 1,
		absenceTypeId: 3,
		assignees: [],
		...overrides,
	};
}

export function createHoursMinutesPatternRequest(
	hours: number,
	minutes: number,
	employeeGuid?: string,
	overrides?: Partial<EntitlementPatternCreateRequest>
): EntitlementPatternCreateRequest {
	return createEntitlementPatternRequest({
		patternDuration: { days: null, hours, minutes },
		assignees: employeeGuid ? [{ employeeGuid, openingBalance: { days: null, hours, minutes } }] : undefined,
		...overrides,
	});
}

export function createAssignHoursMinutesPatternRequest(
	patternId: number,
	employeeGuid: string,
	hours: number,
	minutes: number
): AssignPatternRequest {
	return {
		patternId,
		absenceTypeId: 3,
		shouldReassign: true,
		assignees: [{ employeeGuid, openingBalance: { days: null, hours, minutes } }],
	};
}
