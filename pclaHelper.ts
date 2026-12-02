import { expect } from '@playwright/test';
import {
	PermissionFeature,
	PermissionOption,
	Role,
	assignSubordinates,
	get,
	getApiBaseUrl,
	getUserToken,
	updatePermissions,
} from '@bright/bright-playwright-common';
import { env } from 'config/env';
import { Company } from 'types/company.types';
import {
	AbsenceTypes,
	EntitlementBalance,
	EntitlementPatternCreateRequest,
	HoursAndMinutes,
} from 'types/sickness.types';
import { AuOtherAbsenceTypeKey } from 'types/absence.types';
import { AverageWorkingTime, WorkingPatternRequest } from 'types/workingPattern.types';
import {
	Employee,
	createHoursEmployee,
	createHoursEmployeeOnWorkingPattern,
	createVariableHoursEmployeeWithAverageWeek,
} from 'services/employeeApi';
import { createWorkingPattern, getWorkingPatterns } from 'services/workingPatternApi';
import {
	assignEntitlementPattern,
	createEntitlementPattern,
	getCompanyPatterns,
	getEmployeeEntitlementPattern,
} from 'services/entitlementApi';
import { createSickness, deleteSickness, getSickness, updateSickness } from 'services/sicknessApi';
import { createAnnualLeave, createLateness, createMandatoryLeave, createOtherAbsence } from 'services/absenceApi';
import {
	ENTITLEMENT_TYPE_ID,
	FULL_ALLOWANCE,
	createAssignHoursMinutesPatternRequest,
	createHoursMinutesPatternRequest,
	createHoursSicknessRequest,
} from 'helpers/sicknessEntitlementRequestHelper';
import {
	extractSicknessGuid,
	getBalance,
	toMinutes,
	waitForActivePatternToSwitch,
} from 'helpers/sicknessEntitlementHelper';
import { uniqueName } from 'utils/names';
import { getAverageWorkingTime } from 'utils/pclaAccrualMaths';

export type PclaEmployee = Employee & { patternId: number };

export type RejectedRequest = { status: number; errorCodes: string[]; body: string };

// The other absence and annual leave endpoints parse times as NodaTime LocalTime, which needs seconds
const ABSENCE_START_TIME = '09:00:00';
const ABSENCE_END_TIME = '17:00:00';
const BAD_REQUEST_STATUS = 400;
const OK_STATUS = 200;
const WORKING_PATTERN_LISTED_TIMEOUT = 30_000;
// Reporting lines reach the Absence API's authorisation through the same Service Bus sync as new employees
const REPORTING_LINE_SYNC_TIMEOUT = 30_000;

// Each working time pattern is created once per worker and shared by every employee put on it
const workingPatternIds = new Map<WorkingPatternRequest, Promise<number>>();

async function toRejectedRequest(response: Awaited<ReturnType<typeof createSickness>>): Promise<RejectedRequest> {
	const body = await response.text();
	const errors = (JSON.parse(body) as { errors?: { code: string }[] }).errors ?? [];
	return { status: response.status(), errorCodes: errors.map(({ code }) => code), body };
}

export class PclaHelper {
	constructor(private readonly company: Company) {}

	private get token(): string {
		return this.company.ownerToken;
	}

	/**
	 * Create a working time pattern and return the numeric id that employee create expects. The POST only returns a
	 * GUID, so the id is looked up from GET /v1/wtp by a name unique to this pattern.
	 */
	private async createWorkingTimePattern(workingPattern: WorkingPatternRequest): Promise<number> {
		const name = uniqueName(workingPattern.name);
		await createWorkingPattern(this.token, { ...workingPattern, name });

		let id: number | undefined;
		await expect
			.poll(
				async () => {
					const patterns = (await (await getWorkingPatterns(this.token)).json()) as {
						id: number;
						name: string;
					}[];
					const matches = patterns.filter((pattern) => pattern.name === name);
					id = matches[matches.length - 1]?.id;
					return id;
				},
				{ message: `Working time pattern "${name}" should be listed`, timeout: WORKING_PATTERN_LISTED_TIMEOUT }
			)
			.toEqual(expect.any(Number));
		return id as number;
	}

