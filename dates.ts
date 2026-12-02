import {
	addDays,
	addMonths,
	addWeeks,
	format,
	isAfter,
	isWeekend,
	isWednesday,
	nextSaturday,
	nextSunday,
	nextWednesday,
	setDate,
	startOfMonth,
	startOfToday,
	startOfYear,
	subMonths,
} from 'date-fns';

// England & Wales and Ireland public holidays that fall on a fixed date. The moveable ones (bank holiday Mondays,
// Good Friday, Easter Monday) never land on a Wednesday, so these are the only ones a Wednesday can hit.
const fixedDatePublicHolidays = ['01-01', '03-17', '12-25', '12-26'];

const isFixedDatePublicHoliday = (date: Date) => fixedDatePublicHolidays.includes(format(date, 'MM-dd'));

/**
 * A Wednesday relative to today: 0 is the next Wednesday, 1 the one after, -2 is one to two weeks ago.
 * Wednesdays are always working days in the standard Mon–Fri pattern; if one is a public holiday it moves a week further from today.
 */
export function workingWednesday(weeksFromNow: number): Date {
	let date = addWeeks(nextWednesday(startOfToday()), weeksFromNow);
	while (isFixedDatePublicHoliday(date)) {
		date = addWeeks(date, weeksFromNow < 0 ? -1 : 1);
	}
	return date;
}

/** A Saturday relative to today: 0 is the next Saturday, -2 is one to two weeks ago */
export function weekendSaturday(weeksFromNow: number): Date {
	return addWeeks(nextSaturday(startOfToday()), weeksFromNow);
}

/** The Sunday straight after weekendSaturday(weeksFromNow), so the two make one weekend */
export function weekendSunday(weeksFromNow: number): Date {
	return addDays(weekendSaturday(weeksFromNow), 1);
}

/**
 * The latest working Wednesday on or before today that falls on the 8th–21st of this month, or of last month if this
 * month has none yet. Days 8–21 never appear twice in a month grid (overflow days from neighbouring months are 1–6 and
 * 22–31), so the calendar day cell can be found by its day number alone.
 */
export function recentMidMonthWednesday(): Date {
	const today = startOfToday();
	for (const monthStart of [startOfMonth(today), startOfMonth(subMonths(today, 1))]) {
		for (let day = 21; day >= 8; day -= 1) {
			const date = setDate(monthStart, day);
			if (isWednesday(date) && !isAfter(date, today) && !isFixedDatePublicHoliday(date)) {
				return date;
			}
		}
	}
	throw new Error('No mid-month Wednesday found in this or last month');
}

/** The first day of a month relative to this one: 0 is this month, 1 next month, -1 last month */
export function monthFromNow(months: number): Date {
	return startOfMonth(addMonths(startOfToday(), months));
}

/**
 * The Sunday on the 8th–14th of December next year. December next year is the last month the calendar goes to, and
 * tests only book absences within weeks of today, so no test's absence falls on this day. Days 8–14 never appear
 * twice in a month grid, so the calendar day cell can be found by its day number alone.
 */
export function sundayInDecemberNextYear(): Date {
	const seventhOfDecemberNextYear = new Date(startOfToday().getFullYear() + 1, 11, 7);
	return nextSunday(seventhOfDecemberNextYear);
}

/** A date as the date picker's month and year selects and day tooltip name it, e.g. July, 2025 and "Tue Jul 01" */
export const toDatePickerParts = (date: Date) => ({
	month: format(date, 'MMMM'),
	year: format(date, 'yyyy'),
	dayTitle: format(date, 'EEE MMM dd'),
});

/** Formats a date as the app's date inputs expect it, e.g. 05/03/2026 */
export const toInputDate = (date: Date) => format(date, 'dd/MM/yyyy');

/** Formats a date as the API expects it in request bodies and query strings, e.g. 2026-03-05 */
export const toApiDate = (date: Date) => format(date, 'yyyy-MM-dd');

/** A day as an absence list (absence history, Next up) names it, e.g. Thu 05 Mar 2026 */
export const toAbsenceListDate = (date: Date) => format(date, 'EEE dd MMM yyyy');

