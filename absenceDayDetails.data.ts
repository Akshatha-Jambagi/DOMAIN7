import { recentMidMonthWednesday, sundayInDecemberNextYear, toCalendarDayHeading, toMonthYear } from 'utils/dates';

// No test books an absence this far ahead (see sundayInDecemberNextYear), so the day is always empty
const emptyDay = sundayInDecemberNextYear();
// The test seeds its own sickness on this day; days 8–21 can be found in the month grid by number alone
const sicknessDay = recentMidMonthWednesday();

export const absenceDayDetailsData = {
	calendarNavLink: 'Calendar',
	emptyDay: {
		date: emptyDay,
		monthHeading: toMonthYear(emptyDay),
		dayHeading: toCalendarDayHeading(emptyDay),
		allTab: 'All (0)',
		shortTermTab: 'Short-term absences (0)',
		longTermTab: 'Long-term absences (0)',
		noAbsencesMessage: 'There are no absences on this day',
	},
	sicknessDay: {
		date: sicknessDay,
		monthHeading: toMonthYear(sicknessDay),
		dayHeading: toCalendarDayHeading(sicknessDay),
		// At least one: other tests' absences on the same day can add to the counts
		allTab: /^All \([1-9]\d*\)$/,
		shortTermTab: /^Short-term absences \([1-9]\d*\)$/,
		sicknessFilterOption: /Sickness \([1-9]\d*\)/,
	},
	absenceType: 'Sickness' as const,
	noteText: 'Automated test leave',
	calendarUrl: /\/calendar/,
	employeeProfileUrl: /\/employee-profile\/\d+\/personaldetails/,
};