	private getWorkingTimePatternId(workingPattern: WorkingPatternRequest): Promise<number> {
		if (!workingPatternIds.has(workingPattern)) {
			workingPatternIds.set(workingPattern, this.createWorkingTimePattern(workingPattern));
		}
		return workingPatternIds.get(workingPattern) as Promise<number>;
	}

	/**
	 * Create an hours employee on the given working time pattern, then create an hours/minutes entitlement pattern,
	 * assign it to them and wait for it to become active. The assignment day is today (UTC).
	 */
	async createEmployeeOnWorkingPattern(
		workingPattern: WorkingPatternRequest,
		patternOverrides: Partial<EntitlementPatternCreateRequest>,
		openingBalance: HoursAndMinutes = FULL_ALLOWANCE,
		patternDuration: HoursAndMinutes = FULL_ALLOWANCE
	): Promise<PclaEmployee> {
		const workingPatternId = await this.getWorkingTimePatternId(workingPattern);
		const employee = await createHoursEmployeeOnWorkingPattern(
			this.token,
			this.company.region,
			workingPatternId,
			getAverageWorkingTime(workingPattern)
		);
		const patternId = await this.assignNewPattern(employee.guid, patternOverrides, openingBalance, patternDuration);
		return { ...employee, patternId };
	}

	/**
	 * Create a variable hours employee (no working time pattern) on the given average week and day, then create an
	 * hours/minutes entitlement pattern, assign it to them and wait for it to become active. The assignment day is today (UTC).
	 */
	async createVariableHoursEmployeeOnPattern(
		averageWorkingTime: AverageWorkingTime,
		patternOverrides: Partial<EntitlementPatternCreateRequest>,
		openingBalance: HoursAndMinutes = FULL_ALLOWANCE,
		patternDuration: HoursAndMinutes = FULL_ALLOWANCE
	): Promise<PclaEmployee> {
		const employee = await createVariableHoursEmployeeWithAverageWeek(
			this.token,
			this.company.region,
			averageWorkingTime
		);
		const patternId = await this.assignNewPattern(employee.guid, patternOverrides, openingBalance, patternDuration);
		return { ...employee, patternId };
	}

	/**
	 * Create a report on the given working time and entitlement patterns, as createEmployeeOnWorkingPattern does, and an
	 * hours employee as their department manager. Returns once the manager can read the report's pattern, the
	 * subordinate-only check the Personal/carer's leave screens rely on.
	 */
	async createManagerWithReport(
		workingPattern: WorkingPatternRequest,
		patternOverrides: Partial<EntitlementPatternCreateRequest>,
		openingBalance: HoursAndMinutes = FULL_ALLOWANCE,
		patternDuration: HoursAndMinutes = FULL_ALLOWANCE
	): Promise<{ manager: Employee; report: PclaEmployee }> {
		const [manager, report] = await Promise.all([
			createHoursEmployee(this.token, this.company.region),
			this.createEmployeeOnWorkingPattern(workingPattern, patternOverrides, openingBalance, patternDuration),
		]);
		// Takes the numeric user ids as strings, and the owner's token, as the shared package's createManagerWithSubordinates does
		const assigned = await assignSubordinates(
			this.token,
			String(manager.id),
			[String(report.id)],
			Role.DepartmentManager
		);
		expect(assigned.status(), 'Assign the report to the manager').toBe(OK_STATUS);

		const managerToken = await getUserToken(manager.email, env.PASSWORD);
		const endpoint = `/absence/entitlement/employee/${report.guid}/pattern?absenceType=${AbsenceTypes.Sickness}`;
		await expect
			.poll(
				async () =>
					(
						await get(`${getApiBaseUrl(endpoint)}${endpoint}`, {
							token: managerToken,
							expectStatusCode: OK_STATUS,
						})
					).status(),
				{
					message: `Manager ${manager.guid} never became able to read report ${report.guid}'s pattern`,
					timeout: REPORTING_LINE_SYNC_TIMEOUT,
					intervals: [250, 500, 1_000],
				}
			)
			.toBe(OK_STATUS);
		return { manager, report };
	}

