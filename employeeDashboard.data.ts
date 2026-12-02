import { toAbsenceListWorkingDay, workingWednesday, workingWednesdayThisYear } from 'utils/dates';

// The balance check needs a day in the current leave year (January to December), because My summary shows this year's
// balance. In the last days of December the next working Wednesday is in January, so the day before it is used. That
// day is in the past, which is fine: the balance still drops.
const balanceDay = workingWednesdayThisYear(0);

// "Next up" needs a future day, in any year. The next working Wednesday comes before most public holidays, which "Next
// up" also shows, so a bank holiday Monday or Good Friday between today and this day would show instead.
const nextUpDay = workingWednesday(0);

export const employeeDashboardData = {
	balanceDay,
	// The employee's standard working pattern is 09:00 to 17:00 with a 60-minute break, so a 09:00 to 17:00 day of leave
	// deducts 7 hours
	balanceDayDeductionInMinutes: 7 * 60,

	nextUpDay,
	// "Next up" on My summary after the booking, e.g. "Annual leave Wed 25 Nov 2026, 09:00 - 17:00"
	nextUpAbsenceType: 'Annual leave',
	nextUpDayText: toAbsenceListWorkingDay(nextUpDay),
};
