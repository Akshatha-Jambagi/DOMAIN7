import { addHours, format, set } from 'date-fns';
import { getUserToken } from '@bright/bright-playwright-common';
import { env } from 'config/env';
import { Company } from 'types/company.types';
import { Employee } from 'services/employeeApi';
import { getOvertimeSettings, logOvertime, updateOvertimeSettings } from 'services/overtimeApi';

const LOCAL_DATE_TIME = "yyyy-MM-dd'T'HH:mm:ss";

/** Whole hours today from 18:00, as the overtime API takes them */
const todayFrom18 = (hours: number) => {
	const start = set(new Date(), { hours: 18, minutes: 0, seconds: 0, milliseconds: 0 });
	return { start: format(start, LOCAL_DATE_TIME), end: format(addHours(start, hours), LOCAL_DATE_TIME) };
};

export class OvertimeHelper {
	constructor(private readonly company: Company) {}

	/**
	 * Logs whole hours of overtime for the employee today, from 18:00, rewarded as TOIL. Logged by the owner, it's
	 * approved straight away, so it adds to the employee's TOIL balance.
	 */
	async logApprovedToil(employee: Employee, hours: number, notes: string): Promise<void> {
		await logOvertime(this.company.ownerToken, employee.id, {
			...todayFrom18(hours),
			notes,
			credit: [{ type: 'Toil', hours, minutes: 0, rate: '1' }],
		});
	}

	/**
	 * The employee logs whole hours of their own overtime today, from 18:00, with their own login. It has no reward
	 * yet, so it waits in the owner's pending requests. Needs employees to be allowed to log their own overtime.
	 */
	async requestOvertime(employee: Employee, hours: number, notes: string): Promise<void> {
		const employeeToken = await getUserToken(employee.email, env.PASSWORD);
		await logOvertime(employeeToken, employee.id, { ...todayFrom18(hours), notes });
	}

	/**
	 * Lets employees log their own overtime, keeping the other overtime settings as they are. Deliberately never
	 * turned back off: the setting is company-wide, so it's set once in the region's setup.
	 */
	async ensureEmployeesCanLogOwnOvertime(): Promise<void> {
		const settings = await getOvertimeSettings(this.company.ownerToken);
		if (!settings.allowLoggingOwn) {
			await updateOvertimeSettings(this.company.ownerToken, { ...settings, allowLoggingOwn: true });
		}
	}
}
