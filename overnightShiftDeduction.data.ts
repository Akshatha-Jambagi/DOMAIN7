import { addDays, previousFriday, startOfToday, subWeeks } from 'date-fns';
import { toApiDate, toInputDate, toShortDayDate } from 'utils/dates';
import { WorkingPatternRequest } from 'types/workingPattern.types';
import { VariableContractRequest } from 'types/contract.types';

// Input values and expected text for overnightShiftDeduction.spec.ts (SBB-786)

// 2024-09-09 is a Monday, so dayOffset 4 is Friday and 5 is Saturday. Public holidays are worked, so a holiday never
// changes the deduction.
const nightShift = { startPoint: '20:00:00', workingDurationMinutes: 720, breakDurationMinutes: 0 };
export const overnightPattern: WorkingPatternRequest = {
	name: 'Fri and Sat nights 20:00-08:00',
	isDefault: false,
	patternLength: 7,
	startDate: '2024-09-09',
	publicHolidayPolicy: 'Worked',
	shifts: [
		{ ...nightShift, dayOffset: 4 },
		{ ...nightShift, dayOffset: 5 },
	],
};

// The employee becomes variable from today. The company's full-time week is 40 hours with a 200-hour leave entitlement,
// so the pattern's 24-hour week gives 120 hours.
export const variableContract: VariableContractRequest = {
	effectiveFrom: toApiDate(startOfToday()),
	annualEntitlement: { hours: 120, minutes: 0 },
	combinedProRataAnnualEntitlement: { hours: 120, minutes: 0 },
	averageWorkingWeek: { hours: 24, minutes: 0 },
	fullTimeEquivalentAnnualEntitlement: { hours: 200, minutes: 0 },
	fullTimeEquivalentWorkingWeek: { hours: 40, minutes: 0 },
	minimumDaysPerWeek: 2,
	reasonKey: 'other',
	note: 'Automated test: fixed to variable',
	employmentType: 'Variable',
};

// A Friday at least a week ago, so the whole shift, to Saturday 08:00, falls while the employee was still fixed
const shiftStart = subWeeks(previousFriday(startOfToday()), 1);
const shiftEnd = addDays(shiftStart, 1);

export const overnightShiftDeductionData = {
	fridayInForm: toInputDate(shiftStart),
	saturdayInForm: toInputDate(shiftEnd),

	// The form fills the times from the pattern. A shift that runs past midnight shows as ending at 23:59.
	fridayShiftStartTime: '20:00',
	fridayShiftEndTimeInForm: '23:59',
	shiftEndTime: '08:00',

	// The summary names the end date once the form has applied it, e.g. "Sat 08 Aug"
	saturdayInSummary: toShortDayDate(shiftEnd),

	// The summary, e.g. "off from Fri 07 Aug, 20:00 until Sat 08 Aug, 08:00 and 12 hrs will be deducted"
	expectedFrom: `${toShortDayDate(shiftStart)}, 20:00`,
	expectedUntil: `${toShortDayDate(shiftEnd)}, 08:00`,
	expectedDeduction: '12 hrs will be deducted',
};