	/** Lets the manager edit their reports' contract and annual leave, the permission the Edit balance button is shown for */
	async allowManagerToEditReportsContracts(managerGuid: string): Promise<void> {
		const response = await updatePermissions(this.token, managerGuid, {
			add: [{ feature: PermissionFeature.ContractAndAnnualLeave, option: PermissionOption.EditSubordinates }],
		});
		// The shared package only logs an unexpected status, so it's checked here. The body is the validation message.
		expect(response.status(), `Grant contract edit: ${await response.text()}`).toBe(OK_STATUS);
	}

	/** Create a new entitlement pattern, assign it to the employee (replacing any current one) and wait for it to become active */
	async assignNewPattern(
		employeeGuid: string,
		patternOverrides: Partial<EntitlementPatternCreateRequest>,
		openingBalance: HoursAndMinutes = FULL_ALLOWANCE,
		patternDuration: HoursAndMinutes = FULL_ALLOWANCE
	): Promise<number> {
		const patternRequest = createHoursMinutesPatternRequest(
			patternDuration.hours,
			patternDuration.minutes,
			undefined,
			{
				entitlementTypeId: ENTITLEMENT_TYPE_ID,
				...patternOverrides,
			}
		);
		const patternId = (
			(await (await createEntitlementPattern(this.token, patternRequest)).json()) as { id: number }
		).id;
		await assignEntitlementPattern(
			this.token,
			patternId,
			createAssignHoursMinutesPatternRequest(
				patternId,
				employeeGuid,
				openingBalance.hours,
				openingBalance.minutes
			)
		);
		await waitForActivePatternToSwitch(this.token, employeeGuid, patternId);
		return patternId;
	}

	/** Create an hours/minutes entitlement pattern with nobody on it, for tests that assign employees through the screen */
	async createUnassignedPattern(
		patternOverrides: Partial<EntitlementPatternCreateRequest>,
		patternDuration: HoursAndMinutes = FULL_ALLOWANCE
	): Promise<{ id: number; name: string }> {
		const patternRequest = createHoursMinutesPatternRequest(
			patternDuration.hours,
			patternDuration.minutes,
			undefined,
			{
				entitlementTypeId: ENTITLEMENT_TYPE_ID,
				...patternOverrides,
			}
		);
		const id = ((await (await createEntitlementPattern(this.token, patternRequest)).json()) as { id: number }).id;
		// Every new pattern gets a random name, so it's looked up from the company's patterns
		const patterns = (await (await getCompanyPatterns(this.token)).json()) as { id: number; patternName: string }[];
		const name = patterns.find((pattern) => pattern.id === id)?.patternName;
		if (!name) {
			throw new Error(`Entitlement pattern ${id} not found in the company's patterns`);
		}
		return { id, name };
	}

	async waitForActivePattern(employeeGuid: string, patternId: number): Promise<void> {
		await waitForActivePatternToSwitch(this.token, employeeGuid, patternId);
	}

	/** The active pattern's name; the pattern service gives every new pattern a random one */
	async getActivePatternName(employeeGuid: string): Promise<string> {
		const response = await getEmployeeEntitlementPattern(this.token, employeeGuid);
		return ((await response.json()) as { activePattern: { patternName: string } }).activePattern.patternName;
	}

	async getBalance(employeeGuid: string, asOf?: string): Promise<EntitlementBalance> {
		return getBalance(this.token, employeeGuid, asOf);
	}

	/** Remaining balance in minutes (total minus taken); negative when the employee is overdrawn */
	async getRemainingMinutes(employeeGuid: string, asOf?: string): Promise<number> {
		const { total, taken } = await this.getBalance(employeeGuid, asOf);
		return toMinutes(total) - toMinutes(taken);
	}

	/** Book Personal / Carer's Leave from 09:00 to 17:00 on one day, deducting the given hours, and return its GUID */
	async bookSickness(
		employeeGuid: string,
		isoDate: string,
		deductionHours: number,
		sicknessHours = deductionHours
	): Promise<string> {
		const request = createHoursSicknessRequest(
			deductionHours,
			{ startDate: isoDate, endDate: isoDate },
			sicknessHours
		);
		return extractSicknessGuid(await createSickness(this.token, employeeGuid, request));
	}

