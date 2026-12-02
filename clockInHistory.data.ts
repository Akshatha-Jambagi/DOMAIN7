// Every clocking is added yesterday through the API (the API rejects one that ends in the future, and yesterday has
// always passed), and Clock-in History is opened on its "Last 7 days" range, so a run can start at any time
export const clockInHistoryData = {
	clocking: { start: '01:30', end: '02:30' },
	breakInClocking: { start: '01:45', end: '02:00' },

	changedClockInTime: '01:15',
	newBreak: { start: '01:50', end: '02:10' },
	changedBreakEndTime: '02:05',

	// The history row's Breaks column, e.g. "0hrs 20mins" over "1 break"
	oneBreak: '1 break',
	noBreaks: '0 breaks',
	newBreakTotal: '0hrs 20mins',
	changedBreakTotal: '0hrs 20mins',
};
