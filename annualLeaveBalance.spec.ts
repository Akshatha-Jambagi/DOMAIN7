import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { EmployeeProfilePage } from 'pages/employeeProfile.page';
import { annualLeaveBalanceData } from './data/annualLeaveBalance.data';

test.describe("Employee profile: an employee's annual leave balance", { tag: Tags.Regression }, () => {
	let employeeProfilePage: EmployeeProfilePage;

	test.beforeEach(async ({ page, loginAsAdmin, hoursEmployee }) => {
		await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
		employeeProfilePage = new EmployeeProfilePage(page);
		await employeeProfilePage.openEmployment();
	});

	test('An admin sets an employee’s annual leave balance, and it stays set after a reload', async () => {
		await test.step('Set a new balance with a reason and see it shown', async () => {
			await employeeProfilePage.employment.editAnnualLeaveBalance(annualLeaveBalanceData.newBalance);
			await expect(employeeProfilePage.employment.annualLeaveBalanceForm).toBeHidden();
			await expect(employeeProfilePage.employment.annualLeaveBalance).toHaveText(
				annualLeaveBalanceData.expectedBalance
			);
		});

		await test.step('Reload and see the new balance', async () => {
			await employeeProfilePage.reload();
			await employeeProfilePage.openEmployment();
			await expect(employeeProfilePage.employment.annualLeaveBalance).toHaveText(
				annualLeaveBalanceData.expectedBalance
			);
		});
	});
});