/** A full 09:00–17:00 working day as an absence list shows it, e.g. Thu 05 Mar 2026, 09:00 - 17:00 */
export const toAbsenceListWorkingDay = (date: Date) => `${toAbsenceListDate(date)}, 09:00 - 17:00`;

/** A day without its year, as absence summaries and confirmation screens name it, e.g. Thu 05 Mar */
export const toShortDayDate = (date: Date) => format(date, 'EEE dd MMM');

/** Today's date as the dashboard header shows it, e.g. Thu 5th Mar 2026 */
export const toDashboardDate = (date: Date) => format(date, 'EEE do MMM yyyy');

/** A month and year as the calendar's month heading shows it, e.g. March 2026 */
export const toMonthYear = (date: Date) => format(date, 'MMMM yyyy');

/** A day as the calendar's day details heading names it, e.g. Thursday 05 March */
export const toCalendarDayHeading = (date: Date) => format(date, 'EEEE dd MMMM');

/** A day as the rota table view's day tiles name it, e.g. 05 Mar in "05 Mar - <employee name>" */
export const toRotaTableDay = (date: Date) => format(date, 'dd MMM');

/** A rota's start date as the "Select a rota to copy" list names it, e.g. Thu 05 Mar 2026 in "Thu 05 Mar 2026 - <rota name>" */
export const toCopyRotaListDate = (date: Date) => format(date, 'EEE dd MMM yyyy');

/** A day as the sickness summary and confirmation show it, before the time, e.g. Thu, 05 Mar 2026 */
export const toSicknessSummaryDate = (date: Date) => format(date, 'EEE, dd MMM yyyy');

/** A day as the scheduled termination confirmation names it, e.g. Thursday 05 March 2026 */
export const toTerminationScheduledDate = (date: Date) => format(date, 'EEEE dd MMMM yyyy');

/** A day as the contract wizard's summary shows the new contract's start, e.g. 05 March 2026 */
export const toContractSummaryDate = (date: Date) => format(date, 'dd MMMM yyyy');

const isInThisYear = (date: Date) => date.getFullYear() === startOfToday().getFullYear();

/**
 * Like workingWednesday, but always in the current calendar year, which is all the employee profile's absence list
 * shows. A Wednesday that lands in next year (late December) or last year (early January) moves a week at a time
 * toward today until it is in this year, so it can end up on the other side of today from the one asked for.
 */
export function workingWednesdayThisYear(weeksFromNow: number): Date {
	let date = workingWednesday(weeksFromNow);
	while (!isInThisYear(date) || isFixedDatePublicHoliday(date)) {
		date = addWeeks(date, isAfter(date, startOfToday()) ? -1 : 1);
	}
	return date;
}

/** Like weekendSaturday, but with the Saturday and the Sunday after it both in the current calendar year */
export function weekendSaturdayThisYear(weeksFromNow: number): Date {
	let saturday = weekendSaturday(weeksFromNow);
	while (!isInThisYear(saturday) || !isInThisYear(addDays(saturday, 1))) {
		saturday = addWeeks(saturday, isAfter(saturday, startOfToday()) ? -1 : 1);
	}
	return saturday;
}

/** The Sunday after weekendSaturdayThisYear(weeksFromNow) */
export function weekendSundayThisYear(weeksFromNow: number): Date {
	return addDays(weekendSaturdayThisYear(weeksFromNow), 1);
}

/**
 * A working day on or before today, in the current calendar year: two weeks ago, or the first working day of the year
 * if that is later. Nothing later than today, as lateness can't be added for a future day. On 1-3 January there may be
 * no working day yet, so it is today.
 */
export function pastWorkingDayThisYear(): Date {
	const today = startOfToday();
	const twoWeeksAgo = addWeeks(today, -2);
	const yearStart = startOfYear(today);
	let date = isAfter(yearStart, twoWeeksAgo) ? yearStart : twoWeeksAgo;
	while (isWeekend(date) || isFixedDatePublicHoliday(date)) {
		date = addDays(date, 1);
	}
	return isAfter(date, today) ? today : date;
}

/** A day as the date picker names it for a click, e.g. Wednesday, 19 Nov */
export const toDatePickerDayLabel = (date: Date) => format(date, 'EEEE, d MMM');
