import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { CompanySettingsPage } from 'pages/companySettings.page';
import { EmployeeProfilePage } from 'pages/employeeProfile.page';
import { CompanySettingsHelper } from 'helpers/companySettingsHelper';
import { CompanySettingsRequest } from 'types/sickness.types';
import { carryOverData } from '../data/carryOver.data';

// Annual leave carryover is a company-wide setting, so this spec runs in the UK settings project and puts the original
// settings back after each test, even if it fails before switching carryover off again
test.describe('Annual leave carryover', { tag: Tags.Regression }, () => {
	let companySettingsPage: CompanySettingsPage;
	let employeeProfilePage: EmployeeProfilePage;
	let settingsHelper: CompanySettingsHelper;
	let originalSettings: CompanySettingsRequest;

	test.beforeEach(async ({ page, company }) => {
		companySettingsPage = new CompanySettingsPage(page);
		employeeProfilePage = new EmployeeProfilePage(page);
		settingsHelper = new CompanySettingsHelper(company);
		originalSettings ??= await settingsHelper.getSettings();
	});

	test.afterEach(async () => {
		await settingsHelper.saveSettings(originalSettings);
	});

	test('An admin can add carryover only while it is enabled', async ({ loginAsAdmin, hoursEmployee }) => {
		await test.step('Enable carryover in company settings', async () => {
			await loginAsAdmin.navigateToSettings();
			await companySettingsPage.enableCarryOver();
			await companySettingsPage.saveSettings();
			await expect(companySettingsPage.savedMessage).toBeVisible();
		});

		await test.step(`Add ${carryOverData.hours} hours carryover to the employee`, async () => {
			await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
			await employeeProfilePage.absence.openAnnualLeaveTab();
			await employeeProfilePage.absence.saveCarryoverHours(carryOverData.hours);
			await expect(employeeProfilePage.absence.annualLeaveCarriedOver).toHaveText(carryOverData.carriedOverText);
		});

		await test.step('Disable carryover in company settings', async () => {
			await loginAsAdmin.navigateToSettings();
			await companySettingsPage.disableCarryOver();
			await companySettingsPage.saveSettings();
			await expect(companySettingsPage.savedMessage).toBeVisible();
		});

		await test.step('Verify the employee keeps the carryover but it can no longer be updated', async () => {
			await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
			await employeeProfilePage.absence.openAnnualLeaveTab();
			// The settings say a carryover balance is still used once carryover is disabled. It comes from the same
			// summary as the button, so once it's shown the button would have been too.
			await expect(employeeProfilePage.absence.annualLeaveCarriedOver).toHaveText(carryOverData.carriedOverText);
			await expect(employeeProfilePage.absence.updateCarryoverButton).toBeHidden();
		});
	});
});
