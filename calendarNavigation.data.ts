import { monthFromNow, sundayInDecemberNextYear, toDatePickerParts, toMonthYear } from 'utils/dates';

// Relative to today so the data never goes stale. December next year is the last month the calendar goes to.
const thisMonth = monthFromNow(0);
const nextMonth = monthFromNow(1);
const lastMonth = monthFromNow(-1);
const decemberNextYear = sundayInDecemberNextYear();

export const calendarNavigationData = {
	calendarNavLink: 'Calendar',
	calendarTab: 'Calendar',
	calendarUrl: /\/calendar(\/calendar)?$/,
	legend: {
		annualLeave: 'Annual leave',
		sickness: 'Sickness',
		lateness: 'Lateness',
		toil: 'TOIL',
		otherAbsence: 'Other absence',
		pending: 'Pending',
	},
	thisMonthHeading: toMonthYear(thisMonth),
	nextMonth: {
		heading: toMonthYear(nextMonth),
		month: toDatePickerParts(nextMonth).month,
		year: toDatePickerParts(nextMonth).year,
	},
	lastMonthHeading: toMonthYear(lastMonth),
	targetMonth: {
		month: toDatePickerParts(decemberNextYear).month,
		year: toDatePickerParts(decemberNextYear).year,
		heading: toMonthYear(decemberNextYear),
	},
};
