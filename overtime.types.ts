/**
 * POST overtime/employee/{employeeId}/logged, as the app's Log overtime form sends it: start and end are local
 * date-times with no offset ("2026-11-20T18:00:00"). credit is how it's rewarded, which an admin or manager gives when
 * logging for someone else, approving it straight away; rate is the form's "1" (one hour of reward per hour worked).
 * An employee logging their own overtime sends no credit, so it waits for approval.
 */
export type LogOvertimeRequest = {
	start: string;
	end: string;
	notes: string;
	credit?: { type: 'Toil' | 'Paid'; hours: number; minutes: number; rate: string }[];
};

/**
 * GET and PUT overtime/settings, the company's overtime settings. PUT replaces all three. allowLoggingOwn lets
 * employees log their own overtime; useOwnToil lets them book their own TOIL.
 */
export type OvertimeSettings = {
	enabled: boolean;
	allowLoggingOwn: boolean;
	useOwnToil: boolean;
};
