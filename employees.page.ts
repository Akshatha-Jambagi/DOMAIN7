import type { Locator, Page } from '@playwright/test';
import { BasePage } from 'pages/components/basePage';

// The sidebar's main navigation link for this screen
const EMPLOYEES_NAV_LABEL = 'Employees';

export class EmployeesPage extends BasePage {
	// Manage Teams Locators
	readonly manageTeamsTab: Locator;
	readonly addNewTeamButton: Locator;
	readonly teamNameInput: Locator;
	readonly teamNameDuplicateError: Locator;
	readonly selectEmployeesButton: Locator;

	// Employee Directory Locators
	readonly employeesTab: Locator;
	readonly findInput: Locator;
	readonly filterByTeamSelect: Locator;
	readonly sortBySelect: Locator;
	readonly listViewToggle: Locator;
	readonly pageSizeSelector: Locator;
	readonly noEmployeesFoundMessage: Locator;

	constructor(page: Page) {
		super(page);

		// Manage Teams Locators
		this.manageTeamsTab = page.getByRole('tab', { name: 'Manage teams' });
		this.addNewTeamButton = page.getByRole('button', { name: 'Add a new team' });
		this.teamNameInput = page.getByRole('textbox', { name: 'Name' });
		this.teamNameDuplicateError = page.getByText('This team name is already in use');
		this.selectEmployeesButton = page.getByRole('button', { name: 'Select employees' });

		// Employee Directory Locators
		this.employeesTab = page.getByRole('tab', { name: 'Employees', exact: true });
		this.findInput = page.getByRole('textbox', { name: 'Find' });
		this.filterByTeamSelect = page.getByRole('combobox', { name: 'Teams', exact: true });
		this.sortBySelect = page.getByLabel('Sort by');
		this.listViewToggle = page.getByTestId('list-view-toggle');
		this.pageSizeSelector = page.getByTestId('page-size-selector');
		this.noEmployeesFoundMessage = page.getByText('No employees found');
	}

	// Locator Getters
	getEmployeeProfileLink(employeeName: string): Locator {
		return this.page.locator('p').filter({ hasText: employeeName }).locator('..').getByTestId('profile-link');
	}

	// Manage Teams Actions
	async navigateToManageTeams(): Promise<void> {
		await this.navigateViaMainNav(EMPLOYEES_NAV_LABEL);
		await this.manageTeamsTab.click();
	}

	async openAddTeamModal(): Promise<void> {
		await this.addNewTeamButton.click();
	}

	async fillTeamName(name: string): Promise<void> {
		await this.teamNameInput.fill(name);
	}

	async openSelectEmployees(): Promise<void> {
		await this.selectEmployeesButton.click();
	}

	getEmployeeSelectToggle(employeeName: string): Locator {
		return this.page.getByRole('button', { name: employeeName });
	}

	async toggleEmployeeSelection(employeeName: string): Promise<void> {
		await this.getEmployeeSelectToggle(employeeName).click();
	}

	/**
	 * Creates a team from Manage teams with these employees (none is allowed), as the "Add a new team" flow does. Waits
	 * for the save, POST …/company/team, to answer: reloading straight after the click can cancel it.
	 */
	async createTeam(name: string, employeeNames: string[]): Promise<void> {
		await this.openAddTeamModal();
		await this.fillTeamName(name);
		await this.openSelectEmployees();
		for (const employeeName of employeeNames) {
			await this.toggleEmployeeSelection(employeeName);
		}
		const saved = this.page.waitForResponse(
			(response) =>
				response.request().method() === 'POST' && new URL(response.url()).pathname.endsWith('/company/team')
		);
		await this.page.getByRole('button', { name: `Save (${employeeNames.length})` }).click();
		await saved;
	}

	/** Opens the team's edit form from its card on Manage teams */
	async openEditTeam(teamName: string): Promise<void> {
		await this.page.getByRole('button', { name: `edit ${teamName}`, exact: true }).click();
	}

