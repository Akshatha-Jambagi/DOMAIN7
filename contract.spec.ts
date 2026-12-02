import { test, expect } from 'fixtures';
import { EmployeeProfilePage } from 'pages/employeeProfile.page';
import { Tags } from 'tests/tags';
import { changeContractData, contractLimitsData, correctContractData } from './data/contract.data';

// A variable-hours employee is used because their contracted hours are set on the contract. For a fixed employee the
// same field is the company's working week.
test.describe("Employee profile: an employee's contract", { tag: Tags.Regression }, () => {
	let employeeProfilePage: EmployeeProfilePage;

	test.beforeEach(async ({ page, loginAsAdmin, variableHoursEmployee }) => {
		await loginAsAdmin.navigateToEmployee(variableHoursEmployee.name);
		employeeProfilePage = new EmployeeProfilePage(page);
		await employeeProfilePage.openEmployment();
	});

	test('An admin can change an employee’s contract from today and see the old contract in its history', async ({
		variableHoursEmployee,
	}) => {
		await test.step('Choose to change the contract', async () => {
			await employeeProfilePage.editContract();
			await employeeProfilePage.contractWizard.chooseChangeContract();
		});

		await test.step('Enter the new weekly hours and check the summary shows them', async () => {
			await employeeProfilePage.contractWizard.enterContractedHours(changeContractData.newHoursPerWeek);
			await employeeProfilePage.contractWizard.continueToContractSummary();
			await expect(employeeProfilePage.contractWizard.wizardSummaryHours).toContainText(
				changeContractData.summaryHours
			);
		});

		await test.step('Give a reason and save the new contract', async () => {
			await employeeProfilePage.contractWizard.selectReasonForChange(changeContractData.reasonForChange);
			await employeeProfilePage.contractWizard.confirmContractChange();
			await employeeProfilePage.contractWizard.saveNewContract();
			await expect(employeeProfilePage.contractWizard.contractSavedMessage).toHaveText(
				`${variableHoursEmployee.firstName}${changeContractData.addedMessageEnding}`
			);
			await employeeProfilePage.contractWizard.finishContractChange();
		});

		await test.step('Reload and see the new hours and recalculated leave entitlement on the Employment tab', async () => {
			await employeeProfilePage.reload();
			await employeeProfilePage.openEmployment();
			await expect(employeeProfilePage.employment.contractInfoContent).toContainText(
				changeContractData.employmentTabContractedHours
			);
		});

		// The app recalculates the leave entitlement in the background after the contract is saved, so it can still show
		// the old value after a reload (24 Nov soak: still 200 hrs after 30 s in 3 of 50 runs). Reload until it updates.
		await test.step('See the leave entitlement recalculated for the new hours', async () => {
			await expect(async () => {
				await employeeProfilePage.reload();
				await employeeProfilePage.openEmployment();
				await expect(employeeProfilePage.employment.contractInfoContent).toContainText(
					changeContractData.employmentTabMinLeaveEntitlement,
					{ timeout: 10_000 }
				);
			}).toPass({ timeout: 60_000 });
		});

		// The old contract is the only row in the history, and a history with one row opens with it already expanded
		await test.step('See the old contract and its weekly hours in the contract history', async () => {
			await employeeProfilePage.openContractHistory();
			await employeeProfilePage.contractHistory.openContractsTab();
			const { historyPreviousContractStartDate, historyPreviousContractHours } = changeContractData;
			await expect(
				employeeProfilePage.contractHistory.getPreviousContractRow(historyPreviousContractStartDate)
			).toBeVisible();
			await expect(employeeProfilePage.contractHistory.previousContractDetails).toContainText(
				historyPreviousContractHours
			);
		});
	});

	test('An admin can correct the hours on an employee’s existing contract', async ({ variableHoursEmployee }) => {
		await test.step('Correct the existing contract to the new weekly hours', async () => {
			await employeeProfilePage.editContract();
			await employeeProfilePage.contractWizard.correctExistingContract(correctContractData.newHoursPerWeek);
			await expect(employeeProfilePage.contractWizard.contractSavedMessage).toHaveText(
				`${variableHoursEmployee.firstName}${correctContractData.updatedMessageEnding}`
			);
			await employeeProfilePage.contractWizard.finishContractChange();
		});

		await test.step('Reload and see the corrected hours on the Employment tab', async () => {
			await employeeProfilePage.reload();
			await employeeProfilePage.openEmployment();
			await expect(employeeProfilePage.employment.contractInfoContent).toContainText(
				correctContractData.employmentTabContractedHours
			);
		});
	});

	// Nothing is saved: the wizard is left open on its summary step
	test('The change contract wizard limits the hours and start date, and needs a reason before it can save', async () => {
		await test.step('Choose to change the contract', async () => {
			await employeeProfilePage.editContract();
			await employeeProfilePage.contractWizard.chooseChangeContract();
		});

		await test.step('Enter hours above the maximum and a start date outside the allowed range', async () => {
			await employeeProfilePage.contractWizard.enterContractedHours(contractLimitsData.hoursAboveMaximum);
			await employeeProfilePage.contractWizard.enterContractStartDate(contractLimitsData.startDateOutOfRange);
			await employeeProfilePage.contractWizard.continueToContractSummary();
		});

		await test.step('See the summary use the maximum hours and today as the start date', async () => {
			await expect(employeeProfilePage.contractWizard.wizardSummaryHours).toContainText(
				contractLimitsData.summaryHoursAtMaximum
			);
			await expect(employeeProfilePage.contractWizard.wizardSummaryStartDate).toHaveText(
				contractLimitsData.summaryStartDateToday
			);
		});

		await test.step('See Save stay disabled until a reason is chosen', async () => {
			await employeeProfilePage.contractWizard.confirmContractChange();
			await expect(employeeProfilePage.contractWizard.saveContractButton).toBeDisabled();

			await employeeProfilePage.contractWizard.selectReasonForChange(contractLimitsData.reasonForChange);
			await expect(employeeProfilePage.contractWizard.saveContractButton).toBeEnabled();
		});
	});
});
