import { test, expect } from 'fixtures';
import { EmployeeProfilePage } from 'pages/employeeProfile.page';
import { CompanySettingsHelper } from 'helpers/companySettingsHelper';
import { SicknessHelper } from 'helpers/sicknessHelper';
import { CompanySettingsRequest } from 'types/sickness.types';
import { Tags } from 'tests/tags';

// Who sees the sickness entitlement panel on the Employment tab. Admins always see it. An employee sees their own only
// when the company has set hideSicknessEntitlement to false; unset or true hides it. The setting is company-wide, so
// this spec runs in the UK settings project and puts the original settings back after each test.
test.describe('Sickness entitlement panel visibility', { tag: Tags.Regression }, () => {
	let employeeProfilePage: EmployeeProfilePage;
	let sicknessHelper: SicknessHelper;
	let settingsHelper: CompanySettingsHelper;
	let originalSettings: CompanySettingsRequest;

	test.beforeEach(async ({ page, company }) => {
		employeeProfilePage = new EmployeeProfilePage(page);
		sicknessHelper = new SicknessHelper(company);
		settingsHelper = new CompanySettingsHelper(company);
		originalSettings ??= await settingsHelper.getSettings();
	});

	test.afterEach(async () => {
		await settingsHelper.saveSettings(originalSettings);
	});

	const setHideSicknessEntitlement = (hideSicknessEntitlement: boolean) =>
		test.step(`Set hideSicknessEntitlement to ${hideSicknessEntitlement}`, () =>
			settingsHelper.saveSettings({ ...originalSettings, hideSicknessEntitlement }));

	// An employee only gets the panel once they have a pattern, so every test gives them one
	const assignPattern = (employeeGuid: string) =>
		test.step('Assign the employee a sickness entitlement pattern', () =>
			sicknessHelper.assignNewPattern(employeeGuid));

	test('With the entitlement shown, an employee sees their own panel', async ({
		hoursEmployee,
		loginAsHoursEmployee,
	}) => {
		await setHideSicknessEntitlement(false);
		await assignPattern(hoursEmployee.guid);

		await loginAsHoursEmployee.navigateToOwnProfile();
		await employeeProfilePage.openEmploymentAndWaitForCompanySettings();

		await expect(employeeProfilePage.employment.sicknessEntitlementPanelHeader).toBeVisible();
	});

	test("With the entitlement hidden, an employee doesn't see their own panel", async ({
		hoursEmployee,
		loginAsHoursEmployee,
	}) => {
		await setHideSicknessEntitlement(true);
		await assignPattern(hoursEmployee.guid);

		await loginAsHoursEmployee.navigateToOwnProfile();
		await employeeProfilePage.openEmploymentAndWaitForCompanySettings();

		// The contract summary is in the same panel, so once it's shown the entitlement would have been too
		await expect(employeeProfilePage.employment.contractEmploymentType).toBeVisible();
		await expect(employeeProfilePage.employment.sicknessEntitlementPanelHeader).toBeHidden();
	});

	test('With the entitlement hidden, an admin still sees the employee panel', async ({
		loginAsAdmin,
		hoursEmployee,
	}) => {
		await setHideSicknessEntitlement(true);
		await assignPattern(hoursEmployee.guid);

		await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
		await employeeProfilePage.openEmployment();

		await expect(employeeProfilePage.employment.sicknessEntitlementPanelHeader).toBeVisible();
	});
});