	/**
	 * The edit form's last step saves with "Update (n)", n being the number of employees selected. Waits for the save,
	 * PUT …/company/team/{id}, to answer: reloading straight after the click cancelled it.
	 */
	async updateTeamSelection(selectedCount: number): Promise<void> {
		const saved = this.page.waitForResponse(
			(response) =>
				response.request().method() === 'PUT' &&
				/\/company\/team\/[^/]+$/.test(new URL(response.url()).pathname)
		);
		await this.page.getByRole('button', { name: `Update (${selectedCount})` }).click();
		await saved;
	}

	/** Reloads the page, so Manage teams shows what was saved, and makes sure the Manage teams tab is open */
	async reloadManageTeams(): Promise<void> {
		await this.page.reload();
		await this.manageTeamsTab.click();
	}

	getTeamName(teamName: string): Locator {
		return this.page.getByText(teamName, { exact: true });
	}

	// team name text and its "N members" count sit as sibling generics under a shared card container
	getTeamMemberCount(teamName: string): Locator {
		return this.page
			.getByText(teamName, { exact: true })
			.locator('..')
			.getByText(/^\d+ members?$/);
	}

	getDeleteTeamButton(teamName: string): Locator {
		return this.page.getByRole('button', { name: `Delete ${teamName}?` });
	}

	/**
	 * Deletes the team and waits for the server to answer (DELETE …/company/team/{id}). Reloading any sooner can cancel
	 * the delete: in a 50-run soak (24 Nov) the deleted team was still listed after the reload in 60% of runs.
	 */
	async deleteTeam(teamName: string): Promise<void> {
		await this.getDeleteTeamButton(teamName).click();
		const deleted = this.page.waitForResponse(
			(response) =>
				response.request().method() === 'DELETE' &&
				/\/company\/team\/[^/]+$/.test(new URL(response.url()).pathname)
		);
		await this.page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
		await deleted;
	}

	// Employee Directory Actions
	/** Opens Employees from the main navigation, on its Employees tab. The directory loads its data as it opens. */
	async openEmployeeDirectory(): Promise<void> {
		await this.page.waitForLoadState('domcontentloaded');
		await this.navigateViaMainNav(EMPLOYEES_NAV_LABEL);
		await this.employeesTab.click();
	}

	async navigateToEmployeesTab(): Promise<void> {
		await this.employeesTab.click();
	}

	/** Opens an employee's profile from their row or card in the directory */
	async openEmployeeProfile(employeeName: string): Promise<void> {
		await this.getEmployeeProfileLink(employeeName).click();
	}

	async searchEmployees(query: string): Promise<void> {
		await this.findInput.fill(query);
	}

	/**
	 * The Employee directory's team filter option for a team. Only teams with members are offered, each with its
	 * member count, e.g. "MCP Team b94ccd60 (1)".
	 */
	getTeamFilterOption(teamName: string): Locator {
		return this.page
			.getByRole('combobox', { name: 'Teams', exact: true })
			.getByRole('option', { name: new RegExp(`^${teamName} \\(\\d+\\)$`) });
	}

	async filterByTeam(value: string): Promise<void> {
		await this.filterByTeamSelect.selectOption(value);
	}

	async sortEmployeesBy(value: string): Promise<void> {
		await this.sortBySelect.selectOption(value);
	}

	async switchToListView(): Promise<void> {
		await this.listViewToggle.click();
	}

	async selectPageSize(value: string): Promise<void> {
		await this.pageSizeSelector.selectOption(value);
	}

	getTeamGroupToggle(teamName: string): Locator {
		return this.page.getByTestId(`${teamName}-toggle`);
	}

	getTeamGroupContent(teamName: string): Locator {
		return this.page.getByTestId(`${teamName}-content`);
	}

	async toggleTeamGroup(teamName: string): Promise<void> {
		await this.getTeamGroupToggle(teamName).click();
	}

	// full name is truncated with an ellipsis in List View, but stays intact in this button's accessible name in both views
	getQuickViewButton(employeeName: string): Locator {
		return this.page.getByRole('button', { name: `Open quick view for ${employeeName}` });
	}
}
