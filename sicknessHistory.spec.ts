import { test, expect } from 'fixtures';
import { EmployeeProfilePage } from 'pages/employeeProfile.page';
import { SicknessHelper } from 'helpers/sicknessHelper';
import { sicknessHistoryData } from './data/sicknessHistory.data';
import { Tags } from 'tests/tags';

// The Sickness balance tab of the History modal on the employee profile's Employment tab. The empty state and the
// Assign row come from the test's own employee. An adjustment can't be made through the API with a known reset date,
// so the tests for adjustment rows answer the history request with rows from the test data instead.
test.describe("Sickness balance tab in an employee's contract history", { tag: Tags.Regression }, () => {
	let employeeProfilePage: EmployeeProfilePage;
	let sicknessHelper: SicknessHelper;

	test.beforeEach(({ page, company }) => {
		employeeProfilePage = new EmployeeProfilePage(page);
		sicknessHelper = new SicknessHelper(company);
	});

	test('The History modal has its tabs, and an employee with no sickness entitlement sees the empty state', async ({
		loginAsAdmin,
		hoursEmployee,
	}) => {
		await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
		await employeeProfilePage.openEmployment();
		await employeeProfilePage.openContractHistory();

		await test.step('See the Annual leave, Contracts and Sickness balance tabs', async () => {
			await expect(employeeProfilePage.contractHistory.annualLeaveHistoryTab).toBeVisible();
			await expect(employeeProfilePage.contractHistory.contractsTab).toBeVisible();
			await expect(employeeProfilePage.contractHistory.sicknessBalanceTab).toBeVisible();
		});

		await test.step('Open Sickness balance and see the empty state', async () => {
			await employeeProfilePage.contractHistory.openSicknessBalanceHistory();
			await expect(employeeProfilePage.contractHistory.sicknessHistoryEmptyState).toBeVisible();
			await expect(employeeProfilePage.contractHistory.noSicknessEntitlementHeading).toHaveText(
				`${sicknessHistoryData.emptyStateHeadingPrefix} ${hoursEmployee.firstName}`
			);
		});
	});

	test('An assigned entitlement is listed, and its row expands to show an Assign with no change', async ({
		loginAsAdmin,
		hoursEmployee,
	}) => {
		await sicknessHelper.assignNewPattern(hoursEmployee.guid);
		await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
		await employeeProfilePage.openEmployment();
		await employeeProfilePage.openContractHistory();
		await employeeProfilePage.contractHistory.openSicknessBalanceHistory();

		await test.step('See the table columns', async () => {
			const { columnHeaders } = sicknessHistoryData;
			await expect(
				employeeProfilePage.contractHistory.getSicknessHistoryColumnHeader(columnHeaders.actionedDate)
			).toBeVisible();
			await expect(
				employeeProfilePage.contractHistory.getSicknessHistoryColumnHeader(columnHeaders.entitlementStart)
			).toBeVisible();
			await expect(
				employeeProfilePage.contractHistory.getSicknessHistoryColumnHeader(columnHeaders.entitlement)
			).toBeVisible();
		});

		await test.step('See the row is an Assign with no change', async () => {
			await expect(employeeProfilePage.contractHistory.sicknessHistoryChangedByHeading).toBeVisible();
			await expect(employeeProfilePage.contractHistory.sicknessHistoryTypeValue).toHaveText(
				sicknessHistoryData.assignType
			);
			await expect(employeeProfilePage.contractHistory.sicknessHistoryChangeValue).toBeHidden();
		});
	});

	test('An adjustment row shows who made it, the change, its type and when it resets', async ({
		loginAsAdmin,
		hoursEmployee,
	}) => {
		await employeeProfilePage.contractHistory.mockSicknessHistory([sicknessHistoryData.adjustmentRow]);
		await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
		await employeeProfilePage.openEmployment();
		await employeeProfilePage.openContractHistory();
		await employeeProfilePage.contractHistory.openSicknessBalanceHistory();

		// The table opens a row by itself when it's the only one
		await expect(employeeProfilePage.contractHistory.sicknessHistoryDetailsRow).toContainText(
			sicknessHistoryData.adjustmentChangedBy
		);
		await expect(employeeProfilePage.contractHistory.sicknessHistoryChangeValue).toBeVisible();
		await expect(employeeProfilePage.contractHistory.sicknessHistoryTypeValue).toHaveText(
			sicknessHistoryData.adjustmentType
		);
		await expect(employeeProfilePage.contractHistory.sicknessHistoryResetDate).toHaveText(
			sicknessHistoryData.adjustmentResetText
		);
	});

	test('Expand all opens every row and Collapse all closes them', async ({ loginAsAdmin, hoursEmployee }) => {
		const { assignAndAdjustmentRows } = sicknessHistoryData;
		await employeeProfilePage.contractHistory.mockSicknessHistory(assignAndAdjustmentRows);
		await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
		await employeeProfilePage.openEmployment();
		await employeeProfilePage.openContractHistory();
		await employeeProfilePage.contractHistory.openSicknessBalanceHistory();

		await employeeProfilePage.contractHistory.expandAllSicknessHistory();
		await expect(employeeProfilePage.contractHistory.sicknessHistoryDetailsRow).toHaveCount(
			assignAndAdjustmentRows.length
		);
		await expect(employeeProfilePage.contractHistory.sicknessHistoryChangedByHeading).toHaveCount(
			assignAndAdjustmentRows.length
		);

		await employeeProfilePage.contractHistory.collapseAllSicknessHistory();
		await expect(employeeProfilePage.contractHistory.sicknessHistoryDetailsRow).toHaveCount(0);
	});
});
