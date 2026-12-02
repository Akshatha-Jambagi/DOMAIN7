import { toInputDate, workingWednesday } from 'utils/dates';
import { uniqueName } from 'utils/names';

// Overtime paid rather than given as TOIL
export const overtimeData = {
	startTime: '09:00',
	endTime: '17:30',
	hours: '8',
	minutes: '30',
	notes: 'Automated test overtime',
	reward: 'Payable',
	// "Overtime logged"
	expectedLoggedText: '8h 30m',
};

// The TOIL page's address, which "Use TOIL" opens
export const toilNavigationData = {
	toilPageUrl: /\/toil\//,
};

// Overtime rewarded as TOIL. The employee is new each test, so their TOIL balance starts at 0h 0m. An overtime entry is
// found by its notes.
export const toilOvertimeData = {
	// The Log overtime form: 18:00 to 20:00 today, 2 hours of TOIL
	startTime: '18:00',
	endTime: '20:00',
	hours: '2',
	minutes: '0',
	notes: uniqueName('TOIL overtime'),
	reward: 'TOIL',
	// Overtime set up through the API is the same 2 hours
	setUpHours: 2,
	twoHoursBalance: '2h 0m',
	// Editing changes it to 3 hours
	newHours: '3',
	threeHoursBalance: '3h 0m',
	emptyBalance: '0h 0m',
	cancelReason: 'Automated test: logged by mistake',
};

// Booking TOIL from a balance of 3 hours, logged through the API. 2 hours are taken on an upcoming working day, so the
// booking is in the future and doesn't overlap the overtime, which is logged today from 18:00.
export const useToilData = {
	setUpHours: 3,
	setUpNotes: uniqueName('TOIL overtime'),
	threeHoursBalance: '3h 0m',
	date: toInputDate(workingWednesday(2)),
	startTime: '09:00',
	endTime: '11:00',
	hours: '2',
	minutes: '0',
	oneHourBalance: '1h 0m',
};
