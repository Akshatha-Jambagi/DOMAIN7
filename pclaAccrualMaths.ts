/**
 * Expected Personal / Carer's Leave balances, worked out from the employee's working time pattern.
 * Ported from the API tests (BrightHR.Api Playwright, personal-carers-leave-allowance/test-data/working-patterns.ts).
 * Dates are ISO YYYY-MM-DD strings in UTC, the time zone the AU API counts days in.
 */

import { AverageWorkingTime, WorkingPatternRequest } from 'types/workingPattern.types';

export const HOURS_WORKED_PER_HOUR_ACCRUED = 26;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const SATURDAY = 6;

const toUtcDay = (isoDate: string) => Date.parse(`${isoDate.split('T')[0]}T00:00:00Z`);

const toIsoDate = (utcDay: number) => new Date(utcDay).toISOString().split('T')[0];

export const todayIsoDate = () => new Date().toISOString().split('T')[0];

// Doesn't skip weekends, so lookups can land on days with no shift
export const addDaysToIsoDate = (isoDate: string, days: number) => toIsoDate(toUtcDay(isoDate) + days * MS_PER_DAY);

export const addYearsToIsoDate = (isoDate: string, years: number) => {
	const date = new Date(toUtcDay(isoDate));
	return toIsoDate(Date.UTC(date.getUTCFullYear() + years, date.getUTCMonth(), date.getUTCDate()));
};

/** Minutes worked on the pattern from the assignment day up to, but not including, the lookup day */
export function workedMinutesBetween(
	workingPattern: WorkingPatternRequest,
	assignmentIsoDate: string,
	lookupIsoDate: string
): number {
	const patternStart = toUtcDay(workingPattern.startDate);
	let workedMinutes = 0;
	for (let day = toUtcDay(assignmentIsoDate); day < toUtcDay(lookupIsoDate); day += MS_PER_DAY) {
		const daysIntoPattern = Math.round((day - patternStart) / MS_PER_DAY);
		const dayOffset =
			((daysIntoPattern % workingPattern.patternLength) + workingPattern.patternLength) %
			workingPattern.patternLength;
		workedMinutes += workingPattern.shifts
			.filter((shift) => shift.dayOffset === dayOffset)
			.reduce((total, shift) => total + shift.workingDurationMinutes, 0);
	}
	return workedMinutes;
}

/**
 * 1 hour accrues per 26 hours worked, rounded once on the total rather than per day.
 * The API rounds like .NET's default Math.Round: halves go to the even minute (52.5 -> 52), unlike JavaScript's Math.round.
 * Worked minutes are whole, so the remainder shows a half exactly without floating point error.
 */
export function toAccruedMinutes(workedMinutes: number): number {
	return roundHalfToEvenDivision(workedMinutes, HOURS_WORKED_PER_HOUR_ACCRUED);
}

/** numerator / denominator for whole, non-negative numbers, rounded like .NET's Math.Round (halves to even), without floating point error */
function roundHalfToEvenDivision(numerator: number, denominator: number): number {
	const whole = Math.floor(numerator / denominator);
	const twiceRemainder = 2 * (numerator % denominator);
	if (twiceRemainder > denominator) return whole + 1;
	if (twiceRemainder === denominator) return whole + (whole % 2);
	return whole;
}

const DAYS_PER_WEEK = 7;

const daysBetween = (fromIsoDate: string, toIsoDate: string) =>
	Math.round((toUtcDay(toIsoDate) - toUtcDay(fromIsoDate)) / MS_PER_DAY);

/**
 * Variable hours employees have no working time pattern. Every calendar day, weekends included, counts as a seventh of
 * their average week worked, from the assignment day up to (not including) the lookup day. The total is accrued at
 * 1 hour per 26 and rounded once, as an exact fraction: days x week / (7 x 26).
 * Measured against the API: a 2250m week accrues 12m after 1 day, 25m after 2 and 87m after 7, never rounded per day.
 */
export function variableHoursAccruedMinutes(
	averageWeekMinutes: number,
	assignmentIsoDate: string,
	lookupIsoDate: string
): number {
	return roundHalfToEvenDivision(
		daysBetween(assignmentIsoDate, lookupIsoDate) * averageWeekMinutes,
		DAYS_PER_WEEK * HOURS_WORKED_PER_HOUR_ACCRUED
	);
}

/** Exact, unrounded accrual for a variable hours employee, to measure rounding against */
export function variableHoursExactAccruedMinutes(
	averageWeekMinutes: number,
	assignmentIsoDate: string,
	lookupIsoDate: string
): number {
	return (
		(daysBetween(assignmentIsoDate, lookupIsoDate) * averageWeekMinutes) /
		(DAYS_PER_WEEK * HOURS_WORKED_PER_HOUR_ACCRUED)
	);
}

/** Expected total for a variable hours employee on an accrual pattern with a 1 January anniversary, as expectedAccrualTotalMinutes */
export function expectedVariableHoursAccrualTotalMinutes(
	averageWeekMinutes: number,
	assignmentIsoDate: string,
	lookupIsoDate: string,
	yearlyAllowanceMinutes: number,
	openingBalanceMinutes = 0
): number {
	return (
		openingBalanceMinutes +
		variableHoursAccruedMinutes(averageWeekMinutes, assignmentIsoDate, lookupIsoDate) +
		yearlyAllowanceMinutes * countAnniversariesBetween(assignmentIsoDate, lookupIsoDate)
	);
}