	async bookSicknessExpectingRejection(
		employeeGuid: string,
		isoDate: string,
		deductionHours: number
	): Promise<RejectedRequest> {
		const request = createHoursSicknessRequest(deductionHours, { startDate: isoDate, endDate: isoDate });
		return toRejectedRequest(await createSickness(this.token, employeeGuid, request, BAD_REQUEST_STATUS));
	}

	async editSickness(
		employeeGuid: string,
		sicknessGuid: string,
		isoDate: string,
		deductionHours: number
	): Promise<void> {
		const request = createHoursSicknessRequest(deductionHours, { startDate: isoDate, endDate: isoDate });
		await updateSickness(this.token, employeeGuid, sicknessGuid, request);
	}

	async editSicknessExpectingRejection(
		employeeGuid: string,
		sicknessGuid: string,
		isoDate: string,
		deductionHours: number
	): Promise<RejectedRequest> {
		const request = createHoursSicknessRequest(deductionHours, { startDate: isoDate, endDate: isoDate });
		return toRejectedRequest(
			await updateSickness(this.token, employeeGuid, sicknessGuid, request, BAD_REQUEST_STATUS)
		);
	}

	async deleteSickness(employeeGuid: string, sicknessGuid: string): Promise<void> {
		// The endpoint returns 200, not the service's 204 default
		await deleteSickness(this.token, employeeGuid, sicknessGuid, 200);
	}

	async getSicknessDeductionMinutes(employeeGuid: string, sicknessGuid: string): Promise<number> {
		const sickness = (await (await getSickness(this.token, employeeGuid, sicknessGuid)).json()) as {
			entitlementDeduction: HoursAndMinutes;
		};
		return toMinutes(sickness.entitlementDeduction);
	}

	/** Book a 09:00-17:00 other absence of the given type. The absence endpoints take the numeric employee id. */
	async bookOtherAbsence(employee: Employee, absenceTypeKey: AuOtherAbsenceTypeKey, isoDate: string): Promise<void> {
		await createOtherAbsence(
			this.token,
			String(employee.id),
			{
				details: `PCLA accrual - ${absenceTypeKey}`,
				startDate: isoDate,
				endDate: isoDate,
				startTime: ABSENCE_START_TIME,
				endTime: ABSENCE_END_TIME,
			},
			absenceTypeKey
		);
	}

	/** Book 09:00-17:00 annual leave. Hours employees book through the times endpoint; days employees can't. */
	async bookAnnualLeave(employee: Employee, isoDate: string): Promise<void> {
		await createAnnualLeave(this.token, String(employee.id), {
			details: 'PCLA accrual - annual leave',
			startLocalDate: isoDate,
			endLocalDate: isoDate,
			userId: String(employee.id),
			startLocalTime: ABSENCE_START_TIME,
			endLocalTime: ABSENCE_END_TIME,
		});
	}

	async bookLateness(employee: Employee, isoDate: string, minutes: number): Promise<void> {
		await createLateness(this.token, String(employee.id), {
			lateLocalDate: isoDate,
			description: 'PCLA accrual - lateness',
			duration: minutes,
		});
	}

	/**
	 * Book a whole day of mandatory leave for just this employee. New employees don't inherit it, so it can't reach other
	 * tests' employees in the same company. Unlike the other absences, it takes the employee GUID.
	 * AU mandatory leave always deducts from annual leave.
	 */
	async bookMandatoryLeave(employee: Employee, isoDate: string): Promise<void> {
		await createMandatoryLeave(this.token, {
			name: `PCLA accrual - mandatory leave ${employee.guid}`,
			startDate: isoDate,
			endDate: isoDate,
			notes: 'PCLA accrual - mandatory leave',
			deduct: true,
			NewEmployeesInherit: false,
			employees: [employee.guid],
		});
	}

	/**
	 * Lets the employee add Personal / Carer's Leave on their own profile. Without it, only admins and their managers can.
	 * The same as an admin ticking the employee themselves under Sickness edit on Settings > Permissions.
	 */
	async allowEmployeeToRecordOwnSickness(employeeGuid: string): Promise<void> {
		await updatePermissions(this.token, employeeGuid, {
			add: [
				{
					feature: PermissionFeature.Sickness,
					option: PermissionOption.EditTargetUsers,
					targetIds: [employeeGuid],
				},
			],
		});
	}
}
