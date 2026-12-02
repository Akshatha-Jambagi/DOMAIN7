import { addDays } from 'date-fns';
import { Company } from 'types/company.types';
import { Employee } from 'services/employeeApi';
import { createGoal } from 'services/performanceApi';
import { toApiDate } from 'utils/dates';
import { uniqueName } from 'utils/names';

// The currency the goal form picks by default in each region
const regionCurrency: Record<string, string> = { UK: 'GBP', IE: 'EUR', AU: 'AUD', CA: 'CAD' };

export class GoalHelper {
	constructor(private readonly company: Company) {}

	/**
	 * A numeric goal for the employee, from 0 to the target, starting today and due in 30 days. Its name is unique,
	 * because the goal list is shared by the whole company. Returns the name.
	 */
	async createNumericGoal(assignee: Employee, targetValue: number): Promise<string> {
		const title = uniqueName('Goal');
		const today = new Date();
		await createGoal(this.company.ownerToken, {
			title,
			description: null,
			startDate: toApiDate(today),
			dueDate: toApiDate(addDays(today, 30)),
			assignedToId: assignee.guid,
			goalType: 'Numeric',
			goalDirection: 'Ascending',
			startValue: 0,
			targetValue,
			unit: regionCurrency[this.company.region],
			goalStatus: 'ToDo',
		});
		return title;
	}
}
