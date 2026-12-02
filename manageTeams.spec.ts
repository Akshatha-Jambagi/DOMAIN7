import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { EmployeesPage } from 'pages/employees.page';
import { TeamHelper } from 'helpers/teamHelper';
import { uniqueName } from 'utils/names';
import { manageTeamsData } from './data/manageTeams.data';

// Tagged per test: smoke covers creating, renaming and deleting a team, and regression the rest. Tests that change an
// existing team create it through the API first, then open Manage teams, so the list includes it.
test.describe('Manage teams', () => {
	let employeesPage: EmployeesPage;
	let teamHelper: TeamHelper;

	test.beforeEach(({ loginAsAdmin, company }) => {
		employeesPage = new EmployeesPage(loginAsAdmin.page);
		teamHelper = new TeamHelper(company);
	});

	test('An admin creates a team with an employee', { tag: Tags.Smoke }, async ({ hoursEmployee }) => {
		const teamName = uniqueName(manageTeamsData.teamNamePrefix);

		await employeesPage.navigateToManageTeams();
		await employeesPage.createTeam(teamName, [hoursEmployee.name]);
		await expect(employeesPage.getTeamMemberCount(teamName)).toHaveText(manageTeamsData.oneMember);

		await employeesPage.reloadManageTeams();
		await expect(employeesPage.getTeamMemberCount(teamName)).toHaveText(manageTeamsData.oneMember);
	});

	test('An admin creates a team with no employees', { tag: Tags.Regression }, async () => {
		const teamName = uniqueName(manageTeamsData.teamNamePrefix);

		await employeesPage.navigateToManageTeams();
		await employeesPage.createTeam(teamName, []);
		await expect(employeesPage.getTeamMemberCount(teamName)).toHaveText(manageTeamsData.noMembers);

		await employeesPage.reloadManageTeams();
		await expect(employeesPage.getTeamMemberCount(teamName)).toHaveText(manageTeamsData.noMembers);
	});

	test('A team name that is already in use is rejected', { tag: Tags.Regression }, async ({ hoursEmployee }) => {
		const teamName = await teamHelper.createTeam([hoursEmployee]);

		await employeesPage.navigateToManageTeams();
		await employeesPage.openAddTeamModal();
		await employeesPage.fillTeamName(teamName);

		await expect(employeesPage.teamNameDuplicateError).toBeVisible();
		await expect(employeesPage.selectEmployeesButton).toBeDisabled();
	});

	test('Select employees stays disabled until the team has a name', { tag: Tags.Regression }, async () => {
		await employeesPage.navigateToManageTeams();
		await employeesPage.openAddTeamModal();

		await expect(employeesPage.selectEmployeesButton).toBeDisabled();
	});

	test('An admin renames a team, and it keeps its member', { tag: Tags.Smoke }, async ({ hoursEmployee }) => {
		const teamName = await teamHelper.createTeam([hoursEmployee]);
		const newTeamName = uniqueName(manageTeamsData.renamedTeamPrefix);

		await employeesPage.navigateToManageTeams();
		await test.step('Rename the team', async () => {
			await employeesPage.openEditTeam(teamName);
			await employeesPage.fillTeamName(newTeamName);
			await employeesPage.openSelectEmployees();
			await employeesPage.updateTeamSelection(1);
		});

		await test.step('Reload and see the new name with its member, and not the old name', async () => {
			await employeesPage.reloadManageTeams();
			await expect(employeesPage.getTeamMemberCount(newTeamName)).toHaveText(manageTeamsData.oneMember);
			await expect(employeesPage.getTeamName(teamName)).toBeHidden();
		});
	});

	test('An admin adds an employee to an empty team', { tag: Tags.Regression }, async ({ hoursEmployee }) => {
		const teamName = await teamHelper.createTeam();

		await employeesPage.navigateToManageTeams();
		await test.step('Add the employee to the team', async () => {
			await employeesPage.openEditTeam(teamName);
			await employeesPage.openSelectEmployees();
			await employeesPage.toggleEmployeeSelection(hoursEmployee.name);
			await employeesPage.updateTeamSelection(1);
		});

		await test.step('Reload and see the team has one member', async () => {
			await employeesPage.reloadManageTeams();
			await expect(employeesPage.getTeamMemberCount(teamName)).toHaveText(manageTeamsData.oneMember);
		});
	});

	test('An admin removes the only employee from a team', { tag: Tags.Regression }, async ({ hoursEmployee }) => {
		const teamName = await teamHelper.createTeam([hoursEmployee]);

		await employeesPage.navigateToManageTeams();
		await test.step('Remove the employee from the team', async () => {
			await employeesPage.openEditTeam(teamName);
			await employeesPage.openSelectEmployees();
			await employeesPage.toggleEmployeeSelection(hoursEmployee.name);
			await employeesPage.updateTeamSelection(0);
		});

		await test.step('Reload and see the team has no members', async () => {
			await employeesPage.reloadManageTeams();
			await expect(employeesPage.getTeamMemberCount(teamName)).toHaveText(manageTeamsData.noMembers);
		});
	});

	// The team that stays shows the list and the filter have loaded, so the deleted team's absence means something. Both
	// have a member, because the filter only offers teams with members.
	test(
		'An admin deletes a team, and it is no longer offered as a team filter',
		{ tag: Tags.Smoke },
		async ({ hoursEmployee }) => {
			const teamToDelete = await teamHelper.createTeam([hoursEmployee]);
			const teamToKeep = await teamHelper.createTeam([hoursEmployee]);

			await employeesPage.navigateToManageTeams();
			await test.step('Delete one of the teams', async () => {
				await employeesPage.deleteTeam(teamToDelete);
			});

			await test.step('Reload and see only the deleted team is gone from Manage teams', async () => {
				await employeesPage.reloadManageTeams();
				await expect(employeesPage.getTeamName(teamToKeep)).toBeVisible();
				await expect(employeesPage.getTeamName(teamToDelete)).toBeHidden();
			});

			await test.step("See only the deleted team is gone from the Employee directory's team filter", async () => {
				await employeesPage.navigateToEmployeesTab();
				await expect(employeesPage.getTeamFilterOption(teamToKeep)).toHaveCount(1);
				await expect(employeesPage.getTeamFilterOption(teamToDelete)).toHaveCount(0);
			});
		}
	);
});
