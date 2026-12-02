/**
 * Rota Test Helper
 * Orchestrates rota setup and management for tests
 */

import { Company } from 'types/company.types';
import { monthFromNow, toApiDate } from 'utils/dates';
import { uniqueName } from 'utils/names';
import { RotaRequest, RotaShiftRequest, RotaShiftSlotRequest } from 'types/rota.types';
import { Employee } from 'services/employeeApi';
import {
	addRota,
	addEmployeeToRota,
	addShiftToRota,
	addEmployeeToShift,
	publishRota,
	openShiftSetting,
} from 'services/rotaApi';

// A calendar month rota is sent with a 31-day duration whatever the month's length
const CALENDAR_MONTH_DURATION_IN_DAYS = 31;
const DAYS_IN_A_WEEK = 7;

/**
 * How long a rota runs:
 * - `{ calendarMonth: true }`: this calendar month, from the 1st
 * - `{ weeks: 1 }`: whole weeks, starting today
 */
export type RotaLength = { calendarMonth: true } | { weeks: number };

const DEFAULT_ROTA_SHIFT_TIMES = {
	start: '09:00',
	end: '17:00',
};

const DEFAULT_ROTA_BREAK_DURATION = {
	minutes: 0,
};

const DEFAULT_NULL_ROTA_SHIFT_LABEL = {
	colorHex: '#000000',
	label: null,
};

/**
 * A rota request body with a unique name. The dates are worked out on each call, not when the module loads.
 */
function generateRotaRequestBody(length: RotaLength): RotaRequest {
	const name = uniqueName('testing');
	if ('calendarMonth' in length) {
		return {
			name,
			startLocalDate: toApiDate(monthFromNow(0)),
			duration: CALENDAR_MONTH_DURATION_IN_DAYS,
			isCalendarMonth: true,
		};
	}
	return {
		name,
		startLocalDate: toApiDate(new Date()),
		duration: length.weeks * DAYS_IN_A_WEEK,
		isCalendarMonth: false,
	};
}

/**
 * Generate a shift request with an employee assigned
 */
function generateShiftWithEmployeeRequestBody(
	employeeGuid: string,
	employeeFullName: string,
	date: string
): RotaShiftRequest {
	return {
		startLocalDateTime: `${date}T${DEFAULT_ROTA_SHIFT_TIMES.start}`,
		endLocalDateTime: `${date}T${DEFAULT_ROTA_SHIFT_TIMES.end}`,
		participants: [
			{
				guid: employeeGuid,
				name: employeeFullName,
			},
		],
		notes: null,
		label: { ...DEFAULT_NULL_ROTA_SHIFT_LABEL },
		breakDuration: { ...DEFAULT_ROTA_BREAK_DURATION },
	};
}

/**
 * Generate a shift slot request body for today (the date is worked out on each call, not when the module loads)
 */
function generateShiftSlotRequestBody(): RotaShiftSlotRequest {
	const today = toApiDate(new Date());
	return {
		startLocalDateTime: `${today}T${DEFAULT_ROTA_SHIFT_TIMES.start}`,
		endLocalDateTime: `${today}T${DEFAULT_ROTA_SHIFT_TIMES.end}`,
		participants: [],
		notes: null,
		label: { ...DEFAULT_NULL_ROTA_SHIFT_LABEL },
		breakDuration: { ...DEFAULT_ROTA_BREAK_DURATION },
	};
}

/**
 * Rota Helper class for orchestrating rota setup in tests
 */
export class RotaHelper {
	constructor(private readonly company: Company) {}

	/**
	 * Set up a published rota with the employee on it and one 09:00 - 17:00 shift for them on the rota's first day,
	 * e.g. setUpRota(hoursEmployee, { calendarMonth: true }) or setUpRota(hoursEmployee, { weeks: 1 })
	 */
	async setUpRota(
		employee: Pick<Employee, 'guid' | 'name'>,
		length: RotaLength
	): Promise<{ rotaGuid: string; rotaName: string }> {
		const rotaRequest = generateRotaRequestBody(length);
		const rotaName = rotaRequest.name;

		// Create the rota
		const rotaData = await addRota(this.company.ownerToken, rotaRequest);
		const rotaGuid = rotaData.guid as string;

		// Add employee to rota
		await addEmployeeToRota(this.company.ownerToken, rotaGuid, employee.guid);

		// Add shift slot
		const shiftSlotBody = generateShiftSlotRequestBody();
		await addShiftToRota(this.company.ownerToken, rotaGuid, shiftSlotBody);

		// Add employee to shift
		const shiftRequest = generateShiftWithEmployeeRequestBody(
			employee.guid,
			employee.name,
			rotaRequest.startLocalDate
		);
		await addEmployeeToShift(this.company.ownerToken, rotaGuid, shiftRequest);

		// Publish the rota
		await publishRota(this.company.ownerToken, rotaGuid);

		return { rotaGuid, rotaName };
	}

	/**
	 * Enable the company-wide open shifts setting via API
	 */
	async enableOpenShifts(): Promise<void> {
		await openShiftSetting(this.company.ownerToken, { openShifts: true });
	}
}
