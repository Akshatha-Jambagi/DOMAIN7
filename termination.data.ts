import { toInputDate, toTerminationScheduledDate, workingWednesday } from 'utils/dates';

// A month ahead, so the termination is scheduled rather than immediate
const terminationDay = workingWednesday(4);

export const terminationData = {
	terminationDate: toInputDate(terminationDay),
	reason: 'Resigned',
	details: 'Employee resigned to pursue another opportunity.',
	expectedScheduledDate: toTerminationScheduledDate(terminationDay),
};

// The calculator works from its own dates, not the employee's saved termination, and accepts past ones. It returns
// entitlement ÷ days in the holiday year × days worked, rounded up to the half hour, so a fixed non-leap holiday year
// gives the same answer on any day: 200 ÷ 365 × 273 days (1 Jan to 30 Sep) is 149.6, shown as 150.
export const holidayCalculationData = {
	terminationDate: '30/09/2026',
	annualHolidayEntitlement: '200',
	holidayYearStartDate: '01/01/2026',
	expectedResultText: 'to be 150 hours',
};
