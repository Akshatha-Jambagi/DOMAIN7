export const calendarTabsData = {
	calendarNavLabel: 'Calendar',

	calendarTab: 'Calendar',
	pendingRequestsTab: 'Pending requests',
	mandatoryLeaveTab: 'Mandatory leave',

	calendarUrl: /\/calendar\/calendar$/,
	pendingRequestsUrl: /\/calendar\/pending$/,
	mandatoryLeaveUrl: /\/calendar\/mandatory-days$/,

	mandatoryLeaveDescription:
		'Dates your employees have to take as leave such as shutdown periods, local bank holidays etc. Once set, it will appear on employee profile as Mandatory time off as well as in the calendar.',
} as const;
