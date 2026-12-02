import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { EmployeeProfilePage } from 'pages/employeeProfile.page';
import { roleInformationData, salaryData } from './data/employment.data';

// Tagged per test: smoke edits the role and salary, and regression checks the sickness entitlement prompt
test.describe('Employee profile: employment information', () => {
	let employeeProfilePage: EmployeeProfilePage;

	test.beforeEach(async ({ page, loginAsAdmin, hoursEmployee }) => {
		await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
		employeeProfilePage = new EmployeeProfilePage(page);
		await employeeProfilePage.openEmployment();
	});

	test('An admin changes an employee’s role, and it is saved', { tag: Tags.Smoke }, async () => {
		await test.step('Change the job title and contract type', async () => {
			await employeeProfilePage.employment.editRoleInformation();
			await employeeProfilePage.employment.fillRoleInformationForm(roleInformationData);
			await employeeProfilePage.employment.saveRoleInformation();
			// Seen before the reload, which could otherwise cancel the save
			await expect(employeeProfilePage.employment.getRoleInformationCell('Job title')).toHaveText(
				roleInformationData.jobTitle
			);
		});

		await test.step('Reload and see the new job title and contract type', async () => {
			await employeeProfilePage.reload();
			await employeeProfilePage.openEmployment();
			await expect(employeeProfilePage.employment.getRoleInformationCell('Job title')).toHaveText(
				roleInformationData.jobTitle
			);
			await expect(employeeProfilePage.employment.getRoleInformationCell('Contract type')).toHaveText(
				roleInformationData.contractType
			);
		});
	});

	test('An admin changes an employee’s salary, and it is saved and has a history', { tag: Tags.Smoke }, async () => {
		await test.step('Change the salary', async () => {
			await employeeProfilePage.employment.expandSalaryPanel();
			await employeeProfilePage.employment.editSalaryInformation();
			await employeeProfilePage.employment.fillSalaryForm(salaryData);
			await employeeProfilePage.employment.saveSalaryInformation();
			// Seen before the reload, which could otherwise cancel the save
			await expect(employeeProfilePage.employment.salaryAmount).toHaveText(salaryData.expectedAmount);
		});

		await test.step('Reload and see the new amount and payment frequency', async () => {
			await employeeProfilePage.reload();
			await employeeProfilePage.openEmployment();
			await employeeProfilePage.employment.expandSalaryPanel();
			await expect(employeeProfilePage.employment.salaryAmount).toHaveText(salaryData.expectedAmount);
			await expect(employeeProfilePage.employment.salaryFrequency).toHaveText(salaryData.expectedFrequency);
		});

		await test.step('Open the salary history', async () => {
			await employeeProfilePage.employment.openSalaryHistory();
			await expect(employeeProfilePage.employment.salaryHistoryDialog).toBeVisible();
		});
	});

	test(
		'An employee with no sickness entitlement shows a prompt to assign one',
		{ tag: Tags.Regression },
		async () => {
			await expect(employeeProfilePage.employment.sicknessEntitlementAlert).toBeVisible();
			await expect(employeeProfilePage.employment.sicknessEntitlementEditLink).toBeVisible();
		}
	);
});