export function expectedAccruedMinutes(
	workingPattern: WorkingPatternRequest,
	assignmentIsoDate: string,
	lookupIsoDate: string
): number {
	return toAccruedMinutes(workedMinutesBetween(workingPattern, assignmentIsoDate, lookupIsoDate));
}

export const hasShiftOn = (workingPattern: WorkingPatternRequest, isoDate: string) =>
	workedMinutesBetween(workingPattern, isoDate, addDaysToIsoDate(isoDate, 1)) > 0;

export function nextWorkingDayAfter(workingPattern: WorkingPatternRequest, isoDate: string): string {
	let day = addDaysToIsoDate(isoDate, 1);
	while (!hasShiftOn(workingPattern, day)) day = addDaysToIsoDate(day, 1);
	return day;
}

/** The first Saturday after the given day */
export function nextSaturdayAfter(isoDate: string): string {
	let day = addDaysToIsoDate(isoDate, 1);
	while (new Date(toUtcDay(day)).getUTCDay() !== SATURDAY) day = addDaysToIsoDate(day, 1);
	return day;
}

/** Days from the assignment day through one full pattern cycle, so every shift and rest day in the cycle is covered once */
export const getPatternCycleDates = (workingPattern: WorkingPatternRequest, assignmentIsoDate: string) =>
	Array.from({ length: workingPattern.patternLength }, (_, index) => addDaysToIsoDate(assignmentIsoDate, index));

/**
 * The first lookup day where the time worked accrues an exact half minute that rounds down to an even minute
 * (e.g. 1365m worked / 26 = 52.5 -> 52), so .NET's rounding and JavaScript's Math.round disagree.
 */
export function findRoundingTieLookupDate(
	workingPattern: WorkingPatternRequest,
	assignmentIsoDate: string,
	maxDays: number
) {
	for (let offset = 1; offset <= maxDays; offset++) {
		const lookupDate = addDaysToIsoDate(assignmentIsoDate, offset);
		const workedMinutes = workedMinutesBetween(workingPattern, assignmentIsoDate, lookupDate);
		const isHalf = 2 * (workedMinutes % HOURS_WORKED_PER_HOUR_ACCRUED) === HOURS_WORKED_PER_HOUR_ACCRUED;
		if (isHalf && Math.floor(workedMinutes / HOURS_WORKED_PER_HOUR_ACCRUED) % 2 === 0) {
			return { lookupDate, workedMinutes };
		}
	}
	throw new Error(
		`No accrual rounding tie within ${maxDays} days of ${assignmentIsoDate} on "${workingPattern.name}"`
	);
}

/** 1 January anniversaries after the assignment day, up to and including the lookup day */
export function countAnniversariesBetween(assignmentIsoDate: string, lookupIsoDate: string): number {
	let count = 0;
	for (let year = Number(assignmentIsoDate.slice(0, 4)) + 1; `${year}-01-01` <= lookupIsoDate; year++) count++;
	return count;
}

/**
 * Expected total on an accrual pattern with a 1 January anniversary: the opening balance, plus what's accrued, plus the
 * yearly allowance for each anniversary passed. Counting anniversaries keeps runs in late December from failing.
 */
export function expectedAccrualTotalMinutes(
	workingPattern: WorkingPatternRequest,
	assignmentIsoDate: string,
	lookupIsoDate: string,
	yearlyAllowanceMinutes: number,
	openingBalanceMinutes = 0
): number {
	return (
		openingBalanceMinutes +
		expectedAccruedMinutes(workingPattern, assignmentIsoDate, lookupIsoDate) +
		yearlyAllowanceMinutes * countAnniversariesBetween(assignmentIsoDate, lookupIsoDate)
	);
}

/**
 * The selected anniversary day of 1 January (ACCRUAL_PATTERN's openingBalanceEndsOn): the next one after today,
 * or that many years after it.
 */
export function getSelectedAnniversaryDates(yearsAfterFirstAnniversary = 0) {
	const year = new Date().getUTCFullYear() + 1 + yearsAfterFirstAnniversary;
	return { dayBefore: `${year - 1}-12-31`, onAnniversary: `${year}-01-01` };
}

/** Average week and day for the employee contract, so it agrees with the pattern they're on */
export function getAverageWorkingTime(workingPattern: WorkingPatternRequest): AverageWorkingTime {
	const patternMinutes = workingPattern.shifts.reduce((total, shift) => total + shift.workingDurationMinutes, 0);
	const toHoursAndMinutes = (minutes: number) => ({
		hours: Math.floor(minutes / 60),
		minutes: Math.round(minutes % 60),
	});
	return {
		averageWorkingWeek: toHoursAndMinutes(patternMinutes / (workingPattern.patternLength / 7)),
		averageWorkingDay: toHoursAndMinutes(patternMinutes / workingPattern.shifts.length),
	};
}

/** A balance in minutes as the add sickness screen shows it, e.g. "9h 14m" or "-4h 0m" */
export function formatBalance(minutes: number): string {
	const absMinutes = Math.abs(minutes);
	return `${minutes < 0 ? '-' : ''}${Math.floor(absMinutes / 60)}h ${absMinutes % 60}m`;
}

/** Minutes from a balance as the add sickness screen shows it; NaN for its "--" placeholder */
export function parseBalance(text: string | null): number {
	const match = /^(-?)(\d+)h (\d+)m$/.exec(text?.trim() ?? '');
	if (!match) return NaN;
	const minutes = Number(match[2]) * 60 + Number(match[3]);
	return match[1] ? -minutes : minutes;
}
