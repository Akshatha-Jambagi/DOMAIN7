import type { Locator, Page } from '@playwright/test';
import { BasePage } from 'pages/components/basePage';
import { toast } from 'pages/components/toast';

/**
 * Settings, Permissions: each employee's role and permissions. Admin only; anyone else gets the 404 page
 * (pageNotFoundHeading, from BasePage).
 */
export class PermissionsPage extends BasePage {
	readonly employeeSearchInput: Locator;
	readonly roleChangeModal: Locator;
	readonly confirmRoleChangeButton: Locator;
	readonly roleChangedToast: Locator;

	constructor(page: Page) {
		super(page);

		this.employeeSearchInput = page.getByTestId('search-bar');
		// The modal component doesn't put its test id ("role-change-modal") on the page, so it's found by its heading
		this.roleChangeModal = page
			.getByRole('dialog')
			.filter({ has: page.getByRole('heading', { name: 'Role Change', exact: true }) });
		this.confirmRoleChangeButton = page.getByTestId('confirm-role-change');
		this.roleChangedToast = toast(page, 'Role changed successfully');
	}

	async gotoPermissions(): Promise<void> {
		await this.page.goto('/settings/permissions');
	}

	/** Narrows the employee table, which shows 10 employees a page, to employees matching the name */
	async searchEmployees(name: string): Promise<void> {
		await this.employeeSearchInput.fill(name);
	}

	getRoleDropdown(employeeId: number): Locator {
		return this.page.getByTestId(`${employeeId}role-dropdown`);
	}

	/** The role the employee's dropdown shows, e.g. "Manager" */
	getSelectedRole(employeeId: number): Locator {
		return this.getRoleDropdown(employeeId).locator('option:checked');
	}

	/**
	 * Changes the employee's role, e.g. to "Manager", and confirms the warning that their previous settings will be
	 * reset. The confirmation checkbox's input is drawn by the label around it, which is what a user clicks.
	 */
	async changeRole(employeeId: number, roleName: string): Promise<void> {
		await this.getRoleDropdown(employeeId).selectOption({ label: roleName });
		await this.roleChangeModal
			.getByTestId('checkboxLabel')
			.filter({ has: this.page.getByTestId('role-change-checkbox') })
			.click();
		await this.confirmRoleChangeButton.click();
	}
}
