import { Company } from 'types/company.types';
import {
	createHoursEmployee,
	createDaysEmployee,
	createVariableWithoutHoursEmployee,
	createVariableDaysEmployee,
	createVariableHoursEmployee,
	createCasualEmployee,
	Employee,
	getStandardPatternId,
} from 'services/employeeApi';
import { clearDraftEmployees } from 'services/bulkUploadApi';
import { createAnnualLeave, createMandatoryLeave } from 'services/absenceApi';
import { postUsersSubordinatesAndRole } from 'services/permissionsApi';
import { getUserToken } from '@bright/bright-playwright-common';
import { expect } from '@playwright/test';
import { env } from 'config/env';
import { toApiDate } from 'utils/dates';

export type { Employee };

const DEPARTMENT_MANAGER_ROLE_ID = 1;
// A role change reaches the login token about 30 s later. Logging in more often than that seemed to keep the old role
// (seen 20 Nov), so the token is checked no more than every 30 s.
const MANAGER_ROLE_CHECK_INTERVAL = 30_000;
const MANAGER_ROLE_TIMEOUT = 3 * 60_000;

/** The role claim in a login token. Only that claim is read; the token itself is never returned or logged. */
function getRoleClaim(token: string): unknown {
	const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf-8')) as Record<
		string,
		unknown
	>;
	return payload.role;
}

export class EmployeeHelper {
	constructor(private readonly company: Company) {}

	/** Empties the owner's add employees draft, so the screen starts from the beginning rather than an earlier run's employees */
	async clearAddEmployeesDraft(): Promise<void> {
		await clearDraftEmployees(this.company.ownerToken);
	}

	/** The company's standard Mon-Fri 9-5 working time pattern; its id is also its option's value on the add employee screen */
	async getStandardWorkingPatternId(): Promise<number> {
		return getStandardPatternId(this.company.ownerToken);
	}

	/** Books 09:00-17:00 annual leave for the employee as the owner, so it is approved straight away */
	async bookAnnualLeave(employee: Employee, date: Date): Promise<void> {
		const day = toApiDate(date);
		await createAnnualLeave(this.company.ownerToken, String(employee.id), {
			details: 'Automated test leave',
			startLocalDate: day,
			endLocalDate: day,
			userId: String(employee.id),
			startLocalTime: '09:00:00',
			endLocalTime: '17:00:00',
		});
	}

	/**
	 * The employee requests 09:00-17:00 annual leave with their own login, so it waits for approval. It notifies the
	 * owner and appears in the owner's pending requests.
	 */
	async requestAnnualLeave(employee: Employee, date: Date): Promise<void> {
		const day = toApiDate(date);
		const employeeToken = await getUserToken(employee.email, env.PASSWORD);
		await createAnnualLeave(employeeToken, String(employee.id), {
			details: 'Automated test leave request',
			startLocalDate: day,
			endLocalDate: day,
			userId: String(employee.id),
			startLocalTime: '09:00:00',
			endLocalTime: '17:00:00',
		});
	}

	/**
	 * Adds a whole day of mandatory leave, deducted from annual leave, for just this employee. New employees don't
	 * inherit it, so it can't reach other tests' employees. The leave is applied to the employee in the background.
	 */
	async addMandatoryLeave(employee: Employee, name: string, date: Date): Promise<void> {
		const day = toApiDate(date);
		await createMandatoryLeave(this.company.ownerToken, {
			name,
			startDate: day,
			endDate: day,
			notes: 'Automated test mandatory leave',
			deduct: true,
			NewEmployeesInherit: false,
			employees: [employee.guid],
		});
	}

	/** A fixed hours employee on the standard 7-hour pattern (createEmployeeOfType waits for the pattern assignment) */
	async createHoursEmployee(): Promise<Employee> {
		return createHoursEmployee(this.company.ownerToken, this.company.region);
	}

	/**
	 * A new hours employee made the report's department manager, with the same request as Settings > Permissions.
	 * Returns once a fresh login token for them carries DepartmentManager, so logging in gets the manager views.
	 */
	async createManagerOf(report: Employee): Promise<Employee> {
		const manager = await createHoursEmployee(this.company.ownerToken, this.company.region);
		await postUsersSubordinatesAndRole(this.company.ownerToken, {
			userId: manager.id,
			userRole: DEPARTMENT_MANAGER_ROLE_ID,
			subordinates: [report.id],
			roles: [],
		});
		await expect
			// The claim may be one role or a list, so it's compared as text
			.poll(async () => JSON.stringify(getRoleClaim(await getUserToken(manager.email, env.PASSWORD))), {
				message: `Employee ${manager.id}'s login token role after being made a manager`,
				timeout: MANAGER_ROLE_TIMEOUT,
				intervals: [MANAGER_ROLE_CHECK_INTERVAL],
			})
			.toContain('DepartmentManager');
		return manager;
	}

	async createDaysEmployee(): Promise<Employee> {
		return createDaysEmployee(this.company.ownerToken, this.company.region);
	}

	async createVariableWithoutHoursEmployee(): Promise<Employee> {
		return createVariableWithoutHoursEmployee(this.company.ownerToken, this.company.region);
	}

	async createVariableDaysEmployee(): Promise<Employee> {
		return createVariableDaysEmployee(this.company.ownerToken, this.company.region);
	}

	async createVariableHoursEmployee(): Promise<Employee> {
		return createVariableHoursEmployee(this.company.ownerToken, this.company.region);
	}

	async createCasualEmployee(): Promise<Employee> {
		return createCasualEmployee(this.company.ownerToken, this.company.region);
	}
}
