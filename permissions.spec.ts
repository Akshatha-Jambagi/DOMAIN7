import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { PermissionsPage } from 'pages/permissions.page';
import { permissionsData } from './data/permissions.data';

// Only the test's own employee is ever changed. What a manager then sees is left out here: the manager dashboard spec
// covers it, using EmployeeHelper.createManagerOf, which waits for the manager role to reach the employee's login token.
test.describe('Permissions settings', { tag: Tags.Regression }, () => {
	test('An admin makes an employee a manager', { tag: Tags.Smoke }, async ({ loginAsAdmin, hoursEmployee }) => {
		const permissionsPage = new PermissionsPage(loginAsAdmin.page);

		await test.step('Open Permissions and find the employee', async () => {
			await permissionsPage.gotoPermissions();
			await permissionsPage.searchEmployees(hoursEmployee.name);
			await expect(permissionsPage.getSelectedRole(hoursEmployee.id)).toHaveText(permissionsData.employeeRole);
		});

		await test.step('Change their role to manager', async () => {
			await permissionsPage.changeRole(hoursEmployee.id, permissionsData.managerRole);
			await expect(permissionsPage.roleChangedToast).toBeVisible();
		});

		await test.step('Reload, find the employee again and see they are a manager', async () => {
			await permissionsPage.reload();
			await permissionsPage.searchEmployees(hoursEmployee.name);
			await expect(permissionsPage.getSelectedRole(hoursEmployee.id)).toHaveText(permissionsData.managerRole);
		});
	});

	// The admin test above is the control: the same page opens for an admin, so "Page not found" means the employee is
	// blocked, not that the page is broken
	test("An employee can't open the permissions settings", async ({ loginAsHoursEmployee, hoursEmployee }) => {
		const permissionsPage = new PermissionsPage(loginAsHoursEmployee.page);

		await test.step('Open the permissions settings by their URL', async () => {
			await permissionsPage.gotoPermissions();
		});

		await test.step('See Page not found, with no employee search and no employee roles', async () => {
			await expect(permissionsPage.pageNotFoundHeading).toBeVisible();
			await expect(permissionsPage.employeeSearchInput).toHaveCount(0);
			await expect(permissionsPage.getRoleDropdown(hoursEmployee.id)).toHaveCount(0);
		});
	});
});
