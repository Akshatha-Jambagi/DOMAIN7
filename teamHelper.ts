import { Company } from 'types/company.types';
import { Employee } from 'services/employeeApi';
import { createTeam } from 'services/teamApi';
import { uniqueName } from 'utils/names';

export class TeamHelper {
	constructor(private readonly company: Company) {}

	/** A new team with these members, and a unique name because every test shares the company */
	async createTeam(members: Employee[] = []): Promise<string> {
		const name = uniqueName('MCP Team');
		await createTeam(this.company.ownerToken, { name, employees: members.map(({ guid }) => guid) });
		return name;
	}
}
