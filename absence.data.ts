import {
	toAbsenceListDate,
	toAbsenceListWorkingDay,
	toInputDate,
	toShortDayDate,
	pastWorkingDayThisYear,
	toSicknessSummaryDate,
	weekendSaturdayThisYear,
	weekendSundayThisYear,
	workingWednesday,
	workingWednesdayThisYear,
} from 'utils/dates';

// Relative to today so the data never goes stale: annual leave is booked ahead, everything else is normally in the
// past. Upcoming absences are listed on the profile under Current & future; past ones under Absence history. The
// profile lists this calendar year only, so in early January, when "two weeks ago" is last year, the dates below
// move to the first days of this year instead (the specs open the history either way):
// - sickness and other absence can be added for a future day (the app's date pickers go to the end of next year),
//   so they move forward to the first weekend and Wednesday of the year, which may be upcoming
// - lateness can't be in the future (its date picker stops at today), so it takes the first working day of the year
//   up to today. On 1-3 January there may be none, and it falls back to today.
const annualLeaveDay = workingWednesday(2);
const sicknessStart = weekendSaturdayThisYear(-2);
const sicknessEnd = weekendSundayThisYear(-2);
const otherAbsenceDay = workingWednesdayThisYear(-2);
const latenessDay = pastWorkingDayThisYear();
const latenessHours = '0';
const latenessMinutes = '30';

export const annualLeaveData = {
	day: annualLeaveDay,
	startDate: toInputDate(annualLeaveDay),
	endDate: toInputDate(annualLeaveDay),
	description: 'Automated test leave',
	expectedDateText: `${toShortDayDate(annualLeaveDay)} 09:00 - 17:`,
	// Test employees are on the "E2E Mon-Fri 9-5" pattern, 09:00-17:00 with a 60-minute break, so a 09:00-17:00 day
	// deducts 7 hrs
	expectedDeductionText: 'and 7 hrs will be deducted',
	// The profile's absence list, e.g. "Wed 02 Dec 2026, 09:00 - 17:00"
	expectedDayInList: toAbsenceListWorkingDay(annualLeaveDay),
};

export const sicknessData = {
	reason: 'Cold / flu',
	startDate: toInputDate(sicknessStart),
	endDate: toInputDate(sicknessEnd),
	startTime: '09:00',
	endTime: '17:00',
	notes: 'Automated test sickness',
	expectedHeading: 'Sickness added for',
	// The confirmation's summary, e.g. "Sat, 07 Nov 2026 09:00"
	expectedStartText: `${toSicknessSummaryDate(sicknessStart)} 09:`,
	expectedEndText: `${toSicknessSummaryDate(sicknessEnd)} 17:`,
	// A weekend in the absence list only gives the year on its last day, e.g. "Sat 07 Nov - Sun 08 Nov 2026"
	expectedDayInList: toAbsenceListDate(sicknessEnd),
};

export const latenessData = {
	date: toInputDate(latenessDay),
	hours: latenessHours,
	minutes: latenessMinutes,
	description: 'Automated test lateness',
	// Each confirmation line follows the employee's first name
	expectedAddedFor: 'You have added this lateness for',
	expectedLateBy: ` was late by ${latenessHours} hrs ${latenessMinutes} mins on ${toShortDayDate(latenessDay)}.`,
	expectedDayInList: toAbsenceListDate(latenessDay),
};

export const otherAbsenceData = {
	startDate: toInputDate(otherAbsenceDay),
	endDate: toInputDate(otherAbsenceDay),
	description: 'Automated test other',
	expectedAddedFor: 'You have added this other absence for',
	// 09:00-17:00 less the pattern's 60-minute break; see annualLeaveData.expectedDeductionText above
	expectedWasOff: ` was off on ${toShortDayDate(otherAbsenceDay)} 09:00 - 17:00 for 7 hrs.`,
	expectedDayInList: toAbsenceListWorkingDay(otherAbsenceDay),
};
