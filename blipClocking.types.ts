/** A start and end time of day, as "HH:mm" */
export type TimeRange = { start: string; end: string };

/**
 * POST v1/blip/clocking/manual: a completed clocking an admin adds for an employee, as the app's "Add clocking" does.
 * Dates and times are "yyyy-MM-dd'T'HH:mm:ss".
 */
export type ManualClockingRequest = {
	userId: string;
	start: string;
	end: string;
	breaks: { start: string; end: string }[];
	notes: string | null;
};
