import { expect } from '@playwright/test';
import { Company } from 'types/company.types';
import { WorkingPatternRequest } from 'types/workingPattern.types';
import { hasWorkingPatternNamed, STANDARD_PATTERN_NAME } from 'services/employeeApi';
import { createWorkingPattern } from 'services/workingPatternApi';

// A new pattern is listed by GET /v1/wtp shortly after it's created
const PATTERN_LISTED_TIMEOUT = 30_000;

const SEVEN_HOUR_DAY = { startPoint: '09:00:00', workingDurationMinutes: 420, breakDurationMinutes: 60 };

/**
 * Mon-Fri 09:00-17:00 with a 60-minute break: 7 working hours a day. dayOffset 0 is the start date's weekday, and
 * 2024-09-09 is a Monday, so offsets 0-4 are Monday to Friday. Public holidays aren't worked and are deducted from
 * annual leave. Both match the app's own "Mon-Fri 9-5" default (35 hours a week, NotWorkedDeducted, as in the web
 * app's mock data for it).
 */
const STANDARD_PATTERN: WorkingPatternRequest = {
	name: STANDARD_PATTERN_NAME,
	isDefault: false,
	patternLength: 7,
	startDate: '2024-09-09',
	publicHolidayPolicy: 'NotWorkedDeducted',
	shifts: [0, 1, 2, 3, 4].map((dayOffset) => ({ ...SEVEN_HOUR_DAY, dayOffset })),
};

export class WorkingPatternHelper {
	constructor(private readonly company: Company) {}

	/**
	 * Creates the pattern every test employee is put on (STANDARD_PATTERN_NAME in services/employeeApi.ts), unless the
	 * company already has it, and waits until it's listed so the first employee can be put on it.
	 */
	async ensureStandardPattern(): Promise<void> {
		const token = this.company.ownerToken;
		if (await hasWorkingPatternNamed(token, STANDARD_PATTERN_NAME)) {
			return;
		}
		await createWorkingPattern(token, STANDARD_PATTERN);
		await expect
			.poll(() => hasWorkingPatternNamed(token, STANDARD_PATTERN_NAME), {
				message: `Working time pattern "${STANDARD_PATTERN_NAME}" was never listed`,
				timeout: PATTERN_LISTED_TIMEOUT,
			})
			.toBe(true);
	}
}
