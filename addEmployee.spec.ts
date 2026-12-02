import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { AddEmployeePage } from 'pages/addEmployee.page';
import { EmployeeProfilePage } from 'pages/employeeProfile.page';
import { EmployeeHelper } from 'helpers/employeeHelper';
import { SicknessHelper } from 'helpers/sicknessHelper';
import { generateMailflareEmail, randomLetters } from 'utils/names';
import { addEmployeeData } from './data/addEmployee.data';

// The add employees screen keeps a draft per owner on the server, so this is the only UK test that adds employees
// through it, and it adds just one. A second test doing the same at the same time would change the draft under it.
// BLU-4505: the screen used to send the pattern's full allowance as the opening balance. It now sends none, and a new
// employee should still start with the full allowance.
test.describe('Add Employee UK', { tag: Tags.Smoke }, () => {
	let addEmployeePage: AddEmployeePage;
	let employeeProfilePage: EmployeeProfilePage;

	test.beforeEach(({ page }) => {
		addEmployeePage = new AddEmployeePage(page);
		employeeProfilePage = new EmployeeProfilePage(page);
	});

	test('An admin adds an employee through bulk add onto a sickness entitlement pattern, with its full allowance', async ({
		company,
		loginAsAdmin,
	}) => {
		const employeeHelper = new EmployeeHelper(company);
		const sicknessHelper = new SicknessHelper(company);
		const { firstName } = addEmployeeData;
		const lastName = randomLetters(8);
		const fullName = `${firstName} ${lastName}`;

		const { workingPatternId, entitlementPattern } =
			await test.step("Create a sickness entitlement pattern and clear the owner's add employees draft", async () => {
				await employeeHelper.clearAddEmployeesDraft();
				return {
					workingPatternId: await employeeHelper.getStandardWorkingPatternId(),
					entitlementPattern: await sicknessHelper.createUnassignedPattern(),
				};
			});

		await test.step('Add the employee and open their details', async () => {
			await loginAsAdmin.navigateViaMainNav(addEmployeeData.employeesNavLabel);
			await addEmployeePage.openBulkAdd();
			await addEmployeePage.addEmployeeNamed(firstName, lastName);
			await addEmployeePage.openEmployeeDetails(fullName);
			await addEmployeePage.selectTitle(addEmployeeData.title);
		});

		await test.step('An email that is not a valid address is rejected', async () => {
			await addEmployeePage.enterInvalidEmail(addEmployeeData.invalidEmail);
			await expect(addEmployeePage.invalidEmailMessage).toBeVisible();
		});

		await test.step("An email already in use (the owner's) is rejected", async () => {
			await addEmployeePage.fillEmailAndWaitForAvailabilityCheck(company.ownerEmail);
			await expect(addEmployeePage.emailInUseMessage).toBeVisible();
		});

		await test.step('Leaving the start date empty is rejected', async () => {
			await addEmployeePage.leaveStartDateEmpty();
			await expect(addEmployeePage.startDateRequiredMessage).toBeVisible();
		});

		await test.step('A free email and a start date of today are accepted', async () => {
			await addEmployeePage.fillEmailAndWaitForAvailabilityCheck(generateMailflareEmail());
			await expect(addEmployeePage.emailInUseMessage).toBeHidden();
			await addEmployeePage.selectStartDate(addEmployeeData.startDate);
			await expect(addEmployeePage.employmentStartDateInput).toHaveValue(addEmployeeData.startDateInputValue);
			await addEmployeePage.saveAndContinue();
		});

		await test.step('Put them on the sickness entitlement pattern and add them to BrightHR', async () => {
			await addEmployeePage.openEmployeeDetails(fullName);
			await addEmployeePage.setEmploymentDetails({
				publicHoliday: addEmployeeData.publicHoliday,
				employeeType: addEmployeeData.employeeType,
				workingPatternId,
			});
			await addEmployeePage.chooseSicknessEntitlementPattern({
				unit: addEmployeeData.entitlementUnit,
				patternId: entitlementPattern.id,
			});
			await addEmployeePage.saveAndContinue();
			await addEmployeePage.addAllToBrightHR();
			await expect(addEmployeePage.nextButton).toBeEnabled();
		});

		await test.step('Their profile shows the pattern with its full allowance', async () => {
			await loginAsAdmin.navigateToEmployee(fullName);
			await employeeProfilePage.openEmployment();
			await expect(
				employeeProfilePage.employment.getSicknessEntitlementPatternName(entitlementPattern.name)
			).toBeVisible();
			await expect(employeeProfilePage.employment.sicknessCurrentBalance).toHaveText(
				addEmployeeData.expectedSicknessBalance
			);
		});
	});
});
