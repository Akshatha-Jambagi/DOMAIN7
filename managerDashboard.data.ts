import { workingWednesday } from 'utils/dates';

export const managerDashboardData = {
	// A working day in the future, so the test doesn't depend on today being a working day (Who's absent? only offers
	// today and tomorrow). The leave is requested, not booked, so it is waiting for the manager to approve.
	leaveDay: workingWednesday(1),
	// People overview's link to the requests the manager can approve, with the report's request as the only one. The
	// outsider has no manager, so their request goes to the owner and isn't counted.
	onePendingAbsence: '1 pending absence',
};
