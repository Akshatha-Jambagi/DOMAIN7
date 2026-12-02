import { expect } from '@playwright/test';
import { Company } from 'types/company.types';
import { VariableContractRequest } from 'types/contract.types';
import { WorkingPatternRequest } from 'types/workingPattern.types';
import { createHoursEmployeeOnWorkingPattern, Employee } from 'services/employeeApi';
import { createWorkingPattern, getWorkingPatterns } from 'services/workingPatternApi';
import { submitNewContract } from 'services/contractApi';
import { uniqueName } from 'utils/names';
import { getAverageWorkingTime } from 'utils/pclaAccrualMaths';

const WORKING_PATTERN_LISTED_TIMEOUT = 30_000;

export class ContractHelper {
	constructor(private readonly company: Company) {}

	/**
	 * Creates the working time pattern under a name unique to this call, then a fixed hours employee on it. The POST only
	 * returns the pattern's GUID, so its numeric id is looked up from GET /v1/wtp by name (as PclaHelper does).
	 */
	async createHoursEmployeeOnNewPattern(workingPattern: WorkingPatternRequest): Promise<Employee> {
		const token = this.company.ownerToken;
		const name = uniqueName(workingPattern.name);
		await createWorkingPattern(token, { ...workingPattern, name });

		let patternId: number | undefined;
		await expect
			.poll(
				async () => {
					const patterns = (await (await getWorkingPatterns(token)).json()) as { id: number; name: string }[];
					patternId = patterns.find((pattern) => pattern.name === name)?.id;
					return patternId;
				},
				{ message: `Working time pattern "${name}" should be listed`, timeout: WORKING_PATTERN_LISTED_TIMEOUT }
			)
			.toEqual(expect.any(Number));

		return createHoursEmployeeOnWorkingPattern(
			token,
			this.company.region,
			patternId as number,
			getAverageWorkingTime(workingPattern)
		);
	}

	/** Adds a variable hours contract, as the profile's change contract wizard does; the employee is fixed before it */
	async changeToVariableHours(employee: Employee, contract: VariableContractRequest): Promise<void> {
		await submitNewContract(this.company.ownerToken, employee.id, contract);
	}
}
