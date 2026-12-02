import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { EmployeesPage } from 'pages/employees.page';
import { TeamHelper } from 'helpers/teamHelper';
import { employeeDirectoryData } from './data/employeeDirectory.data';

// Tagged per test: smoke searches and filters the directory, and regression runs the rest. Each test has its own team
// with the test's employee in it, created through the API before the directory opens.
test.describe('Employee directory', () => {
	let employeesPage: EmployeesPage;
	let employeeName: string;
	let teamName: string;

	test.beforeEach(async ({ loginAsAdmin, hoursEmployee, company }) => {
		employeesPage = new EmployeesPage(loginAsAdmin.page);
		employeeName = hoursEmployee.name;
		teamName = await new TeamHelper(company).createTeam([hoursEmployee]);

		await employeesPage.openEmployeeDirectory();
	});

	test('Searching by employee name shows that employee', { tag: Tags.Smoke }, async () => {
		await employeesPage.searchEmployees(employeeName);

		await expect(employeesPage.getEmployeeProfileLink(employeeName)).toBeVisible();
	});

	test('Searching with no matches shows the empty state message', { tag: Tags.Regression }, async () => {
		await employeesPage.switchToListView();
		await employeesPage.searchEmployees(employeeDirectoryData.noMatchSearchTerm);

		await expect(employeesPage.noEmployeesFoundMessage).toHaveText(employeeDirectoryData.noEmployeesFoundText);
	});

	test("Filtering by team shows only that team's members", { tag: Tags.Smoke }, async () => {
		await employeesPage.filterByTeam(teamName);

		await expect(employeesPage.getTeamGroupContent(teamName)).toBeVisible();
		await expect(employeesPage.getTeamGroupToggle(employeeDirectoryData.noTeamFilterValue)).toHaveCount(0);
	});

	test(
		'In list view, sorting by last name and changing the page size keeps the team member listed',
		{
			tag: Tags.Regression,
		},
		async () => {
			// Scoped to the team so employees other tests added to the shared company don't push the employee off the page
			await employeesPage.filterByTeam(teamName);
			await employeesPage.switchToListView();
			await employeesPage.sortEmployeesBy(employeeDirectoryData.sortByLastName);
			await employeesPage.selectPageSize(employeeDirectoryData.pageSize20);

			await expect(employeesPage.sortBySelect).toHaveValue(employeeDirectoryData.sortByLastName);
			await expect(employeesPage.pageSizeSelector).toHaveValue(employeeDirectoryData.pageSize20);
			await expect(employeesPage.getQuickViewButton(employeeName)).toBeVisible();
		}
	);

	test(
		'Collapsing a team group hides its members and expanding it shows them',
		{ tag: Tags.Regression },
		async () => {
			await employeesPage.toggleTeamGroup(teamName);
			await expect(employeesPage.getTeamGroupContent(teamName)).toBeHidden();

			await employeesPage.toggleTeamGroup(teamName);
			await expect(employeesPage.getTeamGroupContent(teamName)).toBeVisible();
		}
	);

	test("Clicking an employee in a team group opens that employee's profile", { tag: Tags.Regression }, async () => {
		await employeesPage.openEmployeeProfile(employeeName);

		await expect(employeesPage.page).toHaveURL(employeeDirectoryData.profileUrl);
	});
});
