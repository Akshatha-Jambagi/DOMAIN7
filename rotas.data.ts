import { monthFromNow, toCopyRotaListDate, toInputDate, toMonthYear, toRotaTableDay } from 'utils/dates';

// Dates are functions rather than constants, so a long run that crosses midnight uses the day each test runs on
export const rotasData = {
	rotasNavLabel: 'Rotas & shifts',

	// Filling in the create rota form
	newRotaName: 'Test Rota',
	calendarMonthDuration: 'Calendar month',
	// This month as the "Select month" list names it, e.g. November 2026
	thisMonthOption: () => toMonthYear(new Date()),

	// The day of the employee's shift as the table view's day tiles name it. RotaHelper.setUpRota puts the shift on the
	// rota's first day: the 1st for a calendar month rota, today for a rota of whole weeks.
	calendarMonthShiftDay: () => toRotaTableDay(monthFromNow(0)),
	weekRotaShiftDay: () => toRotaTableDay(new Date()),

	// The shift RotaHelper.setUpRota creates, and the same shift after it's edited
	setUpShiftTime: '09:00 - 17:00',
	editedShiftEndTime: '17:55',
	editedShiftNotes: 'test',
	editedShiftTime: '09:00 - 17:55',

	// One shift card in the drag and drop view: its times, then its break
	dragAndDropShiftCardText: '09:00 - 17:00Break: 0',

	// The open shifts row's label, then its Claim / Manage toggle
	openShiftsRowText: 'Open shiftsClaimManage',
	// The open shifts row once it has an open shift, e.g. "1 unclaimed"
	unclaimedOpenShiftText: 'unclaimed',
	// The open shift in its info panel: the end of its start time, its end time, a 0 hrs break, and 1 shift
	unclaimedOpenShiftRowText: ':00 - 17:000 hrs1 shift',

	// Copying a rota that starts today, to a new rota that also starts today
	copiedRotaNamePrefix: 'copied',
	todayInCopyRotaList: () => toCopyRotaListDate(new Date()),
	todayInDateInput: () => toInputDate(new Date()),
};
