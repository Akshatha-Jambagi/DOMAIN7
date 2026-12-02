import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { LeaveEntitlementPage } from 'pages/leaveEntitlement.page';
import { EmployeeHelper } from 'helpers/employeeHelper';
import { SicknessHelper } from 'helpers/sicknessHelper';
import { rollingPatternAssignmentData } from './data/rollingPatternAssignment.data';

const { sicknessRecordsWarning, proRataOpeningBalance } = rollingPatternAssignmentData;

// BLU-4484. On a rolling 12 months pattern's Set balance step:
// - an employee with sickness in the past 12 months is flagged "Needs review" and sent a null opening balance
//   (before the fix: the pattern minus their past sickness)
// - an employee without sickness is sent the opening balance as entered, or null if left empty
test.describe('Assigning employees to a rolling 12 months sickness pattern', { tag: Tags.Regression }, () => {
	let sicknessHelper: SicknessHelper;

	test.beforeEach(({ company }) => {
		sicknessHelper = new SicknessHelper(company);
	});

	test('An employee with sickness records is flagged for review and sent no opening balance', async ({
		loginAsAdmin,
		hoursEmployee,
	}) => {
		const leaveEntitlementPage = new LeaveEntitlementPage(loginAsAdmin.page);
		await sicknessHelper.recordSicknessLastWeek(hoursEmployee.guid);
		const pattern = await sicknessHelper.createUnassignedRollingPattern();

		await leaveEntitlementPage.goto();
		await leaveEntitlementPage.assignEmployees(pattern.name, [hoursEmployee.name]);

		await test.step('The employee is flagged "Needs review", with no opening balance to enter', async () => {
			await expect(leaveEntitlementPage.sicknessRecordsAlert).toHaveText(sicknessRecordsWarning);
			await expect(leaveEntitlementPage.sicknessReviewRow(hoursEmployee.guid)).toBeVisible();
			await expect(leaveEntitlementPage.openingBalanceHoursInput(hoursEmployee.name)).toHaveCount(0);
		});

		const sentBalances = await leaveEntitlementPage.saveAndGetSentOpeningBalances();
		expect(sentBalances.get(hoursEmployee.guid), 'Opening balance sent').toBeNull();

		await sicknessHelper.waitForActivePattern(hoursEmployee.guid, pattern.id);
		await leaveEntitlementPage.reload();
		await leaveEntitlementPage.viewAssignees(pattern.name);
		await expect(leaveEntitlementPage.assignedEmployeeLink(hoursEmployee.name)).toBeVisible();
	});

	test('A reassigned employee with sickness records is flagged for review and sent no opening balance', async ({
		loginAsAdmin,
		hoursEmployee,
	}) => {
		const leaveEntitlementPage = new LeaveEntitlementPage(loginAsAdmin.page);
		await sicknessHelper.recordSicknessLastWeek(hoursEmployee.guid);
		await sicknessHelper.assignNewPattern(hoursEmployee.guid);
		const pattern = await sicknessHelper.createUnassignedRollingPattern();

		await leaveEntitlementPage.goto();
		await leaveEntitlementPage.assignEmployees(pattern.name, [hoursEmployee.name]);

		await test.step('The employee is flagged "Needs review", with no opening balance to enter', async () => {
			await expect(leaveEntitlementPage.sicknessRecordsAlert).toHaveText(sicknessRecordsWarning);
			await expect(leaveEntitlementPage.sicknessReviewRow(hoursEmployee.guid)).toBeVisible();
			await expect(leaveEntitlementPage.openingBalanceHoursInput(hoursEmployee.name)).toHaveCount(0);
		});

		await leaveEntitlementPage.acknowledgeReassignment();
		await expect(leaveEntitlementPage.reassignAcknowledgementCheckbox).toBeChecked();
		const sentBalances = await leaveEntitlementPage.saveAndGetSentOpeningBalances();
		expect(sentBalances.get(hoursEmployee.guid), 'Opening balance sent').toBeNull();

		await sicknessHelper.waitForActivePattern(hoursEmployee.guid, pattern.id);
		await leaveEntitlementPage.reload();
		await leaveEntitlementPage.viewAssignees(pattern.name);
		await expect(leaveEntitlementPage.assignedEmployeeLink(hoursEmployee.name)).toBeVisible();
	});

	test('An opening balance entered for an employee without sickness records is sent as entered', async ({
		loginAsAdmin,
		hoursEmployee,
	}) => {
		const leaveEntitlementPage = new LeaveEntitlementPage(loginAsAdmin.page);
		const pattern = await sicknessHelper.createUnassignedRollingPattern();

		await leaveEntitlementPage.goto();
		await leaveEntitlementPage.assignEmployees(pattern.name, [hoursEmployee.name]);

		await test.step('The employee is offered an empty opening balance, with no sickness warning', async () => {
			await expect(leaveEntitlementPage.openingBalanceHoursInput(hoursEmployee.name)).toHaveValue('');
			await expect(leaveEntitlementPage.openingBalanceMinutesInput(hoursEmployee.name)).toHaveValue('');
			await expect(leaveEntitlementPage.sicknessReviewRow(hoursEmployee.guid)).toHaveCount(0);
			await expect(leaveEntitlementPage.sicknessRecordsAlert).toBeHidden();
		});

		await leaveEntitlementPage.enterOpeningBalance(
			hoursEmployee.name,
			proRataOpeningBalance.hours,
			proRataOpeningBalance.minutes
		);
		const sentBalances = await leaveEntitlementPage.saveAndGetSentOpeningBalances();
		expect(sentBalances.get(hoursEmployee.guid), 'Opening balance sent').toEqual(proRataOpeningBalance);

		await sicknessHelper.waitForActivePattern(hoursEmployee.guid, pattern.id);
		await leaveEntitlementPage.reload();
		await leaveEntitlementPage.viewAssignees(pattern.name);
		await expect(leaveEntitlementPage.assignedEmployeeLink(hoursEmployee.name)).toBeVisible();
	});

	test('An opening balance left empty for an employee without sickness records is sent as null', async ({
		loginAsAdmin,
		hoursEmployee,
	}) => {
		const leaveEntitlementPage = new LeaveEntitlementPage(loginAsAdmin.page);
		const pattern = await sicknessHelper.createUnassignedRollingPattern();

		await leaveEntitlementPage.goto();
		await leaveEntitlementPage.assignEmployees(pattern.name, [hoursEmployee.name]);

		await test.step('The employee is offered an empty opening balance', async () => {
			await expect(leaveEntitlementPage.openingBalanceHoursInput(hoursEmployee.name)).toHaveValue('');
			await expect(leaveEntitlementPage.openingBalanceMinutesInput(hoursEmployee.name)).toHaveValue('');
			await expect(leaveEntitlementPage.sicknessReviewRow(hoursEmployee.guid)).toHaveCount(0);
		});

		const sentBalances = await leaveEntitlementPage.saveAndGetSentOpeningBalances();
		expect(sentBalances.get(hoursEmployee.guid), 'Opening balance sent').toBeNull();

		await sicknessHelper.waitForActivePattern(hoursEmployee.guid, pattern.id);
		await leaveEntitlementPage.reload();
		await leaveEntitlementPage.viewAssignees(pattern.name);
		await expect(leaveEntitlementPage.assignedEmployeeLink(hoursEmployee.name)).toBeVisible();
	});

	test('Assigned together, only the employee without sickness records can be given an opening balance', async ({
		company,
		loginAsAdmin,
		hoursEmployee,
	}) => {
		const leaveEntitlementPage = new LeaveEntitlementPage(loginAsAdmin.page);
		const employeeWithSickness = hoursEmployee;
		const employeeWithoutSickness = await new EmployeeHelper(company).createHoursEmployee();
		await sicknessHelper.recordSicknessLastWeek(employeeWithSickness.guid);
		const pattern = await sicknessHelper.createUnassignedRollingPattern();

		await leaveEntitlementPage.goto();
		await leaveEntitlementPage.assignEmployees(pattern.name, [
			employeeWithSickness.name,
			employeeWithoutSickness.name,
		]);

		await test.step('The employee with sickness records is flagged "Needs review", with no opening balance to enter', async () => {
			await expect(leaveEntitlementPage.sicknessRecordsAlert).toHaveText(sicknessRecordsWarning);
			await expect(leaveEntitlementPage.sicknessReviewRow(employeeWithSickness.guid)).toBeVisible();
			await expect(leaveEntitlementPage.openingBalanceHoursInput(employeeWithSickness.name)).toHaveCount(0);
		});

		// With some employees flagged for review, the others are listed collapsed under "Pro-rata opening balance"
		await leaveEntitlementPage.expandOtherEmployees();

		await test.step('The employee without sickness records is offered an empty opening balance', async () => {
			await expect(leaveEntitlementPage.openingBalanceHoursInput(employeeWithoutSickness.name)).toHaveValue('');
			await expect(leaveEntitlementPage.openingBalanceMinutesInput(employeeWithoutSickness.name)).toHaveValue('');
			await expect(leaveEntitlementPage.sicknessReviewRow(employeeWithoutSickness.guid)).toHaveCount(0);
		});

		await leaveEntitlementPage.enterOpeningBalance(
			employeeWithoutSickness.name,
			proRataOpeningBalance.hours,
			proRataOpeningBalance.minutes
		);
		const sentBalances = await leaveEntitlementPage.saveAndGetSentOpeningBalances();
		expect(sentBalances.get(employeeWithSickness.guid), 'Opening balance sent with sickness').toBeNull();
		expect(sentBalances.get(employeeWithoutSickness.guid), 'Opening balance sent without sickness').toEqual(
			proRataOpeningBalance
		);

		await sicknessHelper.waitForActivePattern(employeeWithSickness.guid, pattern.id);
		await sicknessHelper.waitForActivePattern(employeeWithoutSickness.guid, pattern.id);
		await leaveEntitlementPage.reload();
		await leaveEntitlementPage.viewAssignees(pattern.name);
		await expect(leaveEntitlementPage.assignedEmployeeLink(employeeWithSickness.name)).toBeVisible();
		await expect(leaveEntitlementPage.assignedEmployeeLink(employeeWithoutSickness.name)).toBeVisible();
	});
});
